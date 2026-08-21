from datetime import datetime, timezone
from app import db
from werkzeug.security import generate_password_hash, check_password_hash

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    email = db.Column(db.String(120), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(256), nullable=False)
    full_name = db.Column(db.String(100), nullable=False)
    role = db.Column(db.String(20), nullable=False)  # 'farmer', 'lab', 'admin'
    phone = db.Column(db.String(20), nullable=True)
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    
    # Relationships
    farmer_profile = db.relationship('FarmerProfile', back_populates='user', uselist=False, cascade="all, delete-orphan")
    lab_profile = db.relationship('Laboratory', back_populates='user', uselist=False, cascade="all, delete-orphan")

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        user_dict = {
            'id': self.id,
            'email': self.email,
            'full_name': self.full_name,
            'role': self.role,
            'phone': self.phone,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
        if self.role == 'farmer' and self.farmer_profile:
            user_dict['farmer_profile'] = self.farmer_profile.to_dict()
        elif self.role == 'lab' and self.lab_profile:
            user_dict['lab_profile'] = self.lab_profile.to_dict()
        return user_dict


class FarmerProfile(db.Model):
    __tablename__ = 'farmer_profiles'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), unique=True, nullable=False)
    village = db.Column(db.String(100), nullable=True)
    district = db.Column(db.String(100), nullable=True)
    state = db.Column(db.String(100), nullable=True)
    total_land_acres = db.Column(db.Float, nullable=True)
    primary_crops = db.Column(db.String(200), nullable=True)  # Comma-separated values, e.g. "Paddy, Groundnut"

    # Relationships
    user = db.relationship('User', back_populates='farmer_profile')
    fields = db.relationship('Field', back_populates='farmer', cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'village': self.village,
            'district': self.district,
            'state': self.state,
            'total_land_acres': self.total_land_acres,
            'primary_crops': [crop.strip() for crop in self.primary_crops.split(',')] if self.primary_crops else []
        }


class Laboratory(db.Model):
    __tablename__ = 'laboratories'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), unique=True, nullable=False)
    lab_name = db.Column(db.String(150), nullable=False)
    registration_no = db.Column(db.String(100), unique=True, nullable=False)
    address = db.Column(db.String(255), nullable=True)
    district = db.Column(db.String(100), nullable=True)
    state = db.Column(db.String(100), nullable=True)
    contact_person = db.Column(db.String(100), nullable=True)

    # Relationships
    user = db.relationship('User', back_populates='lab_profile')
    samples = db.relationship('SoilSample', back_populates='laboratory', cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'lab_name': self.lab_name,
            'registration_no': self.registration_no,
            'address': self.address,
            'district': self.district,
            'state': self.state,
            'contact_person': self.contact_person
        }


class Field(db.Model):
    __tablename__ = 'fields'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    farmer_id = db.Column(db.Integer, db.ForeignKey('farmer_profiles.id', ondelete='CASCADE'), nullable=False)
    field_name = db.Column(db.String(100), nullable=False)
    area_acres = db.Column(db.Float, nullable=True)
    soil_type = db.Column(db.String(100), nullable=True)
    current_crop = db.Column(db.String(100), nullable=True)
    coordinates = db.Column(db.String(255), nullable=True)  # "lat, lng"
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationships
    farmer = db.relationship('FarmerProfile', back_populates='fields')
    samples = db.relationship('SoilSample', back_populates='field', cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'farmer_id': self.farmer_id,
            'field_name': self.field_name,
            'area_acres': self.area_acres,
            'soil_type': self.soil_type,
            'current_crop': self.current_crop,
            'coordinates': self.coordinates,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }


class SoilSample(db.Model):
    __tablename__ = 'soil_samples'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    sample_code = db.Column(db.String(50), unique=True, nullable=False, index=True)
    field_id = db.Column(db.Integer, db.ForeignKey('fields.id', ondelete='CASCADE'), nullable=False)
    lab_id = db.Column(db.Integer, db.ForeignKey('laboratories.id', ondelete='CASCADE'), nullable=False)
    collection_date = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))
    status = db.Column(db.String(20), default='collected', nullable=False)  # 'collected', 'received', 'testing', 'completed'
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationships
    field = db.relationship('Field', back_populates='samples')
    laboratory = db.relationship('Laboratory', back_populates='samples')
    report = db.relationship('SoilReport', back_populates='sample', uselist=False, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'sample_code': self.sample_code,
            'field_id': self.field_id,
            'field_name': self.field.field_name if self.field else None,
            'farmer_name': self.field.farmer.user.full_name if self.field and self.field.farmer and self.field.farmer.user else None,
            'lab_id': self.lab_id,
            'laboratory_name': self.laboratory.lab_name if self.laboratory else None,
            'collection_date': self.collection_date.isoformat() if self.collection_date else None,
            'status': self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'report': self.report.to_dict() if self.report else None
        }


class SoilReport(db.Model):
    __tablename__ = 'soil_reports'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    sample_id = db.Column(db.Integer, db.ForeignKey('soil_samples.id', ondelete='CASCADE'), unique=True, nullable=False)
    report_number = db.Column(db.String(50), unique=True, nullable=True)
    nitrogen = db.Column(db.Float, nullable=True)
    phosphorus = db.Column(db.Float, nullable=True)
    potassium = db.Column(db.Float, nullable=True)
    ph = db.Column(db.Float, nullable=True)
    organic_carbon = db.Column(db.Float, nullable=True)
    moisture = db.Column(db.Float, nullable=True)
    overall_health_score = db.Column(db.Float, nullable=True)
    tested_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationships
    sample = db.relationship('SoilSample', back_populates='report')
    recommendations = db.relationship('Recommendation', back_populates='report', cascade="all, delete-orphan")

    def to_dict(self):
        return {
            'id': self.id,
            'sample_id': self.sample_id,
            'report_number': self.report_number,
            'nitrogen': self.nitrogen,
            'phosphorus': self.phosphorus,
            'potassium': self.potassium,
            'ph': self.ph,
            'organic_carbon': self.organic_carbon,
            'moisture': self.moisture,
            'overall_health_score': self.overall_health_score,
            'tested_at': self.tested_at.isoformat() if self.tested_at else None,
            'recommendations': [rec.to_dict() for rec in self.recommendations]
        }


class Recommendation(db.Model):
    __tablename__ = 'recommendations'
    
    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    report_id = db.Column(db.Integer, db.ForeignKey('soil_reports.id', ondelete='CASCADE'), nullable=False)
    parameter = db.Column(db.String(50), nullable=False)  # e.g., 'Nitrogen', 'pH'
    current_value = db.Column(db.Float, nullable=True)
    optimal_range = db.Column(db.String(50), nullable=True)  # e.g., "60–120 kg/acre"
    status_level = db.Column(db.String(20), nullable=True)  # 'critical', 'moderate', 'optimal'
    advice_text = db.Column(db.Text, nullable=True)
    severity = db.Column(db.String(20), nullable=True)  # 'high', 'medium', 'low'

    # Relationships
    report = db.relationship('SoilReport', back_populates='recommendations')

    def to_dict(self):
        return {
            'id': self.id,
            'report_id': self.report_id,
            'parameter': self.parameter,
            'current_value': self.current_value,
            'optimal_range': self.optimal_range,
            'status_level': self.status_level,
            'advice_text': self.advice_text,
            'severity': self.severity
        }
