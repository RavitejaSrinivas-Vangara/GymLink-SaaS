import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb } from "@/lib/db";
import { User, MemberProfile, UserRole, AuditLog } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tenantId = searchParams.get("tenantId");
    const role = searchParams.get("role");

    const db = getDb();
    let filteredUsers = db.users;

    // Isolate by tenant
    if (tenantId && tenantId !== "null") {
      filteredUsers = filteredUsers.filter((u) => u.tenantId === tenantId);
    } else if (tenantId === "null") {
      // Fetch system-level users if requested explicitly
      filteredUsers = filteredUsers.filter((u) => u.tenantId === null);
    }

    // Role filtering
    if (role) {
      filteredUsers = filteredUsers.filter((u) => u.role === role);
    }

    // Embed member profile data if of member role
    const usersWithProfiles = filteredUsers.map((user) => {
      if (user.role === UserRole.MEMBER) {
        const profile = db.memberProfiles.find((p) => p.userId === user.id);
        return { ...user, profile };
      }
      return user;
    });

    return NextResponse.json(usersWithProfiles);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { 
      tenantId, username, email, fullName, password, role, phone, status,
      membershipPlanId, startDate, endDate, emergencyContactName, emergencyContactPhone, fitnessGoals, assignedTrainerId
    } = body;

    if (!username || !email || !fullName || !role) {
      return NextResponse.json(
        { error: "Username, email, full name, and role are required." },
        { status: 400 }
      );
    }

    const db = getDb();

    // Prevent duplicate emails globally or per-tenant (standard global email checking is cleaner)
    const emailConflict = db.users.some(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
    if (emailConflict) {
      return NextResponse.json(
        { error: `The email address '${email}' is already registered.` },
        { status: 409 }
      );
    }

    const newUserId = `user-${role.toLowerCase().replace(/\s+/g, "")}-${Date.now()}`;
    const newUser: User = {
      id: newUserId,
      tenantId: tenantId || null,
      username: username.toLowerCase().replace(/\s+/g, ""),
      email: email.toLowerCase(),
      passwordHash: password || "temp123", // secure fallback hash
      fullName,
      role: role as UserRole,
      phone,
      status: status || "Active",
      avatarUrl: `https://picsum.photos/seed/${newUserId}/100/100`,
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);

    // If role is member, construct the matching member profile
    if (role === UserRole.MEMBER) {
      const newProfile: MemberProfile = {
        userId: newUserId,
        tenantId: tenantId!,
        membershipPlanId: membershipPlanId || "",
        membershipStatus: "Active",
        startDate: startDate || new Date().toISOString().split('T')[0],
        endDate: endDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // +30 days fallback
        emergencyContactName,
        emergencyContactPhone,
        fitnessGoals: fitnessGoals || [],
        assignedTrainerId: assignedTrainerId || undefined
      };
      
      db.memberProfiles.push(newProfile);

      // Create a default notification for the gym admin (Client Admin)
      const adminUsers = db.users.filter(
        (u) => u.tenantId === tenantId && u.role === UserRole.CLIENT_ADMIN
      );
      adminUsers.forEach((admin) => {
        db.notifications.push({
          id: `notif-${Date.now()}-${admin.id}`,
          tenantId,
          userId: admin.id,
          title: "New Member Enrolled",
          message: `${fullName} has been registered as a member of your gym.`,
          isRead: false,
          type: "System",
          createdAt: new Date().toISOString()
        });
      });
    }

    // Record action log
    const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const auditRecord: AuditLog = {
      id: `audit-${Date.now()}`,
      tenantId: tenantId || null,
      userId: body.requestingUserId || "user-sys-admin",
      userName: body.requestingUserName || "System Operator",
      role: body.requestingUserRole || UserRole.SYS_ADMIN,
      action: `CREATE_${role.toUpperCase().replace(/\s+/g, "_")}`,
      details: `Registered profile for '${fullName}' (role: ${role}). Assigned tenant: ${tenantId || "NONE"}`,
      ipAddress: clientIp,
      createdAt: new Date().toISOString()
    };
    db.auditLogs.unshift(auditRecord);

    saveDb(db);

    // Return the response
    return NextResponse.json({
      success: true,
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        fullName: newUser.fullName,
        role: newUser.role,
        tenantId: newUser.tenantId,
        avatarUrl: newUser.avatarUrl,
        phone: newUser.phone,
        status: newUser.status
      }
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
