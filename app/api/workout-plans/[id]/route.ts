import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb } from "@/lib/db";
import { AuditLog, UserRole } from "@/lib/types";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: planId } = await params;
    const body = await req.json();
    const { title, description, exercises, dietNotes, trainerId } = body;

    const db = getDb();
    const index = db.workoutPlans.findIndex((p) => p.id === planId);

    if (index === -1) {
      return NextResponse.json({ error: "Workout plan not found" }, { status: 404 });
    }

    const plan = db.workoutPlans[index];

    db.workoutPlans[index] = {
      ...plan,
      title: title ?? plan.title,
      description: description ?? plan.description,
      exercises: exercises ?? plan.exercises,
      dietNotes: dietNotes ?? plan.dietNotes,
      updatedAt: new Date().toISOString()
    };

    // Audit log
    const trainerObj = db.users.find((u) => u.id === (trainerId || plan.trainerId));
    const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
    db.auditLogs.unshift({
      id: `audit-${Date.now()}`,
      tenantId: plan.tenantId,
      userId: trainerId || plan.trainerId,
      userName: trainerObj?.fullName || "Trainer",
      role: UserRole.TRAINER,
      action: "UPDATE_WORKOUT",
      details: `Trainer modified exercises or description for plan '${db.workoutPlans[index].title}'.`,
      ipAddress: clientIp,
      createdAt: new Date().toISOString()
    });

    saveDb(db);
    return NextResponse.json({ success: true, workoutPlan: db.workoutPlans[index] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: planId } = await params;
    const db = getDb();
    const plan = db.workoutPlans.find((p) => p.id === planId);

    if (!plan) {
      return NextResponse.json({ error: "Workout plan not found" }, { status: 404 });
    }

    db.workoutPlans = db.workoutPlans.filter((p) => p.id !== planId);

    saveDb(db);
    return NextResponse.json({ success: true, deletedId: planId });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
