from functools import wraps
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from collections import defaultdict
from app import db
from app.models import User, Laboratory, SoilSample, SoilReport

admin_bp = Blueprint('admin', __name__)

def admin_required(fn):
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        user_id = get_jwt_identity()
        user = User.query.get(int(user_id))
        if not user or user.role != 'admin':
            return jsonify({'message': 'Access forbidden. Administrator role required.'}), 403
        if not user.is_active:
            return jsonify({'message': 'Account is inactive.'}), 403
        return fn(*args, **kwargs)
    return wrapper


@admin_bp.route('/analytics', methods=['GET'])
@admin_required
def get_analytics():
    # 1. Base counts
    total_farmers = User.query.filter_by(role='farmer', is_active=True).count()
    total_labs = User.query.filter_by(role='lab').count()
    total_samples = SoilSample.query.count()
    completed_reports = SoilReport.query.count()
    
    # 2. Average Score
    avg_score_query = db.session.query(db.func.avg(SoilReport.overall_health_score)).scalar()
    average_score = round(float(avg_score_query), 1) if avg_score_query else 0.0
    
    # 3. Health Distribution
    poor = SoilReport.query.filter(SoilReport.overall_health_score < 41).count()
    fair = SoilReport.query.filter(SoilReport.overall_health_score >= 41, SoilReport.overall_health_score < 61).count()
    good = SoilReport.query.filter(SoilReport.overall_health_score >= 61, SoilReport.overall_health_score < 81).count()
    excellent = SoilReport.query.filter(SoilReport.overall_health_score >= 81).count()
    
    # 4. Tests over time (grouped by month of report tested_at)
    all_reports = SoilReport.query.all()
    month_counts = defaultdict(int)
    for r in all_reports:
        if r.tested_at:
            month_name = r.tested_at.strftime("%b") # e.g. "Aug", "Apr", "Jan"
            month_counts[month_name] += 1
            
    # Guarantee months list structure (ordered chronologically if possible, or simple list)
    months_order = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    tests_over_time = []
    for m in months_order:
        if m in month_counts or m in ["Jan", "Apr", "Aug", "Mar", "May", "Jun", "Jul"]: # Include months present in seed
            tests_over_time.append({
                'month': m,
                'tests': month_counts[m] if m in month_counts else 0
            })
            
    return jsonify({
        'farmers': total_farmers,
        'laboratories': total_labs,
        'soilTests': total_samples,
        'completedReports': completed_reports,
        'averageScore': average_score,
        'testsOverTime': tests_over_time,
        'healthDistribution': [
            {'band': 'Poor (0-40)', 'count': poor},
            {'band': 'Fair (41-60)', 'count': fair},
            {'band': 'Good (61-80)', 'count': good},
            {'band': 'Excellent (81-100)', 'count': excellent}
        ]
    }), 200


@admin_bp.route('/users', methods=['GET'])
@admin_required
def get_users():
    role_filter = request.args.get('role')
    status_filter = request.args.get('status')
    
    query = User.query
    if role_filter:
        query = query.filter_by(role=role_filter)
    if status_filter:
        is_active_val = True if status_filter.lower() == 'active' else False
        query = query.filter_by(is_active=is_active_val)
        
    users = query.all()
    
    res = []
    for u in users:
        u_dict = u.to_dict()
        u_dict['status'] = 'Active' if u.is_active else 'Disabled'
        u_dict['created'] = u.created_at.strftime("%d %b %Y") if u.created_at else None
        res.append(u_dict)
        
    return jsonify(res), 200


@admin_bp.route('/users/<int:user_id>/status', methods=['PATCH'])
@admin_required
def toggle_user_status(user_id):
    user = User.query.get(user_id)
    if not user:
        return jsonify({'message': 'User not found.'}), 404
        
    data = request.get_json() or {}
    if 'is_active' not in data:
        # Toggle by default if not provided
        user.is_active = not user.is_active
    else:
        user.is_active = bool(data['is_active'])
        
    try:
        db.session.commit()
        return jsonify(user.to_dict()), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Database error.', 'error': str(e)}), 500


@admin_bp.route('/laboratories', methods=['GET'])
@admin_required
def get_laboratories():
    labs = Laboratory.query.all()
    
    res = []
    for l in labs:
        # Calculate count of completed tests processed by this lab
        tests_count = SoilSample.query.filter_by(lab_id=l.id, status='completed').count()
        
        res.append({
            'id': l.id,
            'name': l.lab_name,
            'location': f"{l.district}, {l.state}" if l.district else l.address,
            'contact': l.user.phone if l.user else '',
            'tests': tests_count,
            'status': 'Active' if l.user.is_active else 'Inactive'
        })
        
    return jsonify(res), 200


@admin_bp.route('/reports', methods=['GET'])
@admin_required
def get_reports():
    reports = SoilReport.query.join(SoilSample).order_by(SoilReport.tested_at.desc()).all()
    
    res = []
    for r in reports:
        res.append({
            'id': r.id,
            'sampleId': r.sample.sample_code if r.sample else '',
            'farmer': r.sample.field.farmer.user.full_name if r.sample and r.sample.field and r.sample.field.farmer and r.sample.field.farmer.user else '',
            'lab': r.sample.laboratory.lab_name if r.sample and r.sample.laboratory else '',
            'date': r.tested_at.strftime("%d %b %Y") if r.tested_at else '',
            'status': 'Completed',
            'score': r.overall_health_score
        })
        
    return jsonify(res), 200
