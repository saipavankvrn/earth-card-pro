from flask import Blueprint, request, jsonify
from app import db
from app.models import User, FarmerProfile, Laboratory
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    
    # Required validation
    required_fields = ['email', 'password', 'full_name', 'role']
    for field in required_fields:
        if field not in data or not str(data.get(field, '')).strip():
            return jsonify({'message': f'Field "{field}" is required.'}), 400
            
    email = data['email']
    password = data['password']
    full_name = data['full_name']
    role = data['role']
    phone = data.get('phone')
    
    if role not in ['farmer', 'lab', 'admin']:
        return jsonify({'message': 'Invalid role. Must be "farmer", "lab", or "admin".'}), 400
        
    # Check if user already exists
    if User.query.filter_by(email=email).first():
        return jsonify({'message': 'Email address already registered.'}), 400
        
    try:
        # Create User
        user = User(
            email=email,
            full_name=full_name,
            role=role,
            phone=phone,
            is_active=True
        )
        user.set_password(password)
        db.session.add(user)
        db.session.flush()  # Generate user.id
        
        # Create corresponding role profiles
        if role == 'farmer':
            farmer_profile = FarmerProfile(
                user_id=user.id,
                village=data.get('village'),
                district=data.get('district'),
                state=data.get('state'),
                total_land_acres=data.get('total_land_acres'),
                primary_crops=data.get('primary_crops')
            )
            db.session.add(farmer_profile)
        elif role == 'lab':
            # Check registration_no unique
            reg_no = data.get('registration_no')
            if not reg_no:
                return jsonify({'message': 'registration_no is required for lab technician.'}), 400
            if Laboratory.query.filter_by(registration_no=reg_no).first():
                return jsonify({'message': 'Laboratory registration number already exists.'}), 400
                
            lab_profile = Laboratory(
                user_id=user.id,
                lab_name=data.get('lab_name', f"{full_name}'s Lab"),
                registration_no=reg_no,
                address=data.get('address'),
                district=data.get('district'),
                state=data.get('state'),
                contact_person=data.get('contact_person', full_name)
            )
            db.session.add(lab_profile)
            
        db.session.commit()
        
        # Generate token
        access_token = create_access_token(identity=str(user.id))
        
        return jsonify({
            'message': 'User registered successfully',
            'access_token': access_token,
            'user': user.to_dict()
        }), 201
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'An error occurred during registration.', 'error': str(e)}), 500


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email')
    password = data.get('password')
    
    if not email or not password:
        return jsonify({'message': 'Email and password are required.'}), 400
        
    user = User.query.filter_by(email=email).first()
    
    if not user or not user.check_password(password):
        return jsonify({'message': 'Invalid email or password.'}), 401
        
    if not user.is_active:
        return jsonify({'message': 'Account is inactive. Please contact administration.'}), 403
        
    # Generate token
    access_token = create_access_token(identity=str(user.id))
    
    return jsonify({
        'message': 'Logged in successfully',
        'access_token': access_token,
        'user': user.to_dict()
    }), 200


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def me():
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    
    if not user:
        return jsonify({'message': 'User not found.'}), 404
        
    return jsonify({
        'user': user.to_dict()
    }), 200
