import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb } from "@/lib/db";
import { AuditLog, UserRole } from "@/lib/types";

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: tenantId } = await params;
    const body = await req.json();
    const { name, address, phone, email, status, subscriptionPlan } = body;

    const db = getDb();
    const tenantIndex = db.tenants.findIndex((t) => t.id === tenantId);

    if (tenantIndex === -1) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
    }

    const previousStatus = db.tenants[tenantIndex].status;

    // Build the updated object
    db.tenants[tenantIndex] = {
      ...db.tenants[tenantIndex],
      name: name ?? db.tenants[tenantIndex].name,
      address: address ?? db.tenants[tenantIndex].address,
      phone: phone ?? db.tenants[tenantIndex].phone,
      email: email ?? db.tenants[tenantIndex].email,
      status: status ?? db.tenants[tenantIndex].status,
      subscriptionPlan: subscriptionPlan ?? db.tenants[tenantIndex].subscriptionPlan,
    };

    // Audit logs
    let action = "UPDATE_TENANT";
    let details = `Tenant details modified for ${db.tenants[tenantIndex].name}.`;
    if (status && status !== previousStatus) {
      action = status === "Active" ? "ACTIVATE_TENANT" : "DEACTIVATE_TENANT";
      details = `Tenant ${db.tenants[tenantIndex].name} status changed from ${previousStatus} to ${status}.`;
    }

    const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const newAuditLog: AuditLog = {
      id: `audit-${Date.now()}`,
      tenantId: null,
      userId: "user-sys-admin",
      userName: "Alexander Pierce",
      role: UserRole.SYS_ADMIN,
      action,
      details,
      ipAddress: clientIp,
      createdAt: new Date().toISOString()
    };

    db.auditLogs.unshift(newAuditLog);
    saveDb(db);

    return NextResponse.json({ success: true, tenant: db.tenants[tenantIndex] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: tenantId } = await params;
    const db = getDb();
    const tenant = db.tenants.find((t) => t.id === tenantId);

    if (!tenant) {
      return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
    }

    // Filter out tenant, its members, its users, its payments, its attendance to preserve absolute multi-tenant tenant-level soft or hard deletions!
    db.tenants = db.tenants.filter((t) => t.id !== tenantId);
    db.users = db.users.filter((u) => u.tenantId !== tenantId);
    db.memberProfiles = db.memberProfiles.filter((m) => m.tenantId !== tenantId);
    db.membershipPlans = db.membershipPlans.filter((p) => p.tenantId !== tenantId);
    db.payments = db.payments.filter((p) => p.tenantId !== tenantId);
    db.attendance = db.attendance.filter((a) => a.tenantId !== tenantId);
    db.workoutPlans = db.workoutPlans.filter((w) => w.tenantId !== tenantId);
    db.fitnessNotes = db.fitnessNotes.filter((n) => n.tenantId !== tenantId);

    // Audit logs
    const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const auditRecord: AuditLog = {
      id: `audit-${Date.now()}`,
      tenantId: null,
      userId: "user-sys-admin",
      userName: "Alexander Pierce",
      role: UserRole.SYS_ADMIN,
      action: "DELETE_TENANT",
      details: `Permanently removed tenant '${tenant.name}' & purged all nested client data (Role users, memberships, payments) for total compliance.`,
      ipAddress: clientIp,
      createdAt: new Date().toISOString()
    };
    db.auditLogs.unshift(auditRecord);

    saveDb(db);

    return NextResponse.json({ success: true, deletedId: tenantId });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
