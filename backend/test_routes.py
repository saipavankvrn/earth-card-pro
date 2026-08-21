import unittest
import json
from app import create_app, db
from app.models import User, SoilSample, SoilReport

class TestSoilSmartRoutes(unittest.TestCase):
    def setUp(self):
        self.app = create_app()
        self.client = self.app.test_client()
        self.app_context = self.app.app_context()
        self.app_context.push()

    def tearDown(self):
        self.app_context.pop()

    def get_token(self, email, password="password123"):
        res = self.client.post('/api/auth/login', json={
            'email': email,
            'password': password
        })
        self.assertEqual(res.status_code, 200)
        return res.get_json()['access_token']

    def test_farmer_endpoints(self):
        print("\n--- Testing Farmer Endpoints ---")
        token = self.get_token('ravi.kumar@example.com')
        headers = {'Authorization': f'Bearer {token}'}

        # 1. GET /dashboard
        res = self.client.get('/api/farmer/dashboard', headers=headers)
        print(f"Farmer /dashboard: status={res.status_code}, data={res.get_json()}")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertIn('total_fields', data)
        self.assertIn('active_samples', data)
        self.assertIn('latest_score', data)

        # 2. GET /profile
        res = self.client.get('/api/farmer/profile', headers=headers)
        print(f"Farmer /profile (GET): status={res.status_code}")
        self.assertEqual(res.status_code, 200)

        # 3. PUT /profile
        res = self.client.put('/api/farmer/profile', headers=headers, json={
            'village': 'Nellore North Rural',
            'phone': '+91 98765 00000'
        })
        print(f"Farmer /profile (PUT): status={res.status_code}")
        self.assertEqual(res.status_code, 200)

        # 4. GET /fields
        res = self.client.get('/api/farmer/fields', headers=headers)
        print(f"Farmer /fields (GET): status={res.status_code}, count={len(res.get_json())}")
        self.assertEqual(res.status_code, 200)

        # 5. POST /fields
        res = self.client.post('/api/farmer/fields', headers=headers, json={
            'field_name': 'Field D (Test)',
            'area_acres': 4.5,
            'soil_type': 'Sandy loam',
            'current_crop': 'Maize'
        })
        print(f"Farmer /fields (POST): status={res.status_code}")
        self.assertEqual(res.status_code, 201)

        # 6. GET /tests
        res = self.client.get('/api/farmer/tests', headers=headers)
        print(f"Farmer /tests: status={res.status_code}, count={len(res.get_json())}")
        self.assertEqual(res.status_code, 200)

        # 7. GET /reports
        res = self.client.get('/api/farmer/reports', headers=headers)
        print(f"Farmer /reports: status={res.status_code}, count={len(res.get_json())}")
        self.assertEqual(res.status_code, 200)

        # 8. GET /reports/<id>
        reports = res.get_json()
        if reports:
            rep_id = reports[0]['id']
            res = self.client.get(f'/api/farmer/reports/{rep_id}', headers=headers)
            print(f"Farmer /reports/{rep_id}: status={res.status_code}")
            self.assertEqual(res.status_code, 200)

    def test_lab_endpoints(self):
        print("\n--- Testing Lab Endpoints ---")
        token = self.get_token('meena.sharma@lab.example.com')
        headers = {'Authorization': f'Bearer {token}'}

        # 1. GET /dashboard
        res = self.client.get('/api/lab/dashboard', headers=headers)
        print(f"Lab /dashboard: status={res.status_code}, data={res.get_json()}")
        self.assertEqual(res.status_code, 200)

        # 2. GET /samples
        res = self.client.get('/api/lab/samples', headers=headers)
        print(f"Lab /samples: status={res.status_code}, count={len(res.get_json())}")
        self.assertEqual(res.status_code, 200)

        # 3. PATCH /samples/<id>/status
        # Use a pending/processing sample code, e.g. SS-2026-0777 (Field A Pending, Nellore Lab user)
        sample = SoilSample.query.filter_by(sample_code="SS-2026-0777").first()
        self.assertIsNotNone(sample)
        res = self.client.patch(f'/api/lab/samples/{sample.id}/status', headers=headers, json={
            'status': 'testing'
        })
        print(f"Lab /samples/{sample.id}/status (PATCH): status={res.status_code}")
        self.assertEqual(res.status_code, 200)

        # 4. POST /results
        # Submit results for sample SS-2026-0777 (which is assigned to Nellore Lab)
        res = self.client.post('/api/lab/results', headers=headers, json={
            'sample_id': sample.id,
            'nitrogen': 240.0,
            'phosphorus': 12.0,
            'potassium': 115.0,
            'ph': 5.8,
            'organic_carbon': 0.45,
            'moisture': 18.0
        })
        print(f"Lab /results (POST): status={res.status_code}")
        self.assertEqual(res.status_code, 201)
        
        # Verify the report and recommendations were generated
        report = SoilReport.query.filter_by(sample_id=sample.id).first()
        self.assertIsNotNone(report)
        print(f"Generated report overall health score: {report.overall_health_score}")
        print(f"Generated recommendation count: {len(report.recommendations)}")
        self.assertEqual(len(report.recommendations), 5) # N, P, K, pH, OC should all trigger recommendations

    def test_admin_endpoints(self):
        print("\n--- Testing Admin Endpoints ---")
        token = self.get_token('admin@soilsmart.example.com')
        headers = {'Authorization': f'Bearer {token}'}

        # 1. GET /analytics
        res = self.client.get('/api/admin/analytics', headers=headers)
        print(f"Admin /analytics: status={res.status_code}")
        self.assertEqual(res.status_code, 200)
        data = res.get_json()
        self.assertIn('healthDistribution', data)
        self.assertIn('testsOverTime', data)

        # 2. GET /users
        res = self.client.get('/api/admin/users', headers=headers)
        print(f"Admin /users: status={res.status_code}, count={len(res.get_json())}")
        self.assertEqual(res.status_code, 200)

        # 3. PATCH /users/<id>/status
        # Toggle user 5 (Karthik N.)
        user = User.query.filter_by(email="karthik@lab.example.com").first()
        res = self.client.patch(f'/api/admin/users/{user.id}/status', headers=headers, json={
            'is_active': False
        })
        print(f"Admin /users/{user.id}/status (PATCH disabled): status={res.status_code}, active={res.get_json()['is_active']}")
        self.assertEqual(res.status_code, 200)
        self.assertFalse(res.get_json()['is_active'])

        # Toggle back
        res = self.client.patch(f'/api/admin/users/{user.id}/status', headers=headers, json={
            'is_active': True
        })
        self.assertTrue(res.get_json()['is_active'])

        # 4. GET /laboratories
        res = self.client.get('/api/admin/laboratories', headers=headers)
        print(f"Admin /laboratories: status={res.status_code}, count={len(res.get_json())}")
        self.assertEqual(res.status_code, 200)

        # 5. GET /reports
        res = self.client.get('/api/admin/reports', headers=headers)
        print(f"Admin /reports: status={res.status_code}, count={len(res.get_json())}")
        self.assertEqual(res.status_code, 200)

    def test_role_security(self):
        print("\n--- Testing Role Security Controls ---")
        # Try to query Admin endpoints as a Farmer
        token = self.get_token('ravi.kumar@example.com')
        headers = {'Authorization': f'Bearer {token}'}

        res = self.client.get('/api/admin/users', headers=headers)
        print(f"Farmer requesting Admin endpoint: status={res.status_code}")
        self.assertEqual(res.status_code, 403)

if __name__ == '__main__':
    unittest.main()
