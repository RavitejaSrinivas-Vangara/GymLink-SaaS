import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb } from "@/lib/db";
import { WorkoutPlan, AuditLog, UserRole } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tenantId = searchParams.get("tenantId");
    const memberId = searchParams.get("memberId");
    const trainerId = searchParams.get("trainerId");

    const db = getDb();
    let plans = db.workoutPlans;

    if (tenantId && tenantId !== "null") {
      plans = plans.filter((p) => p.tenantId === tenantId);
    }
    if (memberId) {
      plans = plans.filter((p) => p.memberId === memberId);
    }
    if (trainerId) {
      plans = plans.filter((p) => p.trainerId === trainerId);
    }

    // Populate trainer and member display names
    const populated = plans.map((plan) => {
      const member = db.users.find((u) => u.id === plan.memberId);
      const trainer = db.users.find((u) => u.id === plan.trainerId);
      return {
        ...plan,
        memberName: member ? member.fullName : "Unknown Member",
        trainerName: trainer ? trainer.fullName : "Unknown Coach"
      };
    });

    return NextResponse.json(populated);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, memberId, trainerId, title, description, exercises, dietNotes } = body;

    if (!tenantId || !memberId || !trainerId || !title) {
      return NextResponse.json(
        { error: "Tenant ID, Member ID, Trainer ID, and workout Title are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const newPlanId = `workout-${Date.now()}`;
    const newPlan: WorkoutPlan = {
      id: newPlanId,
      tenantId,
      memberId,
      trainerId,
      title,
      description,
      exercises: exercises || [],
      dietNotes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // If an existing workout plan with same title or for same member exists, let's keep it or replace it.
    // Adding to list is clean.
    db.workoutPlans.push(newPlan);

    // Send notification to member
    db.notifications.push({
      id: `notif-${Date.now()}`,
      tenantId,
      userId: memberId,
      title: "New Workout Prescribed",
      message: `Your coach has assigned a new training schedule: ${title}.`,
      isRead: false,
      type: "Workout",
      createdAt: new Date().toISOString()
    });

    // Logging action
    const trainerObj = db.users.find((u) => u.id === trainerId);
    const memberObj = db.users.find((u) => u.id === memberId);
    const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const auditRecord: AuditLog = {
      id: `audit-${Date.now()}`,
      tenantId,
      userId: trainerId,
      userName: trainerObj?.fullName || "Coach",
      role: UserRole.TRAINER,
      action: "PRESCRIBE_WORKOUT",
      details: `Trainer assigned workout plan '${title}' to member '${memberObj?.fullName || memberId}'`,
      ipAddress: clientIp,
      createdAt: new Date().toISOString()
    };
    db.auditLogs.unshift(auditRecord);

    saveDb(db);
    return NextResponse.json({ success: true, workoutPlan: newPlan });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
