from functools import wraps
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models import User, FarmerProfile, Field, SoilSample, SoilReport, Recommendation

farmer_bp = Blueprint('farmer', __name__)

def farmer_required(fn):
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        user_id = get_jwt_identity()
        user = User.query.get(int(user_id))
        if not user or user.role != 'farmer':
            return jsonify({'message': 'Access forbidden. Farmer role required.'}), 403
        if not user.is_active:
            return jsonify({'message': 'Account is inactive.'}), 403
        if not user.farmer_profile:
            return jsonify({'message': 'Farmer profile not found.'}), 404
        return fn(user.farmer_profile, *args, **kwargs)
    return wrapper


@farmer_bp.route('/dashboard', methods=['GET'])
@farmer_required
def dashboard(profile):
    field_ids = [f.id for f in profile.fields]
    
    # 1. Total fields
    total_fields = len(profile.fields)
    
    # 2. Active samples count (status is not completed)
    active_samples_count = 0
    if field_ids:
        active_samples_count = SoilSample.query.filter(
            SoilSample.field_id.in_(field_ids),
            SoilSample.status != 'completed'
        ).count()
        
    # 3. Latest completed report
    latest_report_data = None
    latest_score = None
    
    if field_ids:
        latest_report = SoilReport.query.join(SoilSample).filter(
            SoilSample.field_id.in_(field_ids)
        ).order_by(SoilReport.tested_at.desc()).first()
        
        if latest_report:
            latest_report_data = latest_report.to_dict()
            latest_score = latest_report.overall_health_score
            
    return jsonify({
        'total_fields': total_fields,
        'active_samples': active_samples_count,
        'latest_report': latest_report_data,
        'latest_score': latest_score
    }), 200


@farmer_bp.route('/profile', methods=['GET'])
@farmer_required
def get_profile(profile):
    user = profile.user
    return jsonify({
        'full_name': user.full_name,
        'email': user.email,
        'phone': user.phone,
        'role': user.role,
        'is_active': user.is_active,
        'farmer_profile': profile.to_dict()
    }), 200


@farmer_bp.route('/profile', methods=['PUT'])
@farmer_required
def update_profile(profile):
    data = request.get_json() or {}
    
    # Update User info if supplied
    user = profile.user
    if 'full_name' in data:
        user.full_name = data['full_name']
    if 'phone' in data:
        user.phone = data['phone']
        
    # Update FarmerProfile info
    if 'village' in data:
        profile.village = data['village']
    if 'district' in data:
        profile.district = data['district']
    if 'state' in data:
        profile.state = data['state']
    if 'total_land_acres' in data:
        profile.total_land_acres = float(data['total_land_acres'])
    if 'primary_crops' in data:
        crops = data['primary_crops']
        # Handle string or list inputs
        if isinstance(crops, list):
            profile.primary_crops = ", ".join(crops)
        else:
            profile.primary_crops = crops
            
    try:
        db.session.commit()
        return jsonify({
            'message': 'Profile updated successfully',
            'user': user.to_dict()
        }), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Database error.', 'error': str(e)}), 500


@farmer_bp.route('/fields', methods=['GET'])
@farmer_required
def get_fields(profile):
    return jsonify([f.to_dict() for f in profile.fields]), 200


@farmer_bp.route('/fields', methods=['POST'])
@farmer_required
def create_field(profile):
    data = request.get_json() or {}
    
    if 'field_name' not in data or not data['field_name']:
        return jsonify({'message': 'Field name is required.'}), 400
        
    field = Field(
        farmer_id=profile.id,
        field_name=data['field_name'],
        area_acres=float(data.get('area_acres', 0.0)) if data.get('area_acres') else None,
        soil_type=data.get('soil_type'),
        current_crop=data.get('current_crop'),
        coordinates=data.get('coordinates')
    )
    
    try:
        db.session.add(field)
        db.session.commit()
        return jsonify(field.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Database error.', 'error': str(e)}), 500


@farmer_bp.route('/tests', methods=['GET'])
@farmer_required
def get_tests(profile):
    field_ids = [f.id for f in profile.fields]
    if not field_ids:
        return jsonify([]), 200
        
    samples = SoilSample.query.filter(SoilSample.field_id.in_(field_ids)).order_by(SoilSample.created_at.desc()).all()
    return jsonify([s.to_dict() for s in samples]), 200


@farmer_bp.route('/reports', methods=['GET'])
@farmer_required
def get_reports(profile):
    field_ids = [f.id for f in profile.fields]
    if not field_ids:
        return jsonify([]), 200
        
    reports = SoilReport.query.join(SoilSample).filter(
        SoilSample.field_id.in_(field_ids)
    ).order_by(SoilReport.tested_at.desc()).all()
    
    # Enrich report objects with key meta details for listing
    res = []
    for r in reports:
        report_dict = r.to_dict()
        report_dict['fieldName'] = r.sample.field.field_name if r.sample and r.sample.field else None
        report_dict['sampleCode'] = r.sample.sample_code if r.sample else None
        report_dict['date'] = r.tested_at.strftime("%d %b %Y") if r.tested_at else None
        res.append(report_dict)
        
    return jsonify(res), 200


@farmer_bp.route('/reports/<int:report_id>', methods=['GET'])
@farmer_required
def get_report_detail(profile, report_id):
    report = SoilReport.query.get(report_id)
    if not report:
        return jsonify({'message': 'Report not found.'}), 404
        
    # Security: Verify that the report belongs to a sample from this farmer's fields
    if report.sample.field.farmer_id != profile.id:
        return jsonify({'message': 'Access forbidden.'}), 403
        
    report_dict = report.to_dict()
    # Add metadata
    report_dict['fieldName'] = report.sample.field.field_name if report.sample and report.sample.field else None
    report_dict['sampleCode'] = report.sample.sample_code if report.sample else None
    report_dict['laboratory'] = report.sample.laboratory.lab_name if report.sample and report.sample.laboratory else None
    report_dict['farmerName'] = profile.user.full_name
    
    return jsonify(report_dict), 200
