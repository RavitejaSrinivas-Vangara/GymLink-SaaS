import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb } from "@/lib/db";
import { MembershipPlan, AuditLog, UserRole } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tenantId = searchParams.get("tenantId");

    const db = getDb();
    let plans = db.membershipPlans;

    if (tenantId && tenantId !== "null") {
      plans = plans.filter((p) => p.tenantId === tenantId);
    }

    return NextResponse.json(plans);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, name, durationMonths, price, features, status, requestingUserId, requestingUserName, requestingUserRole } = body;

    if (!tenantId || !name || !durationMonths || price === undefined) {
      return NextResponse.json(
        { error: "Tenant ID, plan name, plan duration and price are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const newPlanId = `plan-${tenantId}-${Date.now()}`;
    const newPlan: MembershipPlan = {
      id: newPlanId,
      tenantId,
      name,
      durationMonths: Number(durationMonths),
      price: Number(price),
      features: features || [],
      status: status || "Active",
      createdAt: new Date().toISOString()
    };

    db.membershipPlans.push(newPlan);

    // Audit log
    const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const auditRecord: AuditLog = {
      id: `audit-${Date.now()}`,
      tenantId,
      userId: requestingUserId || "user-capo-admin",
      userName: requestingUserName || "Client Operator",
      role: requestingUserRole || UserRole.CLIENT_ADMIN,
      action: "CREATE_PLAN",
      details: `Created membership plan '${name}' for ${price} USD valid for ${durationMonths} months.`,
      ipAddress: clientIp,
      createdAt: new Date().toISOString()
    };
    db.auditLogs.unshift(auditRecord);

    saveDb(db);
    return NextResponse.json({ success: true, plan: newPlan });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
