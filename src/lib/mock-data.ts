/**
 * DEMONSTRATION DATA ONLY.
 * All values below are static mock data used to build and preview the UI.
 * No laboratory, government or external system is connected.
 * A Flask/SQLAlchemy/MySQL REST backend will replace this module later —
 * keep the shapes below aligned with future API responses.
 */

export type Role = "farmer" | "lab" | "admin";

export type NutrientStatus = "LOW" | "MEDIUM" | "GOOD" | "HIGH" | "NORMAL";
export type TestStatus = "Pending" | "Processing" | "Completed";

export interface SoilParameter {
  key: string;
  label: string;
  value: number;
  unit: string;
  status: NutrientStatus;
  /** ideal band used purely for the visual indicator */
  min: number;
  max: number;
  description: string;
}

export interface Field {
  id: string;
  name: string;
  location: string;
  area: number;
  crop: string;
  soilType: string;
  score: number;
  lastTest: string;
}

export interface SoilTest {
  id: string;
  sampleId: string;
  fieldId: string;
  fieldName: string;
  date: string;
  laboratory: string;
  status: TestStatus;
  score: number | null;
  farmer: string;
  collectionDate: string;
}

export interface Recommendation {
  id: string;
  parameter: string;
  condition: string;
  severity: "High" | "Medium" | "Low";
  recommendation: string;
  reason: string;
}

export const farmer = {
  name: "Ravi Kumar",
  email: "ravi.kumar@example.com",
  phone: "+91 98765 43210",
  village: "Kovur",
  district: "Nellore",
  state: "Andhra Pradesh",
  location: "Nellore, Andhra Pradesh",
  landArea: 5,
  primaryCrop: "Paddy",
  soilType: "Clay loam",
  memberSince: "March 2025",
  avatarInitials: "RK",
};

export const soilParameters: SoilParameter[] = [
  {
    key: "n",
    label: "Nitrogen (N)",
    value: 42,
    unit: "kg/acre",
    status: "LOW",
    min: 60,
    max: 120,
    description: "Supports leaf growth and overall plant vigour.",
  },
  {
    key: "p",
    label: "Phosphorus (P)",
    value: 28,
    unit: "kg/acre",
    status: "MEDIUM",
    min: 20,
    max: 50,
    description: "Supports root development and grain formation.",
  },
  {
    key: "k",
    label: "Potassium (K)",
    value: 95,
    unit: "kg/acre",
    status: "GOOD",
    min: 60,
    max: 140,
    description: "Helps water regulation and stress tolerance.",
  },
  {
    key: "ph",
    label: "pH",
    value: 6.4,
    unit: "",
    status: "NORMAL",
    min: 6.0,
    max: 7.5,
    description: "Indicates soil acidity and nutrient availability.",
  },
  {
    key: "moisture",
    label: "Moisture",
    value: 34,
    unit: "%",
    status: "NORMAL",
    min: 25,
    max: 45,
    description: "Water content measured at the time of sampling.",
  },
  {
    key: "oc",
    label: "Organic Carbon",
    value: 0.48,
    unit: "%",
    status: "MEDIUM",
    min: 0.5,
    max: 0.9,
    description: "Reflects organic matter and soil biological activity.",
  },
];

export const soilHealthScore = 76;

export const fields: Field[] = [
  {
    id: "fld-a",
    name: "Field A",
    location: "Kovur, Nellore",
    area: 5,
    crop: "Paddy",
    soilType: "Clay loam",
    score: 76,
    lastTest: "12 Aug 2026",
  },
  {
    id: "fld-b",
    name: "Field B",
    location: "Kovur, Nellore",
    area: 3,
    crop: "Groundnut",
    soilType: "Sandy loam",
    score: 68,
    lastTest: "02 Aug 2026",
  },
  {
    id: "fld-c",
    name: "Field C",
    location: "Buchireddypalem, Nellore",
    area: 2.5,
    crop: "Blackgram",
    soilType: "Red loam",
    score: 59,
    lastTest: "18 Apr 2026",
  },
];

export const soilTests: SoilTest[] = [
  {
    id: "t1",
    sampleId: "SS-2026-0841",
    fieldId: "fld-a",
    fieldName: "Field A",
    date: "12 Aug 2026",
    collectionDate: "08 Aug 2026",
    laboratory: "Nellore District Soil Testing Lab",
    status: "Completed",
    score: 76,
    farmer: "Ravi Kumar",
  },
  {
    id: "t2",
    sampleId: "SS-2026-0810",
    fieldId: "fld-b",
    fieldName: "Field B",
    date: "02 Aug 2026",
    collectionDate: "29 Jul 2026",
    laboratory: "Nellore District Soil Testing Lab",
    status: "Completed",
    score: 68,
    farmer: "Ravi Kumar",
  },
  {
    id: "t3",
    sampleId: "SS-2026-0798",
    fieldId: "fld-c",
    fieldName: "Field C",
    date: "—",
    collectionDate: "16 Aug 2026",
    laboratory: "Gudur Regional Lab",
    status: "Processing",
    score: null,
    farmer: "Ravi Kumar",
  },
  {
    id: "t4",
    sampleId: "SS-2026-0777",
    fieldId: "fld-a",
    fieldName: "Field A",
    date: "—",
    collectionDate: "18 Aug 2026",
    laboratory: "Nellore District Soil Testing Lab",
    status: "Pending",
    score: null,
    farmer: "Ravi Kumar",
  },
  {
    id: "t5",
    sampleId: "SS-2026-0402",
    fieldId: "fld-a",
    fieldName: "Field A",
    date: "14 Apr 2026",
    collectionDate: "10 Apr 2026",
    laboratory: "Nellore District Soil Testing Lab",
    status: "Completed",
    score: 69,
    farmer: "Ravi Kumar",
  },
  {
    id: "t6",
    sampleId: "SS-2026-0117",
    fieldId: "fld-a",
    fieldName: "Field A",
    date: "20 Jan 2026",
    collectionDate: "16 Jan 2026",
    laboratory: "Nellore District Soil Testing Lab",
    status: "Completed",
    score: 61,
    farmer: "Ravi Kumar",
  },
];

export const scoreTrend = [
  { month: "Jan", score: 61, n: 30, p: 18, k: 80, ph: 6.0, oc: 0.36 },
  { month: "Apr", score: 69, n: 36, p: 24, k: 88, ph: 6.2, oc: 0.42 },
  { month: "Aug", score: 76, n: 42, p: 28, k: 95, ph: 6.4, oc: 0.48 },
];

export const historyTests = [
  {
    id: "h1",
    label: "January 2026",
    sampleId: "SS-2026-0117",
    score: 61,
    n: 30,
    p: 18,
    k: 80,
    ph: 6.0,
    moisture: 28,
    oc: 0.36,
  },
  {
    id: "h2",
    label: "April 2026",
    sampleId: "SS-2026-0402",
    score: 69,
    n: 36,
    p: 24,
    k: 88,
    ph: 6.2,
    moisture: 31,
    oc: 0.42,
  },
  {
    id: "h3",
    label: "August 2026",
    sampleId: "SS-2026-0841",
    score: 76,
    n: 42,
    p: 28,
    k: 95,
    ph: 6.4,
    moisture: 34,
    oc: 0.48,
  },
];

export const recommendations: Recommendation[] = [
  {
    id: "r1",
    parameter: "Nitrogen",
    condition: "Nitrogen level is below the configured threshold for the selected crop.",
    severity: "High",
    recommendation:
      "Review nitrogen management for the selected crop with your local agriculture officer.",
    reason: "Measured 42 kg/acre against a configured reference band of 60–120 kg/acre.",
  },
  {
    id: "r2",
    parameter: "Organic Carbon",
    condition: "Organic carbon is slightly below the configured reference band.",
    severity: "Medium",
    recommendation:
      "Consider organic matter management practices suited to your field and crop cycle.",
    reason: "Measured 0.48% against a configured reference band of 0.50–0.90%.",
  },
  {
    id: "r3",
    parameter: "pH",
    condition: "Soil reaction is slightly acidic but within the workable range.",
    severity: "Low",
    recommendation:
      "Consider appropriate soil-management practices based on agricultural guidance.",
    reason: "Measured pH 6.4 against a configured reference band of 6.0–7.5.",
  },
  {
    id: "r4",
    parameter: "Potassium",
    condition: "Potassium is within the configured reference band.",
    severity: "Low",
    recommendation: "Maintain current practices and re-test in the next crop cycle.",
    reason: "Measured 95 kg/acre against a configured reference band of 60–140 kg/acre.",
  },
];

export const RECOMMENDATION_DISCLAIMER =
  "Recommendations are based on soil-test values and configured agricultural rules. Consult a qualified agricultural expert before making significant changes to fertilizer application.";

export const activity = [
  {
    id: "a1",
    title: "Soil Health Card generated",
    detail: "Sample SS-2026-0841 · Field A",
    time: "2 days ago",
  },
  {
    id: "a2",
    title: "Sample received by laboratory",
    detail: "Sample SS-2026-0798 · Field C",
    time: "4 days ago",
  },
  {
    id: "a3",
    title: "Sample collection scheduled",
    detail: "Sample SS-2026-0777 · Field A",
    time: "6 days ago",
  },
  {
    id: "a4",
    title: "Profile details updated",
    detail: "Land area changed to 5 acres",
    time: "2 weeks ago",
  },
];

export const notifications = [
  {
    id: "n1",
    title: "New report available",
    detail: "Field A soil health card is ready",
    time: "2d",
  },
  { id: "n2", title: "Sample in processing", detail: "SS-2026-0798 is being analysed", time: "4d" },
  { id: "n3", title: "Reminder", detail: "Field C is due for re-testing", time: "1w" },
];

/* ---------------- Laboratory ---------------- */

export const labSamples = [
  {
    id: "ls1",
    sampleId: "SS-2026-0841",
    farmer: "Ravi Kumar",
    field: "Field A",
    collectionDate: "08 Aug 2026",
    status: "Completed" as TestStatus,
  },
  {
    id: "ls2",
    sampleId: "SS-2026-0798",
    farmer: "Ravi Kumar",
    field: "Field C",
    collectionDate: "16 Aug 2026",
    status: "Processing" as TestStatus,
  },
  {
    id: "ls3",
    sampleId: "SS-2026-0777",
    farmer: "Ravi Kumar",
    field: "Field A",
    collectionDate: "18 Aug 2026",
    status: "Pending" as TestStatus,
  },
  {
    id: "ls4",
    sampleId: "SS-2026-0765",
    farmer: "Lakshmi Devi",
    field: "North Plot",
    collectionDate: "17 Aug 2026",
    status: "Pending" as TestStatus,
  },
  {
    id: "ls5",
    sampleId: "SS-2026-0752",
    farmer: "Suresh Reddy",
    field: "Canal Field",
    collectionDate: "15 Aug 2026",
    status: "Processing" as TestStatus,
  },
  {
    id: "ls6",
    sampleId: "SS-2026-0740",
    farmer: "Anitha Rao",
    field: "Plot 2",
    collectionDate: "12 Aug 2026",
    status: "Completed" as TestStatus,
  },
];

export const labStats = {
  total: 248,
  pending: 18,
  processing: 24,
  completed: 206,
};

export const farmersList = [
  "Ravi Kumar",
  "Lakshmi Devi",
  "Suresh Reddy",
  "Anitha Rao",
  "Md. Iqbal",
];

/* ---------------- Admin ---------------- */

export const adminStats = {
  farmers: 1284,
  laboratories: 12,
  soilTests: 3946,
  completedReports: 3512,
  averageScore: 71,
};

export const testsOverTime = [
  { month: "Mar", tests: 210 },
  { month: "Apr", tests: 268 },
  { month: "May", tests: 305 },
  { month: "Jun", tests: 342 },
  { month: "Jul", tests: 398 },
  { month: "Aug", tests: 431 },
];

export const healthDistribution = [
  { band: "Poor (0-40)", count: 214 },
  { band: "Fair (41-60)", count: 688 },
  { band: "Good (61-80)", count: 1794 },
  { band: "Excellent (81-100)", count: 816 },
];

export const farmersByRegion = [
  { region: "Nellore", farmers: 412 },
  { region: "Guntur", farmers: 306 },
  { region: "Krishna", farmers: 244 },
  { region: "Prakasam", farmers: 188 },
  { region: "Chittoor", farmers: 134 },
];

export const statusDistribution = [
  { name: "Completed", value: 3512 },
  { name: "Processing", value: 288 },
  { name: "Pending", value: 146 },
];

export const users = [
  {
    id: "u1",
    name: "Ravi Kumar",
    email: "ravi.kumar@example.com",
    role: "Farmer",
    status: "Active",
    created: "12 Mar 2025",
  },
  {
    id: "u2",
    name: "Lakshmi Devi",
    email: "lakshmi.devi@example.com",
    role: "Farmer",
    status: "Active",
    created: "04 Apr 2025",
  },
  {
    id: "u3",
    name: "Suresh Reddy",
    email: "suresh.reddy@example.com",
    role: "Farmer",
    status: "Disabled",
    created: "22 May 2025",
  },
  {
    id: "u4",
    name: "Dr. Meena Sharma",
    email: "meena.sharma@lab.example.com",
    role: "Laboratory Technician",
    status: "Active",
    created: "09 Jan 2025",
  },
  {
    id: "u5",
    name: "Karthik N.",
    email: "karthik@lab.example.com",
    role: "Laboratory Technician",
    status: "Active",
    created: "17 Feb 2026",
  },
  {
    id: "u6",
    name: "System Administrator",
    email: "admin@soilsmart.example.com",
    role: "Administrator",
    status: "Active",
    created: "01 Jan 2025",
  },
];

export const laboratories = [
  {
    id: "l1",
    name: "Nellore District Soil Testing Lab",
    location: "Nellore, AP",
    contact: "+91 90000 11111",
    tests: 1284,
    status: "Active",
  },
  {
    id: "l2",
    name: "Gudur Regional Lab",
    location: "Gudur, AP",
    contact: "+91 90000 22222",
    tests: 742,
    status: "Active",
  },
  {
    id: "l3",
    name: "Guntur Central Lab",
    location: "Guntur, AP",
    contact: "+91 90000 33333",
    tests: 968,
    status: "Active",
  },
  {
    id: "l4",
    name: "Ongole Soil Lab",
    location: "Ongole, AP",
    contact: "+91 90000 44444",
    tests: 412,
    status: "Inactive",
  },
];

export const adminReports = [
  {
    id: "ar1",
    sampleId: "SS-2026-0841",
    farmer: "Ravi Kumar",
    lab: "Nellore District Soil Testing Lab",
    date: "12 Aug 2026",
    status: "Completed" as TestStatus,
    score: 76,
  },
  {
    id: "ar2",
    sampleId: "SS-2026-0810",
    farmer: "Ravi Kumar",
    lab: "Nellore District Soil Testing Lab",
    date: "02 Aug 2026",
    status: "Completed" as TestStatus,
    score: 68,
  },
  {
    id: "ar3",
    sampleId: "SS-2026-0765",
    farmer: "Lakshmi Devi",
    lab: "Guntur Central Lab",
    date: "—",
    status: "Pending" as TestStatus,
    score: null,
  },
  {
    id: "ar4",
    sampleId: "SS-2026-0752",
    farmer: "Suresh Reddy",
    lab: "Gudur Regional Lab",
    date: "—",
    status: "Processing" as TestStatus,
    score: null,
  },
  {
    id: "ar5",
    sampleId: "SS-2026-0740",
    farmer: "Anitha Rao",
    lab: "Guntur Central Lab",
    date: "10 Aug 2026",
    status: "Completed" as TestStatus,
    score: 84,
  },
  {
    id: "ar6",
    sampleId: "SS-2026-0712",
    farmer: "Md. Iqbal",
    lab: "Ongole Soil Lab",
    date: "05 Aug 2026",
    status: "Completed" as TestStatus,
    score: 47,
  },
];

export function scoreBand(score: number) {
  if (score >= 81) return "Excellent";
  if (score >= 61) return "Good";
  if (score >= 41) return "Fair";
  return "Poor";
}
