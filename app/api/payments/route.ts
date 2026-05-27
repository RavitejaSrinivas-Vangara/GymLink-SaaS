import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb } from "@/lib/db";
import { Payment, AuditLog, UserRole } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tenantId = searchParams.get("tenantId");
    const memberId = searchParams.get("memberId");

    const db = getDb();
    let payments = db.payments;

    if (tenantId && tenantId !== "null") {
      payments = payments.filter((p) => p.tenantId === tenantId);
    }
    if (memberId) {
      payments = payments.filter((p) => p.memberId === memberId);
    }

    // Embed member display details for listing clarity
    const populatedPayments = payments.map((pay) => {
      const user = db.users.find((u) => u.id === pay.memberId);
      return {
        ...pay,
        memberName: user ? user.fullName : "Unknown Member",
        memberEmail: user ? user.email : "",
      };
    });

    return NextResponse.json(populatedPayments);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, memberId, amount, paymentMethod, status, billingCycle, requestingUserId, requestingUserName, requestingUserRole } = body;

    if (!tenantId || !memberId || amount === undefined || !billingCycle) {
      return NextResponse.json(
        { error: "Tenant ID, Member ID, amount, and billingCycle are required." },
        { status: 400 }
      );
    }

    const db = getDb();
    const newPaymentId = `pay-${Date.now()}`;
    const newPayment: Payment = {
      id: newPaymentId,
      tenantId,
      memberId,
      amount: Number(amount),
      paymentMethod: paymentMethod || "Credit Card",
      status: status || "Success",
      billingCycle,
      createdAt: new Date().toISOString()
    };

    db.payments.push(newPayment);

    // If payment is Successful, let's verify if the user's status is active
    if (newPayment.status === "Success") {
      const profileIdx = db.memberProfiles.findIndex((p) => p.userId === memberId);
      if (profileIdx !== -1) {
        db.memberProfiles[profileIdx].membershipStatus = "Active";
      }
    }

    // Capture in Audit Logs
    const memberObj = db.users.find((u) => u.id === memberId);
    const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const auditRecord: AuditLog = {
      id: `audit-${Date.now()}`,
      tenantId,
      userId: requestingUserId || "user-capo-admin",
      userName: requestingUserName || "Client Operator",
      role: requestingUserRole || UserRole.CLIENT_ADMIN,
      action: "RECORD_PAYMENT",
      details: `Recorded billing cycle payment of ${amount} USD for user '${memberObj ? memberObj.fullName : memberId}' as '${status}'.`,
      ipAddress: clientIp,
      createdAt: new Date().toISOString()
    };
    db.auditLogs.unshift(auditRecord);

    saveDb(db);
    return NextResponse.json({ success: true, payment: newPayment });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
