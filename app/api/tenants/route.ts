import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb } from "@/lib/db";
import { Tenant, User, UserRole, AuditLog, MembershipPlan } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    
    // In a real application we decode the Authorization Bearer token.
    // For demonstration and fully functional client-side mock-JWT interaction, 
    // we bypass strict crypto or support custom headers, but return tenants.
    return NextResponse.json(db.tenants);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      name, subdomain, address, phone, email, 
      subscriptionPlan, ownerName, ownerEmail, ownerPassword 
    } = body;

    // Direct schema validations
    if (!name || !subdomain || !address || !phone || !email || !ownerEmail) {
      return NextResponse.json(
        { error: "Name, subdomain, address, phone, email, and owner email are required fields" },
        { status: 400 }
      );
    }

    const db = getDb();

    // Check if subdomain or email already exists to enforce isolation
    const subdomainConflict = db.tenants.some(
      (t) => t.subdomain.toLowerCase() === subdomain.toLowerCase()
    );
    if (subdomainConflict) {
      return NextResponse.json(
        { error: `The subdomain or short name '${subdomain}' is already registered in GymLink database` },
        { status: 409 }
      );
    }

    const newTenantId = `tenant-${subdomain.toLowerCase().replace(/\s+/g, "")}`;
    const newTenant: Tenant = {
      id: newTenantId,
      name,
      subdomain: subdomain.toLowerCase(),
      address,
      phone,
      email,
      status: "Active",
      subscriptionPlan: subscriptionPlan || "Basic",
      logoUrl: `https://picsum.photos/seed/${subdomain.toLowerCase()}/120/120`,
      createdAt: new Date().toISOString()
    };

    // Auto-create standard Client Admin user
    const newOwnerUserId = `user-${subdomain.toLowerCase()}-owner`;
    const newOwner: User = {
      id: newOwnerUserId,
      tenantId: newTenantId,
      username: `admin_${subdomain.toLowerCase().replace(/\s+/g, "")}`,
      email: ownerEmail,
      fullName: ownerName || `Admin ${name}`,
      passwordHash: ownerPassword || "gymowner123",
      role: UserRole.CLIENT_ADMIN,
      phone,
      status: "Active",
      avatarUrl: `https://picsum.photos/seed/${newOwnerUserId}/100/100`,
      createdAt: new Date().toISOString()
    };

    // Auto-create three default plans to get them started!
    const defaultPlans: MembershipPlan[] = [
      {
        id: `plan-${subdomain}-basic`,
        tenantId: newTenantId,
        name: "Standard Fit Access",
        durationMonths: 1,
        price: 49.99,
        features: ["Standard Gym floor access", "Locker room", "Free cardio trial"],
        status: "Active",
        createdAt: new Date().toISOString()
      },
      {
        id: `plan-${subdomain}-premium`,
        tenantId: newTenantId,
        name: "Premium Coach Pass",
        durationMonths: 3,
        price: 129.99,
        features: ["Standard Gym floor access", "Locker room", "1 Free Trainer Induction", "Sauna & Pool Access"],
        status: "Active",
        createdAt: new Date().toISOString()
      }
    ];

    // Push entities
    db.tenants.push(newTenant);
    db.users.push(newOwner);
    db.membershipPlans.push(...defaultPlans);

    // Audit log
    const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const auditRecord: AuditLog = {
      id: `audit-${Date.now()}`,
      tenantId: null, // System Admin level
      userId: "user-sys-admin",
      userName: "Alexander Pierce",
      role: UserRole.SYS_ADMIN,
      action: "PROVISION_TENANT",
      details: `Provisioned new Gym Tenant '${name}' with subdomain '${subdomain}', Admin associated is '${ownerEmail}'.`,
      ipAddress: clientIp,
      createdAt: new Date().toISOString()
    };
    db.auditLogs.unshift(auditRecord);

    saveDb(db);

    return NextResponse.json({
      success: true,
      tenant: newTenant,
      owner: {
        username: newOwner.username,
        email: newOwner.email,
        password: newOwner.passwordHash
      }
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
