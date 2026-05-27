import fs from "fs";
import path from "path";
import { 
  UserRole, Tenant, User, MemberProfile, MembershipPlan, 
  Payment, Attendance, WorkoutPlan, FitnessNote, Notification, AuditLog, GlobalSettings 
} from "./types";

interface DbSchema {
  tenants: Tenant[];
  users: User[];
  memberProfiles: MemberProfile[];
  membershipPlans: MembershipPlan[];
  payments: Payment[];
  attendance: Attendance[];
  workoutPlans: WorkoutPlan[];
  fitnessNotes: FitnessNote[];
  notifications: Notification[];
  auditLogs: AuditLog[];
  settings: GlobalSettings;
}

const STORE_FILE = path.join(process.cwd(), "lib", "database-store.json");

const initialSeed: DbSchema = {
  settings: {
    systemName: "GymLink SaaS",
    supportEmail: "support@gymlinksaas.com",
    allowSelfRegistration: true,
    enableMaintenanceMode: false,
  },
  tenants: [
    {
      id: "tenant-capo",
      name: "Capo Power House",
      subdomain: "capo",
      address: "102 Power St, Venice Beach, CA",
      phone: "+1 (555) 123-4567",
      email: "info@capopower.com",
      status: "Active",
      subscriptionPlan: "Enterprise",
      logoUrl: "https://picsum.photos/seed/capo/120/120",
      createdAt: "2026-01-10T08:00:00Z"
    },
    {
      id: "tenant-fitzone",
      name: "FitZone Fitness",
      subdomain: "fitzone",
      address: "456 Wellness Ave, Miami, FL",
      phone: "+1 (555) 987-6543",
      email: "contact@fitzone.com",
      status: "Active",
      subscriptionPlan: "Premium",
      logoUrl: "https://picsum.photos/seed/fitzone/120/120",
      createdAt: "2026-02-15T09:30:00Z"
    },
    {
      id: "tenant-muscle",
      name: "Muscle Factory",
      subdomain: "muscle",
      address: "789 Iron Blvd, Detroit, MI",
      phone: "+1 (555) 444-2222",
      email: "train@musclefn.com",
      status: "Inactive",
      subscriptionPlan: "Basic",
      logoUrl: "https://picsum.photos/seed/muscle/120/120",
      createdAt: "2026-03-01T10:00:00Z"
    }
  ],
  users: [
    // 1. System Admin
    {
      id: "user-sys-admin",
      tenantId: null,
      username: "sysadmin",
      email: "admin@gymlink.com",
      passwordHash: "admin123", // simulation hash
      fullName: "Alexander Pierce",
      role: UserRole.SYS_ADMIN,
      phone: "+1 (555) 000-0001",
      status: "Active",
      avatarUrl: "https://picsum.photos/seed/alex/100/100",
      createdAt: "2026-01-01T00:00:00Z"
    },
    // 2. Client Admins
    {
      id: "user-capo-admin",
      tenantId: "tenant-capo",
      username: "capoomin",
      email: "owner.capo@gymlink.com",
      passwordHash: "capo123",
      fullName: "Marcus Aurelius",
      role: UserRole.CLIENT_ADMIN,
      phone: "+1 (555) 111-2222",
      status: "Active",
      avatarUrl: "https://picsum.photos/seed/marcus/100/100",
      createdAt: "2026-01-10T09:00:00Z"
    },
    {
      id: "user-fitzone-admin",
      tenantId: "tenant-fitzone",
      username: "fitzoneowner",
      email: "owner.fitzone@gymlink.com",
      passwordHash: "fitzone123",
      fullName: "Sarah Jenkins",
      role: UserRole.CLIENT_ADMIN,
      phone: "+1 (555) 222-3333",
      status: "Active",
      avatarUrl: "https://picsum.photos/seed/sarah/100/100",
      createdAt: "2026-02-15T10:00:00Z"
    },
    {
      id: "user-muscle-admin",
      tenantId: "tenant-muscle",
      username: "muscleowner",
      email: "owner.muscle@gymlink.com",
      passwordHash: "muscle123",
      fullName: "Arnold Coleman",
      role: UserRole.CLIENT_ADMIN,
      phone: "+1 (555) 333-4444",
      status: "Active",
      avatarUrl: "https://picsum.photos/seed/arnold/100/100",
      createdAt: "2026-03-01T11:00:00Z"
    },
    // 3. Trainers
    {
      id: "user-capo-trainer",
      tenantId: "tenant-capo",
      username: "trainer_bob",
      email: "bob@capo.com",
      passwordHash: "trainer123",
      fullName: "Bob Fletcher",
      role: UserRole.TRAINER,
      phone: "+1 (555) 777-8888",
      status: "Active",
      avatarUrl: "https://picsum.photos/seed/bob/100/100",
      createdAt: "2026-01-12T14:20:00Z"
    },
    {
      id: "user-fitzone-trainer",
      tenantId: "tenant-fitzone",
      username: "trainer_kelly",
      email: "kelly@fitzone.com",
      passwordHash: "trainer123",
      fullName: "Kelly Vance",
      role: UserRole.TRAINER,
      phone: "+1 (555) 888-9999",
      status: "Active",
      avatarUrl: "https://picsum.photos/seed/kelly/100/100",
      createdAt: "2026-02-17T11:15:00Z"
    },
    // 4. Staff Members
    {
      id: "user-capo-staff",
      tenantId: "tenant-capo",
      username: "staff_lisa",
      email: "lisa@capo.com",
      passwordHash: "staff123",
      fullName: "Lisa Green",
      role: UserRole.STAFF,
      phone: "+1 (555) 444-5555",
      status: "Active",
      avatarUrl: "https://picsum.photos/seed/lisa/100/100",
      createdAt: "2026-01-14T09:00:00Z"
    },
    // 5. Gym Members
    {
      id: "user-member-john",
      tenantId: "tenant-capo",
      username: "john_doe",
      email: "john@gmail.com",
      passwordHash: "member123",
      fullName: "John Doe",
      role: UserRole.MEMBER,
      phone: "+1 (555) 123-0000",
      status: "Active",
      avatarUrl: "https://picsum.photos/seed/johndoe/100/100",
      createdAt: "2026-01-15T11:00:00Z"
    },
    {
      id: "user-member-alice",
      tenantId: "tenant-fitzone",
      username: "alice_smith",
      email: "alice@gmail.com",
      passwordHash: "member123",
      fullName: "Alice Smith",
      role: UserRole.MEMBER,
      phone: "+1 (555) 234-0000",
      status: "Active",
      avatarUrl: "https://picsum.photos/seed/alicesmith/100/100",
      createdAt: "2026-02-20T10:30:00Z"
    },
    {
      id: "user-member-kevin",
      tenantId: "tenant-muscle",
      username: "kevin_flex",
      email: "kevin@gmail.com",
      passwordHash: "member123",
      fullName: "Kevin Flex",
      role: UserRole.MEMBER,
      phone: "+1 (555) 345-0000",
      status: "Active",
      avatarUrl: "https://picsum.photos/seed/kevinflex/100/100",
      createdAt: "2026-03-05T09:00:00Z"
    }
  ],
  memberProfiles: [
    {
      userId: "user-member-john",
      tenantId: "tenant-capo",
      membershipPlanId: "plan-capo-premium",
      membershipStatus: "Active",
      startDate: "2026-01-15",
      endDate: "2026-07-15",
      emergencyContactName: "Jane Doe",
      emergencyContactPhone: "+1 (555) 123-9999",
      fitnessGoals: ["Build Muscle", "Increase Bench Press", "Improve Endurance"],
      assignedTrainerId: "user-capo-trainer"
    },
    {
      userId: "user-member-alice",
      tenantId: "tenant-fitzone",
      membershipPlanId: "plan-fitzone-yearly",
      membershipStatus: "Active",
      startDate: "2026-02-20",
      endDate: "2027-02-20",
      emergencyContactName: "Robert Smith",
      emergencyContactPhone: "+1 (555) 234-9999",
      fitnessGoals: ["Fat Loss", "Yoga Flexibility"],
      assignedTrainerId: "user-fitzone-trainer"
    },
    {
      userId: "user-member-kevin",
      tenantId: "tenant-muscle",
      membershipPlanId: "plan-muscle-standard",
      membershipStatus: "Pending",
      startDate: "2026-03-05",
      endDate: "2026-04-05",
      emergencyContactName: "Max Flex",
      emergencyContactPhone: "+1 (555) 345-9999",
      fitnessGoals: ["Powerlifting Prep"]
    }
  ],
  membershipPlans: [
    // Capo Plans
    {
      id: "plan-capo-standard",
      tenantId: "tenant-capo",
      name: "Standard Power Access",
      durationMonths: 1,
      price: 59.99,
      features: ["Full Gym Floor Access", "Locker Room & Showers", "Free Weights Zone"],
      status: "Active",
      createdAt: "2026-01-10T08:30:00Z"
    },
    {
      id: "plan-capo-premium",
      tenantId: "tenant-capo",
      name: "Elite Iron Membership",
      durationMonths: 6,
      price: 299.99,
      features: ["Full Gym Floor Access", "Locker Room & Showers", "Free Weights Zone", "Sauna & Steam Access", "1 Private Assessment/Month", "Free Shakes at Juice Bar"],
      status: "Active",
      createdAt: "2026-01-10T08:35:00Z"
    },
    // FitZone Plans
    {
      id: "plan-fitzone-yearly",
      tenantId: "tenant-fitzone",
      name: "FitZone Wellness Pass",
      durationMonths: 12,
      price: 499.00,
      features: ["All Cardio & Strength Zones", "Group Yoga & Pilates Classes", "Pool & Sauna Lounge", "Mobile App Tracking Dashboard", "Complementary Fitness Diagnostics"],
      status: "Active",
      createdAt: "2026-02-15T09:45:00Z"
    },
    // Muscle Factory Plans
    {
      id: "plan-muscle-standard",
      tenantId: "tenant-muscle",
      name: "Iron Animal Plan",
      durationMonths: 1,
      price: 39.99,
      features: ["Heavy Weights Zone Access", "Chalk Allowed", "Loud Music Zone Access"],
      status: "Active",
      createdAt: "2026-03-01T10:15:00Z"
    }
  ],
  payments: [
    {
      id: "pay-1",
      tenantId: "tenant-capo",
      memberId: "user-member-john",
      amount: 299.99,
      paymentMethod: "Credit Card",
      status: "Success",
      billingCycle: "Jan - Jul 2026",
      createdAt: "2026-01-15T11:10:00Z"
    },
    {
      id: "pay-2",
      tenantId: "tenant-fitzone",
      memberId: "user-member-alice",
      amount: 499.00,
      paymentMethod: "Bank Transfer",
      status: "Success",
      billingCycle: "Feb 2026 - Feb 2027",
      createdAt: "2026-02-20T10:45:00Z"
    },
    {
      id: "pay-3",
      tenantId: "tenant-muscle",
      memberId: "user-member-kevin",
      amount: 39.99,
      paymentMethod: "Cash",
      status: "Pending",
      billingCycle: "Mar 2026",
      createdAt: "2026-03-05T09:15:00Z"
    }
  ],
  attendance: [
    {
      id: "att-1",
      tenantId: "tenant-capo",
      memberId: "user-member-john",
      checkInTime: "2026-05-25T08:00:00Z",
      checkOutTime: "2026-05-25T09:30:00Z",
      deviceType: "RFID Scanner"
    },
    {
      id: "att-2",
      tenantId: "tenant-capo",
      memberId: "user-member-john",
      checkInTime: "2026-05-26T08:15:00Z",
      checkOutTime: "2026-05-26T09:45:00Z",
      deviceType: "RFID Scanner"
    },
    {
      id: "att-3",
      tenantId: "tenant-fitzone",
      memberId: "user-member-alice",
      checkInTime: "2026-05-26T17:30:00Z",
      checkOutTime: "2026-05-26T18:45:00Z",
      deviceType: "Mobile App QR"
    },
    {
      id: "att-4",
      tenantId: "tenant-capo",
      memberId: "user-member-john",
      checkInTime: "2026-05-27T07:15:00Z", // Todays checkin
      deviceType: "Front Desk Console"
    }
  ],
  workoutPlans: [
    {
      id: "workout-capo-john",
      tenantId: "tenant-capo",
      memberId: "user-member-john",
      trainerId: "user-capo-trainer",
      title: "Venice Heavy Push A",
      description: "Focus on progressive overload on compound movements.",
      exercises: [
        { name: "Incline Barbell Bench Press", sets: 4, reps: "6-8", weightKg: 85 },
        { name: "Dumbbell Overhead Shoulder Press", sets: 3, reps: "8-10", weightKg: 30 },
        { name: "Weighted Chest Dips", sets: 3, reps: "10-12", weightKg: 20 },
        { name: "Cable Overhead Tricep Extension", sets: 4, reps: "12-15", weightKg: 25 }
      ],
      dietNotes: "High protein intake. Drink at least 3.5 liters of water daily. Take 5g Creatine monohydrate post-workout.",
      createdAt: "2026-01-20T16:00:00Z",
      updatedAt: "2026-05-10T12:00:00Z"
    },
    {
      id: "workout-fitzone-alice",
      tenantId: "tenant-fitzone",
      memberId: "user-member-alice",
      trainerId: "user-fitzone-trainer",
      title: "Lean & Toned Full Body Cycle",
      description: "Circuit style training to elevate heart rate.",
      exercises: [
        { name: "Kettlebell Goblet Squats", sets: 3, reps: "15", weightKg: 16 },
        { name: "Dumbbell Renegade Rows", sets: 3, reps: "12 per arm", weightKg: 10 },
        { name: "Medicine Ball Slams", sets: 3, reps: "20", weightKg: 8 },
        { name: "Plank Hold", sets: 3, reps: "60 seconds" }
      ],
      dietNotes: "Slight caloric deficit. Focus on fiber-rich vegetables, lean poultry, and complex carbs (sweet potato, oats).",
      createdAt: "2026-02-25T11:00:00Z",
      updatedAt: "2026-02-25T11:00:00Z"
    }
  ],
  fitnessNotes: [
    {
      id: "note-1",
      tenantId: "tenant-capo",
      memberId: "user-member-john",
      trainerId: "user-capo-trainer",
      note: "John reached a new personal record of 100kg on standard flat bench press today. Highly motivated, form was clean and locked.",
      createdAt: "2026-05-20T10:00:00Z"
    }
  ],
  notifications: [
    {
      id: "notif-1",
      tenantId: "tenant-capo",
      userId: "user-capo-admin",
      title: "New Member Registration",
      message: "John Doe registered and joined key plan 'Elite Iron Membership'.",
      isRead: false,
      type: "System",
      createdAt: "2026-01-15T11:05:00Z"
    },
    {
      id: "notif-2",
      tenantId: "tenant-capo",
      userId: "user-member-john",
      title: "Workout Updated",
      message: "Trainer Bob Fletcher has updated your 'Venice Heavy Push A' prescription.",
      isRead: false,
      type: "Workout",
      createdAt: "2026-05-10T12:05:00Z"
    },
    {
      id: "notif-3",
      tenantId: null,
      userId: "user-sys-admin",
      title: "Database System Status",
      message: "Tenant 'Muscle Factory' status deactivated due to registration validation limits.",
      isRead: false,
      type: "System",
      createdAt: "2026-03-01T12:00:00Z"
    }
  ],
  auditLogs: [
    {
      id: "log-1",
      tenantId: null,
      userId: "user-sys-admin",
      userName: "Alexander Pierce",
      role: UserRole.SYS_ADMIN,
      action: "PROVISION_TENANT",
      details: "Database shard mapped and subscription allocated for landlord Capo Power House",
      ipAddress: "192.168.1.55",
      createdAt: "2026-01-10T08:00:00Z"
    },
    {
      id: "log-2",
      tenantId: "tenant-capo",
      userId: "user-capo-admin",
      userName: "Marcus Aurelius",
      role: UserRole.CLIENT_ADMIN,
      action: "ASSIGN_TRAINER",
      details: "Assigned head coach Bob Fletcher to premium member John Doe",
      ipAddress: "24.112.5.3",
      createdAt: "2026-01-18T14:00:00Z"
    }
  ]
};

// Thread-safe-ish read and write helper
export function getDb(): DbSchema {
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, "utf-8");
      return JSON.parse(raw);
    }
  } catch (error) {
    console.error("Failed to read JSON DB, falling back to seed", error);
  }
  
  // If not exists, write it down!
  saveDb(initialSeed);
  return initialSeed;
}

export function saveDb(data: DbSchema) {
  try {
    const parentDir = path.dirname(STORE_FILE);
    if (!fs.existsSync(parentDir)) {
      fs.mkdirSync(parentDir, { recursive: true });
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to write to JSON db store", error);
  }
}
