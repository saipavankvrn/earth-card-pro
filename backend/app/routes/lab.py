from functools import wraps
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, timezone
from app import db
from app.models import User, Laboratory, SoilSample, SoilReport, Recommendation
from app.services.soil_engine import calculate_score, generate_recommendations

lab_bp = Blueprint('lab', __name__)

def lab_required(fn):
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        user_id = get_jwt_identity()
        user = User.query.get(int(user_id))
        if not user or user.role != 'lab':
            return jsonify({'message': 'Access forbidden. Laboratory role required.'}), 403
        if not user.is_active:
            return jsonify({'message': 'Account is inactive.'}), 403
        if not user.lab_profile:
            return jsonify({'message': 'Laboratory profile not found.'}), 404
        return fn(user.lab_profile, *args, **kwargs)
    return wrapper


@lab_bp.route('/dashboard', methods=['GET'])
@lab_required
def dashboard(lab_profile):
    pending_count = SoilSample.query.filter_by(lab_id=lab_profile.id, status='collected').count()
    testing_count = SoilSample.query.filter(
        SoilSample.lab_id == lab_profile.id,
        SoilSample.status.in_(['received', 'testing'])
    ).count()
    completed_count = SoilSample.query.filter_by(lab_id=lab_profile.id, status='completed').count()
    
    return jsonify({
        'pending': pending_count,
        'testing': testing_count,
        'completed': completed_count
    }), 200


@lab_bp.route('/samples', methods=['GET'])
@lab_required
def get_samples(lab_profile):
    status_filter = request.args.get('status')
    
    query = SoilSample.query.filter_by(lab_id=lab_profile.id)
    if status_filter:
        query = query.filter_by(status=status_filter)
        
    samples = query.order_by(SoilSample.created_at.desc()).all()
    return jsonify([s.to_dict() for s in samples]), 200


@lab_bp.route('/samples/<int:sample_id>/status', methods=['PATCH'])
@lab_required
def update_sample_status(lab_profile, sample_id):
    sample = SoilSample.query.get(sample_id)
    if not sample:
        return jsonify({'message': 'Soil sample not found.'}), 404
        
    if sample.lab_id != lab_profile.id:
        return jsonify({'message': 'Access forbidden.'}), 403
        
    data = request.get_json() or {}
    new_status = data.get('status')
    
    valid_statuses = ['collected', 'received', 'testing', 'completed']
    if not new_status or new_status not in valid_statuses:
        return jsonify({'message': f'Invalid status. Must be one of {valid_statuses}'}), 400
        
    sample.status = new_status
    try:
        db.session.commit()
        return jsonify(sample.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Database error.', 'error': str(e)}), 500


@lab_bp.route('/results', methods=['POST'])
@lab_required
def submit_results(lab_profile):
    data = request.get_json() or {}
    
    sample_id = data.get('sample_id')
    if not sample_id:
        return jsonify({'message': 'sample_id is required.'}), 400
        
    sample = SoilSample.query.get(sample_id)
    if not sample:
        return jsonify({'message': 'Soil sample not found.'}), 404
        
    if sample.lab_id != lab_profile.id:
        return jsonify({'message': 'Access forbidden.'}), 403
        
    required_metrics = ['nitrogen', 'phosphorus', 'potassium', 'ph', 'organic_carbon', 'moisture']
    for metric in required_metrics:
        if metric not in data or data[metric] is None:
            return jsonify({'message': f'Field "{metric}" is required for results submission.'}), 400
            
    n = data['nitrogen']
    p = data['phosphorus']
    k = data['potassium']
    ph = data['ph']
    oc = data['organic_carbon']
    moisture = data['moisture']
    
    # Calculate score using soil engine
    overall_score = calculate_score(n, p, k, ph, oc, moisture)
    
    try:
        # Check if report already exists for this sample, if so, we can overwrite or return error
        report = SoilReport.query.filter_by(sample_id=sample.id).first()
        
        if report:
            # Update existing report
            report.nitrogen = n
            report.phosphorus = p
            report.potassium = k
            report.ph = ph
            report.organic_carbon = oc
            report.moisture = moisture
            report.overall_health_score = overall_score
            report.tested_at = datetime.now(timezone.utc)
            
            # Clear old recommendations
            Recommendation.query.filter_by(report_id=report.id).delete()
        else:
            # Create new report
            report = SoilReport(
                sample_id=sample.id,
                report_number=f"SR-{sample.sample_code}",
                nitrogen=n,
                phosphorus=p,
                potassium=k,
                ph=ph,
                organic_carbon=oc,
                moisture=moisture,
                overall_health_score=overall_score,
                tested_at=datetime.now(timezone.utc)
            )
            db.session.add(report)
            db.session.flush() # Populate report.id
            
        # Generate and save recommendations
        recommendations_data = generate_recommendations(n, p, k, ph, oc)
        for rec in recommendations_data:
            rec_entry = Recommendation(
                report_id=report.id,
                parameter=rec['parameter'],
                current_value=rec['current_value'],
                optimal_range=rec['optimal_range'],
                status_level=rec['status_level'],
                advice_text=rec['advice_text'],
                severity=rec['severity']
            )
            db.session.add(rec_entry)
            
        # Update sample status to completed
        sample.status = 'completed'
        
        db.session.commit()
        return jsonify(report.to_dict()), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'An error occurred while saving results.', 'error': str(e)}), 500
