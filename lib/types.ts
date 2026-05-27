export enum UserRole {
  SYS_ADMIN = "System Admin",
  CLIENT_ADMIN = "Client Admin",
  TRAINER = "Trainer",
  STAFF = "Staff",
  MEMBER = "Member"
}

export interface Tenant {
  id: string; // e.g. "tenant-1"
  name: string; // e.g. "Capo Power House"
  subdomain: string; // e.g. "capo"
  logoUrl?: string;
  address: string;
  phone: string;
  email: string;
  status: "Active" | "Inactive";
  subscriptionPlan: "Basic" | "Premium" | "Enterprise";
  createdAt: string;
}

export interface User {
  id: string;
  tenantId: string | null; // null for System Admin
  username: string;
  email: string;
  passwordHash: string; // Simulating secure hashing
  fullName: string;
  role: UserRole;
  phone?: string;
  status: "Active" | "Inactive";
  avatarUrl?: string;
  createdAt: string;
}

export interface MemberProfile {
  userId: string;
  tenantId: string;
  membershipPlanId: string;
  membershipStatus: "Active" | "Expired" | "Suspended" | "Pending";
  startDate: string;
  endDate: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  fitnessGoals?: string[];
  assignedTrainerId?: string;
}

export interface MembershipPlan {
  id: string;
  tenantId: string;
  name: string;
  durationMonths: number;
  price: number;
  features: string[]; // e.g. ["24/7 Access", "Sauna", "1 Personal Trainer Session"]
  status: "Active" | "Inactive";
  createdAt: string;
}

export interface Payment {
  id: string;
  tenantId: string;
  memberId: string; // references User.id
  amount: number;
  paymentMethod: "Credit Card" | "Bank Transfer" | "Cash" | "UPI";
  status: "Success" | "Pending" | "Failed";
  billingCycle: string; // e.g. "May 2026"
  createdAt: string;
}

export interface Attendance {
  id: string;
  tenantId: string;
  memberId: string; // references User.id
  checkInTime: string;
  checkOutTime?: string;
  deviceType: "Front Desk Console" | "Mobile App QR" | "RFID Scanner";
}

export interface WorkoutExercise {
  name: string;
  sets: number;
  reps: string; // e.g. "10-12" or "AMRAP"
  weightKg?: number;
}

export interface WorkoutPlan {
  id: string;
  tenantId: string;
  memberId: string; // references User.id
  trainerId: string; // references User.id
  title: string; // e.g. "Hypertrophy Push Day"
  description?: string;
  exercises: WorkoutExercise[];
  dietNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FitnessNote {
  id: string;
  tenantId: string;
  memberId: string;
  trainerId: string;
  note: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  tenantId: string | null; // null for System Admins
  userId: string; // target user
  title: string;
  message: string;
  isRead: boolean;
  type: "System" | "Payment" | "Workout" | "Attendance";
  createdAt: string;
}

export interface AuditLog {
  id: string;
  tenantId: string | null;
  userId: string;
  userName: string;
  role: UserRole;
  action: string; // e.g. "Create Client", "Check-in Member"
  details: string; // metadata JSON or descriptive string
  ipAddress: string;
  createdAt: string;
}

export interface GlobalSettings {
  systemName: string;
  supportEmail: string;
  allowSelfRegistration: boolean;
  enableMaintenanceMode: boolean;
}
