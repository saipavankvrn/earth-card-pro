const BASE_URL = "/api";

const isBrowser = typeof window !== 'undefined';

function getToken(): string | null {
  if (!isBrowser) return null;
  return localStorage.getItem("access_token");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  try {
    // When using SSR (which fetch handles via isomorphic/nitro), absolute URL may be required
    // if making requests directly, but since we are proxying, relative URL `/api` is best.
    const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
    
    if (!res.ok) {
      const error = await res.json().catch(() => ({ message: "Request failed" }));
      throw new Error(error.message || `HTTP ${res.status}`);
    }
    return res.json() as Promise<T>;
  } catch (error) {
    console.error("API Request Failed:", error);
    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new Error("Cannot connect to backend server. Please ensure Flask is running.");
    }
    throw error;
  }
}

// ── Auth ───────────────────────────────────────────────────────────
export const authApi = {
  login: (email: string, password: string) =>
    request<{ access_token: string; user: ApiUser }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (full_name: string, email: string, password: string, role: string, phone: string) =>
    request<{ access_token: string; user: ApiUser }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({ full_name, email, password, role, phone }),
    }),
  me: () => request<{ user: ApiUser }>("/auth/me"),
};

// ── Farmer ────────────────────────────────────────────────────────
export const farmerApi = {
  dashboard: () => request<FarmerDashboard>("/farmer/dashboard"),
  profile: () => request<{ full_name: string; email: string; phone: string; role: string; farmer_profile: FarmerProfile }>("/farmer/profile"),
  updateProfile: (data: Partial<FarmerProfile & { full_name: string; phone: string }>) =>
    request<{ user: ApiUser }>("/farmer/profile", { method: "PUT", body: JSON.stringify(data) }),
  fields: () => request<ApiField[]>("/farmer/fields"),
  createField: (data: Partial<ApiField>) =>
    request<ApiField>("/farmer/fields", { method: "POST", body: JSON.stringify(data) }),
  tests: () => request<ApiSample[]>("/farmer/tests"),
  reports: () => request<ApiReport[]>("/farmer/reports"),
  reportDetail: (id: number) => request<ApiReport>(`/farmer/reports/${id}`),
};

// ── Lab ───────────────────────────────────────────────────────────
export const labApi = {
  dashboard: () => request<LabDashboard>("/lab/dashboard"),
  samples: (status?: string) =>
    request<ApiSample[]>(`/lab/samples${status ? `?status=${status}` : ""}`),
  updateSampleStatus: (id: number, status: string) =>
    request<ApiSample>(`/lab/samples/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  submitResults: (data: LabResultPayload) =>
    request<ApiReport>("/lab/results", { method: "POST", body: JSON.stringify(data) }),
};

// ── Admin ─────────────────────────────────────────────────────────
export const adminApi = {
  analytics: () => request<AdminAnalytics>("/admin/analytics"),
  users: () => request<AdminUser[]>("/admin/users"),
  toggleUserStatus: (id: number, is_active: boolean) =>
    request<ApiUser>(`/admin/users/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ is_active }),
    }),
  laboratories: () => request<AdminLab[]>("/admin/laboratories"),
  reports: () => request<AdminReport[]>("/admin/reports"),
};

// ── Types ─────────────────────────────────────────────────────────
export interface ApiUser {
  id: number;
  email: string;
  full_name: string;
  role: "farmer" | "lab" | "admin";
  phone?: string;
  is_active: boolean;
  created_at?: string;
  farmer_profile?: FarmerProfile;
  lab_profile?: LabProfile;
}

export interface FarmerProfile {
  id: number;
  village: string;
  district: string;
  state: string;
  total_land_acres: number;
  primary_crops: string[];
}

export interface LabProfile {
  id: number;
  lab_name: string;
  registration_no: string;
  address: string;
  district: string;
  state: string;
  contact_person: string;
}

export interface ApiField {
  id: number;
  farmer_id: number;
  field_name: string;
  area_acres: number;
  soil_type: string;
  current_crop: string;
  coordinates: string;
  created_at: string;
}

export interface ApiSample {
  id: number;
  sample_code: string;
  field_id: number;
  field_name: string;
  farmer_name: string;
  lab_id: number;
  laboratory_name: string;
  collection_date: string;
  status: string;
  created_at: string;
  report?: ApiReport | null;
}

export interface ApiReport {
  id: number;
  sample_id: number;
  report_number: string;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  ph: number;
  organic_carbon: number;
  moisture: number;
  overall_health_score: number;
  tested_at: string;
  recommendations: ApiRecommendation[];
  // Enriched fields from farmer routes
  fieldName?: string;
  sampleCode?: string;
  laboratory?: string;
  farmerName?: string;
  date?: string;
}

export interface ApiRecommendation {
  id: number;
  report_id: number;
  parameter: string;
  current_value: number;
  optimal_range: string;
  status_level: "critical" | "moderate" | "optimal";
  advice_text: string;
  severity: "high" | "medium" | "low";
}

export interface FarmerDashboard {
  total_fields: number;
  active_samples: number;
  latest_report: ApiReport | null;
  latest_score: number | null;
}

export interface LabDashboard {
  pending: number;
  testing: number;
  completed: number;
}

export interface AdminAnalytics {
  farmers: number;
  laboratories: number;
  soilTests: number;
  completedReports: number;
  averageScore: number;
  testsOverTime: { month: string; tests: number }[];
  healthDistribution: { band: string; count: number }[];
}

export interface AdminUser {
  id: number;
  full_name: string;
  email: string;
  role: string;
  status: string;
  created: string;
  is_active: boolean;
}

export interface AdminLab {
  id: number;
  name: string;
  location: string;
  contact: string;
  tests: number;
  status: string;
}

export interface AdminReport {
  id: number;
  sampleId: string;
  farmer: string;
  lab: string;
  date: string;
  status: string;
  score: number;
}

export interface LabResultPayload {
  sample_id: number;
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  ph: number;
  organic_carbon: number;
  moisture: number;
}
