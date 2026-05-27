import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb } from "@/lib/db";
import { AuditLog, UserRole } from "@/lib/types";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: userId } = await params;
    const db = getDb();
    const user = db.users.find((u) => u.id === userId);

    if (!user) {
      return NextResponse.json({ error: "User profile not found." }, { status: 404 });
    }

    const profile = user.role === UserRole.MEMBER
      ? db.memberProfiles.find((p) => p.userId === userId)
      : null;

    return NextResponse.json({ ...user, profile });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: userId } = await params;
    const body = await req.json();
    const { 
      fullName, phone, status, membershipPlanId, membershipStatus,
      startDate, endDate, emergencyContactName, emergencyContactPhone, 
      fitnessGoals, assignedTrainerId, password
    } = body;

    const db = getDb();
    const userIndex = db.users.findIndex((u) => u.id === userId);

    if (userIndex === -1) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const previousStatus = db.users[userIndex].status;

    // Build update user
    db.users[userIndex] = {
      ...db.users[userIndex],
      fullName: fullName ?? db.users[userIndex].fullName,
      phone: phone ?? db.users[userIndex].phone,
      status: status ?? db.users[userIndex].status,
      passwordHash: password ?? db.users[userIndex].passwordHash,
    };

    const user = db.users[userIndex];

    // If member, update profile
    if (user.role === UserRole.MEMBER) {
      const profileIndex = db.memberProfiles.findIndex((p) => p.userId === userId);
      if (profileIndex !== -1) {
        db.memberProfiles[profileIndex] = {
          ...db.memberProfiles[profileIndex],
          membershipPlanId: membershipPlanId ?? db.memberProfiles[profileIndex].membershipPlanId,
          membershipStatus: membershipStatus ?? db.memberProfiles[profileIndex].membershipStatus,
          startDate: startDate ?? db.memberProfiles[profileIndex].startDate,
          endDate: endDate ?? db.memberProfiles[profileIndex].endDate,
          emergencyContactName: emergencyContactName ?? db.memberProfiles[profileIndex].emergencyContactName,
          emergencyContactPhone: emergencyContactPhone ?? db.memberProfiles[profileIndex].emergencyContactPhone,
          fitnessGoals: fitnessGoals ?? db.memberProfiles[profileIndex].fitnessGoals,
          assignedTrainerId: assignedTrainerId ?? db.memberProfiles[profileIndex].assignedTrainerId,
        };
      }
    }

    // Audit action
    let action = "UPDATE_USER";
    let details = `User profile mutated for ${user.fullName}.`;
    if (status && status !== previousStatus) {
      action = status === "Active" ? "ACTIVATE_USER" : "DEACTIVATE_USER";
      details = `User ${user.fullName} login access toggled from ${previousStatus} to ${status}.`;
    }

    const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const auditRecord: AuditLog = {
      id: `audit-${Date.now()}`,
      tenantId: user.tenantId,
      userId: body.requestingUserId || "user-sys-admin",
      userName: body.requestingUserName || "System Operator",
      role: body.requestingUserRole || UserRole.SYS_ADMIN,
      action,
      details,
      ipAddress: clientIp,
      createdAt: new Date().toISOString()
    };
    db.auditLogs.unshift(auditRecord);

    saveDb(db);

    return NextResponse.json({ 
      success: true, 
      user: db.users[userIndex],
      profile: user.role === UserRole.MEMBER ? db.memberProfiles.find((p) => p.userId === userId) : null
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: userId } = await params;
    const db = getDb();
    
    const user = db.users.find((u) => u.id === userId);
    if (!user) {
      return NextResponse.json({ error: "User profile not found." }, { status: 404 });
    }

    // Filter out users & specific member profiles
    db.users = db.users.filter((u) => u.id !== userId);
    db.memberProfiles = db.memberProfiles.filter((p) => p.userId !== userId);
    db.payments = db.payments.filter((p) => p.memberId !== userId);
    db.attendance = db.attendance.filter((a) => a.memberId !== userId);
    db.workoutPlans = db.workoutPlans.filter((w) => w.memberId !== userId && w.trainerId !== userId);
    db.fitnessNotes = db.fitnessNotes.filter((n) => n.memberId !== userId && n.trainerId !== userId);

    // Write audit 
    const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const auditRecord: AuditLog = {
      id: `audit-${Date.now()}`,
      tenantId: user.tenantId,
      userId: "user-sys-admin", // default
      userName: "Alexander Pierce",
      role: UserRole.SYS_ADMIN,
      action: "DELETE_USER",
      details: `Permanently removed user account and nested logs for ${user.fullName} (${user.role}).`,
      ipAddress: clientIp,
      createdAt: new Date().toISOString()
    };
    db.auditLogs.unshift(auditRecord);

    saveDb(db);

    return NextResponse.json({ success: true, deletedId: userId });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
