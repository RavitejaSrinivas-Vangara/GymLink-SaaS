import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb } from "@/lib/db";
import { AuditLog, UserRole } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    return NextResponse.json(db.settings);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { systemName, supportEmail, allowSelfRegistration, enableMaintenanceMode } = body;

    const db = getDb();
    db.settings = {
      systemName: systemName ?? db.settings.systemName,
      supportEmail: supportEmail ?? db.settings.supportEmail,
      allowSelfRegistration: allowSelfRegistration ?? db.settings.allowSelfRegistration,
      enableMaintenanceMode: enableMaintenanceMode ?? db.settings.enableMaintenanceMode,
    };

    // Logging action
    const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const auditRecord: AuditLog = {
      id: `audit-${Date.now()}`,
      tenantId: null,
      userId: "user-sys-admin",
      userName: "Alexander Pierce",
      role: UserRole.SYS_ADMIN,
      action: "UPDATE_GLOBAL_SETTINGS",
      details: "Altered system global parameters, toggling registrations or maintenance flags.",
      ipAddress: clientIp,
      createdAt: new Date().toISOString()
    };
    db.auditLogs.unshift(auditRecord);

    saveDb(db);
    return NextResponse.json({ success: true, settings: db.settings });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
