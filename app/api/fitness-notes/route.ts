import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb } from "@/lib/db";
import { FitnessNote, AuditLog, UserRole } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tenantId = searchParams.get("tenantId");
    const memberId = searchParams.get("memberId");

    const db = getDb();
    let notes = db.fitnessNotes;

    if (tenantId && tenantId !== "null") {
      notes = notes.filter((n) => n.tenantId === tenantId);
    }
    if (memberId) {
      notes = notes.filter((n) => n.memberId === memberId);
    }

    // Populate trainer names
    const populated = notes.map((n) => {
      const trainer = db.users.find((u) => u.id === n.trainerId);
      const member = db.users.find((u) => u.id === n.memberId);
      return {
        ...n,
        trainerName: trainer ? trainer.fullName : "Unknown Coach",
        memberName: member ? member.fullName : "Unknown Member"
      };
    });

    // Newest first
    populated.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return NextResponse.json(populated);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, memberId, trainerId, note } = body;

    if (!tenantId || !memberId || !trainerId || !note) {
      return NextResponse.json(
        { error: "Tenant ID, Member ID, Trainer ID, and note content are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const newNote: FitnessNote = {
      id: `note-${Date.now()}`,
      tenantId,
      memberId,
      trainerId,
      note,
      createdAt: new Date().toISOString()
    };

    db.fitnessNotes.push(newNote);

    // Audit action
    const trainer = db.users.find((u) => u.id === trainerId);
    const member = db.users.find((u) => u.id === memberId);
    const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
    db.auditLogs.unshift({
      id: `audit-${Date.now()}`,
      tenantId,
      userId: trainerId,
      userName: trainer?.fullName || "Coach",
      role: UserRole.TRAINER,
      action: "ADD_FITNESS_NOTE",
      details: `Added trainer fitness remark for member '${member?.fullName || memberId}'.`,
      ipAddress: clientIp,
      createdAt: new Date().toISOString()
    });

    saveDb(db);
    return NextResponse.json({ success: true, note: newNote });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
