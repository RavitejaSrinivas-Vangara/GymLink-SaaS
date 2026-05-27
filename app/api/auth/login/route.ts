import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb } from "@/lib/db";
import { AuditLog, UserRole } from "@/lib/types";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    const db = getDb();
    
    // Find the user by email or username
    const user = db.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() || u.username.toLowerCase() === email.toLowerCase()
    );

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email, username or password" },
        { status: 401 }
      );
    }

    // Verify simulated hashed password
    if (user.passwordHash !== password) {
      return NextResponse.json(
        { error: "Invalid email, username or password" },
        { status: 401 }
      );
    }

    if (user.status !== "Active") {
      return NextResponse.json(
        { error: "This user account is deactivated" },
        { status: 403 }
      );
    }

    // Tenant-level block checks: if the user belongs to a tenant, check if the tenant is active!
    if (user.tenantId) {
      const tenant = db.tenants.find((t) => t.id === user.tenantId);
      if (tenant && tenant.status !== "Active") {
        // Only block if they aren't System Admin who can login to everything
        return NextResponse.json(
          { error: `The organization ${tenant.name} is inactive. Please contact the administrator.` },
          { status: 403 }
        );
      }
    }

    // Generate response token
    const token = `mock-jwt-header.${btoa(JSON.stringify({ userId: user.id, role: user.role, tenantId: user.tenantId }))}.signature`;

    // Append Login Action audit log
    const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const newAudit: AuditLog = {
      id: `audit-${Date.now()}`,
      tenantId: user.tenantId,
      userId: user.id,
      userName: user.fullName,
      role: user.role,
      action: "USER_LOGIN",
      details: `Successful authentication. JWT session initialized. Client OS: ${req.headers.get("user-agent") || "Web Browser"}`,
      ipAddress: clientIp,
      createdAt: new Date().toISOString()
    };
    
    db.auditLogs.unshift(newAudit);
    saveDb(db);

    // Get Tenant details
    const tenantDetails = user.tenantId 
      ? db.tenants.find((t) => t.id === user.tenantId) 
      : null;

    return NextResponse.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        tenantId: user.tenantId,
        avatarUrl: user.avatarUrl,
        status: user.status
      },
      tenant: tenantDetails,
      expiresIn: 86400, // 24 hours
      refreshToken: `mock-refresh-token-${Date.now()}-${user.id}`
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: "Server authentication error: " + err.message },
      { status: 500 }
    );
  }
}
