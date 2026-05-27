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
    const { name, durationMonths, price, features, status, requestingUserId, requestingUserName, requestingUserRole } = body;

    const db = getDb();
    const planIndex = db.membershipPlans.findIndex((p) => p.id === planId);

    if (planIndex === -1) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    const plan = db.membershipPlans[planIndex];

    db.membershipPlans[planIndex] = {
      ...plan,
      name: name ?? plan.name,
      durationMonths: durationMonths ? Number(durationMonths) : plan.durationMonths,
      price: price !== undefined ? Number(price) : plan.price,
      features: features ?? plan.features,
      status: status ?? plan.status,
    };

    // Audit logs
    const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const auditRecord: AuditLog = {
      id: `audit-${Date.now()}`,
      tenantId: plan.tenantId,
      userId: requestingUserId || "user-capo-admin",
      userName: requestingUserName || "Client Operator",
      role: requestingUserRole || UserRole.CLIENT_ADMIN,
      action: "UPDATE_PLAN",
      details: `Modified plan variables for '${db.membershipPlans[planIndex].name}'. Status is now '${db.membershipPlans[planIndex].status}'.`,
      ipAddress: clientIp,
      createdAt: new Date().toISOString()
    };
    db.auditLogs.unshift(auditRecord);

    saveDb(db);
    return NextResponse.json({ success: true, plan: db.membershipPlans[planIndex] });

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
    const plan = db.membershipPlans.find((p) => p.id === planId);

    if (!plan) {
      return NextResponse.json({ error: "Plan not found" }, { status: 404 });
    }

    db.membershipPlans = db.membershipPlans.filter((p) => p.id !== planId);

    // Audit log
    const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const auditRecord: AuditLog = {
      id: `audit-${Date.now()}`,
      tenantId: plan.tenantId,
      userId: "user-capo-admin",
      userName: "Marcus Aurelius",
      role: UserRole.CLIENT_ADMIN,
      action: "DELETE_PLAN",
      details: `Deleted plan '${plan.name}' permanently from tenant subscription options.`,
      ipAddress: clientIp,
      createdAt: new Date().toISOString()
    };
    db.auditLogs.unshift(auditRecord);

    saveDb(db);
    return NextResponse.json({ success: true, deletedId: planId });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
