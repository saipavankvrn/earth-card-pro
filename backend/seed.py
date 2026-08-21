import os
from datetime import datetime, timezone, timedelta
from app import create_app, db
from app.models import User, FarmerProfile, Laboratory, Field, SoilSample, SoilReport, Recommendation

def parse_date(date_str):
    if not date_str or date_str == "—":
        return datetime.now(timezone.utc)
    return datetime.strptime(date_str, "%d %b %Y")

def seed_database():
    app = create_app()
    with app.app_context():
        print("Recreating database tables...")
        db.drop_all()
        db.create_all()
        
        print("Seeding Users...")
        # 1. Admin
        admin = User(
            email="admin@soilsmart.example.com",
            full_name="System Administrator",
            role="admin",
            phone="+91 99999 88888",
            is_active=True
        )
        admin.set_password("password123")
        db.session.add(admin)
        
        # 2. Labs
        lab1_user = User(
            email="meena.sharma@lab.example.com",
            full_name="Dr. Meena Sharma",
            role="lab",
            phone="+91 90000 11111",
            is_active=True
        )
        lab1_user.set_password("password123")
        db.session.add(lab1_user)
        
        lab2_user = User(
            email="karthik@lab.example.com",
            full_name="Karthik N.",
            role="lab",
            phone="+91 90000 22222",
            is_active=True
        )
        lab2_user.set_password("password123")
        db.session.add(lab2_user)
        
        # 3. Farmers
        farmer1_user = User(
            email="ravi.kumar@example.com",
            full_name="Ravi Kumar",
            role="farmer",
            phone="+91 98765 43210",
            is_active=True
        )
        farmer1_user.set_password("password123")
        db.session.add(farmer1_user)
        
        farmer2_user = User(
            email="lakshmi.devi@example.com",
            full_name="Lakshmi Devi",
            role="farmer",
            phone="+91 98765 43211",
            is_active=True
        )
        farmer2_user.set_password("password123")
        db.session.add(farmer2_user)
        
        farmer3_user = User(
            email="suresh.reddy@example.com",
            full_name="Suresh Reddy",
            role="farmer",
            phone="+91 98765 43212",
            is_active=False  # Simulated Disabled status
        )
        farmer3_user.set_password("password123")
        db.session.add(farmer3_user)
        
        db.session.flush()
        
        print("Seeding Profiles...")
        # Farmer Profiles
        f_profile1 = FarmerProfile(
            user_id=farmer1_user.id,
            village="Kovur",
            district="Nellore",
            state="Andhra Pradesh",
            total_land_acres=5.0,
            primary_crops="Paddy"
        )
        db.session.add(f_profile1)
        
        f_profile2 = FarmerProfile(
            user_id=farmer2_user.id,
            village="Kovur",
            district="Nellore",
            state="Andhra Pradesh",
            total_land_acres=4.0,
            primary_crops="Paddy, Groundnut"
        )
        db.session.add(f_profile2)
        
        f_profile3 = FarmerProfile(
            user_id=farmer3_user.id,
            village="Buchireddypalem",
            district="Nellore",
            state="Andhra Pradesh",
            total_land_acres=3.5,
            primary_crops="Blackgram"
        )
        db.session.add(f_profile3)
        
        # Laboratory Profiles
        lab1 = Laboratory(
            user_id=lab1_user.id,
            lab_name="Nellore District Soil Testing Lab",
            registration_no="REG-2025-0101",
            address="Trunk Road, Nellore, AP",
            district="Nellore",
            state="Andhra Pradesh",
            contact_person="Dr. Meena Sharma"
        )
        db.session.add(lab1)
        
        lab2 = Laboratory(
            user_id=lab2_user.id,
            lab_name="Gudur Regional Lab",
            registration_no="REG-2026-0202",
            address="Railway Station Road, Gudur, AP",
            district="Nellore",
            state="Andhra Pradesh",
            contact_person="Karthik N."
        )
        db.session.add(lab2)
        
        db.session.flush()
        
        print("Seeding Fields...")
        # Ravi Kumar Fields
        field_a = Field(
            farmer_id=f_profile1.id,
            field_name="Field A",
            area_acres=5.0,
            soil_type="Clay loam",
            current_crop="Paddy",
            coordinates="14.5012, 79.9912"
        )
        field_b = Field(
            farmer_id=f_profile1.id,
            field_name="Field B",
            area_acres=3.0,
            soil_type="Sandy loam",
            current_crop="Groundnut",
            coordinates="14.5028, 79.9928"
        )
        field_c = Field(
            farmer_id=f_profile1.id,
            field_name="Field C",
            area_acres=2.5,
            soil_type="Red loam",
            current_crop="Blackgram",
            coordinates="14.5124, 79.9652"
        )
        
        # Lakshmi Devi Field
        field_north = Field(
            farmer_id=f_profile2.id,
            field_name="North Plot",
            area_acres=4.0,
            soil_type="Sandy clay",
            current_crop="Paddy",
            coordinates="14.5055, 79.9955"
        )
        
        # Suresh Reddy Field
        field_canal = Field(
            farmer_id=f_profile3.id,
            field_name="Canal Field",
            area_acres=3.5,
            soil_type="Alluvial",
            current_crop="Sugarcane",
            coordinates="14.4985, 79.9542"
        )
        
        db.session.add_all([field_a, field_b, field_c, field_north, field_canal])
        db.session.flush()
        
        print("Seeding Soil Samples...")
        # 8 Soil Samples (mocking tests inside mock-data.ts)
        # Sample 1: Completed, Field A (Ravi Kumar), Nellore Lab
        sample1 = SoilSample(
            sample_code="SS-2026-0841",
            field_id=field_a.id,
            lab_id=lab1.id,
            collection_date=parse_date("08 Aug 2026"),
            status="completed"
        )
        
        # Sample 2: Completed, Field B (Ravi Kumar), Nellore Lab
        sample2 = SoilSample(
            sample_code="SS-2026-0810",
            field_id=field_b.id,
            lab_id=lab1.id,
            collection_date=parse_date("29 Jul 2026"),
            status="completed"
        )
        
        # Sample 3: Processing, Field C (Ravi Kumar), Gudur Lab
        sample3 = SoilSample(
            sample_code="SS-2026-0798",
            field_id=field_c.id,
            lab_id=lab2.id,
            collection_date=parse_date("16 Aug 2026"),
            status="processing"
        )
        
        # Sample 4: Pending, Field A (Ravi Kumar), Nellore Lab
        sample4 = SoilSample(
            sample_code="SS-2026-0777",
            field_id=field_a.id,
            lab_id=lab1.id,
            collection_date=parse_date("18 Aug 2026"),
            status="collected" # 'collected' is stored for 'Pending' UI state
        )
        
        # Sample 5: Completed, Field A (Ravi Kumar), Nellore Lab (Historical 1)
        sample5 = SoilSample(
            sample_code="SS-2026-0402",
            field_id=field_a.id,
            lab_id=lab1.id,
            collection_date=parse_date("10 Apr 2026"),
            status="completed"
        )
        
        # Sample 6: Completed, Field A (Ravi Kumar), Nellore Lab (Historical 2)
        sample6 = SoilSample(
            sample_code="SS-2026-0117",
            field_id=field_a.id,
            lab_id=lab1.id,
            collection_date=parse_date("16 Jan 2026"),
            status="completed"
        )
        
        # Sample 7: Pending, North Plot (Lakshmi Devi), Gudur Lab
        sample7 = SoilSample(
            sample_code="SS-2026-0765",
            field_id=field_north.id,
            lab_id=lab2.id,
            collection_date=parse_date("17 Aug 2026"),
            status="collected"
        )
        
        # Sample 8: Processing, Canal Field (Suresh Reddy), Gudur Lab
        sample8 = SoilSample(
            sample_code="SS-2026-0752",
            field_id=field_canal.id,
            lab_id=lab2.id,
            collection_date=parse_date("15 Aug 2026"),
            status="processing"
        )
        
        db.session.add_all([sample1, sample2, sample3, sample4, sample5, sample6, sample7, sample8])
        db.session.flush()
        
        print("Seeding Soil Reports & Recommendations...")
        # Report 1 for SS-2026-0841
        report1 = SoilReport(
            sample_id=sample1.id,
            report_number="SR-2026-0841-A",
            nitrogen=42.0,
            phosphorus=28.0,
            potassium=95.0,
            ph=6.4,
            organic_carbon=0.48,
            moisture=34.0,
            overall_health_score=76.0,
            tested_at=parse_date("12 Aug 2026")
        )
        db.session.add(report1)
        db.session.flush()
        
        # Recommendations for Report 1
        rec1_n = Recommendation(
            report_id=report1.id,
            parameter="Nitrogen",
            current_value=42.0,
            optimal_range="60–120 kg/acre",
            status_level="critical",
            advice_text="Review nitrogen management for the selected crop with your local agriculture officer.",
            severity="high"
        )
        rec1_oc = Recommendation(
            report_id=report1.id,
            parameter="Organic Carbon",
            current_value=0.48,
            optimal_range="0.50–0.90%",
            status_level="moderate",
            advice_text="Consider organic matter management practices suited to your field and crop cycle.",
            severity="medium"
        )
        rec1_ph = Recommendation(
            report_id=report1.id,
            parameter="pH",
            current_value=6.4,
            optimal_range="6.0–7.5",
            status_level="optimal",
            advice_text="Consider appropriate soil-management practices based on agricultural guidance.",
            severity="low"
        )
        rec1_k = Recommendation(
            report_id=report1.id,
            parameter="Potassium",
            current_value=95.0,
            optimal_range="60–140 kg/acre",
            status_level="optimal",
            advice_text="Maintain current practices and re-test in the next crop cycle.",
            severity="low"
        )
        db.session.add_all([rec1_n, rec1_oc, rec1_ph, rec1_k])
        
        # Report 2 for SS-2026-0810 (Field B)
        report2 = SoilReport(
            sample_id=sample2.id,
            report_number="SR-2026-0810-B",
            nitrogen=38.0,
            phosphorus=22.0,
            potassium=90.0,
            ph=6.2,
            organic_carbon=0.42,
            moisture=31.0,
            overall_health_score=68.0,
            tested_at=parse_date("02 Aug 2026")
        )
        db.session.add(report2)
        
        # Report 5 for SS-2026-0402 (Field A Historical 1)
        report5 = SoilReport(
            sample_id=sample5.id,
            report_number="SR-2026-0402-A",
            nitrogen=36.0,
            phosphorus=24.0,
            potassium=88.0,
            ph=6.2,
            organic_carbon=0.42,
            moisture=31.0,
            overall_health_score=69.0,
            tested_at=parse_date("14 Apr 2026")
        )
        db.session.add(report5)
        
        # Report 6 for SS-2026-0117 (Field A Historical 2)
        report6 = SoilReport(
            sample_id=sample6.id,
            report_number="SR-2026-0117-A",
            nitrogen=30.0,
            phosphorus=18.0,
            potassium=80.0,
            ph=6.0,
            organic_carbon=0.36,
            moisture=28.0,
            overall_health_score=61.0,
            tested_at=parse_date("20 Jan 2026")
        )
        db.session.add(report6)
        
        db.session.commit()
        print("Database seeded successfully with realistic mock data!")

if __name__ == "__main__":
    seed_database()
