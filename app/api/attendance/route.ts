import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb } from "@/lib/db";
import { Attendance, AuditLog, UserRole } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tenantId = searchParams.get("tenantId");
    const memberId = searchParams.get("memberId");

    const db = getDb();
    let logs = db.attendance;

    if (tenantId && tenantId !== "null") {
      logs = logs.filter((l) => l.tenantId === tenantId);
    }
    if (memberId) {
      logs = logs.filter((l) => l.memberId === memberId);
    }

    // Populate user names for display
    const logsPopulated = logs.map((log) => {
      const user = db.users.find((u) => u.id === log.memberId);
      return {
        ...log,
        memberName: user ? user.fullName : "Unknown Member",
        memberEmail: user ? user.email : "",
        memberAvatar: user ? user.avatarUrl : ""
      };
    });

    // Sort newest first
    logsPopulated.sort((a, b) => new Date(b.checkInTime).getTime() - new Date(a.checkInTime).getTime());

    return NextResponse.json(logsPopulated);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { tenantId, memberId, deviceType, requestingUserId, requestingUserName } = body;

    if (!tenantId || !memberId) {
      return NextResponse.json(
        { error: "Tenant ID and Member ID are required to log physical gym attendance." },
        { status: 400 }
      );
    }

    const db = getDb();

    // Check if member already checked-in today and hasn't checked out yet
    const todayStr = new Date().toISOString().split("T")[0];
    const existingCheckIn = db.attendance.find((a) => {
      return (
        a.memberId === memberId &&
        a.tenantId === tenantId &&
        a.checkInTime.startsWith(todayStr) &&
        !a.checkOutTime
      );
    });

    if (existingCheckIn) {
      // Treat this request as an automatic CHECK-OUT!
      existingCheckIn.checkOutTime = new Date().toISOString();
      const user = db.users.find((u) => u.id === memberId);

      // Log in Audits
      const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
      db.auditLogs.unshift({
        id: `audit-${Date.now()}`,
        tenantId,
        userId: memberId,
        userName: user?.fullName || "Member",
        role: UserRole.MEMBER,
        action: "MEMBER_CHECKOUT",
        details: `Member checked out from gym. Check-out device: ${deviceType || "RFID"}`,
        ipAddress: clientIp,
        createdAt: new Date().toISOString()
      });

      saveDb(db);
      return NextResponse.json({ 
        success: true, 
        message: "Successfully checked out", 
        attendance: existingCheckIn 
      });
    }

    // Standard Check-in
    const user = db.users.find((u) => u.id === memberId);
    if (!user) {
      return NextResponse.json({ error: "Member profile not found." }, { status: 404 });
    }

    const newAttendance: Attendance = {
      id: `att-${Date.now()}`,
      tenantId,
      memberId,
      checkInTime: new Date().toISOString(),
      deviceType: deviceType || "Front Desk Console"
    };

    db.attendance.push(newAttendance);

    // Audit logs
    const clientIp = req.headers.get("x-forwarded-for") || "127.0.0.1";
    const auditRecord: AuditLog = {
      id: `audit-${Date.now()}`,
      tenantId,
      userId: requestingUserId || memberId,
      userName: requestingUserName || user.fullName,
      role: user.role,
      action: "MEMBER_CHECKIN",
      details: `Checked-in member '${user.fullName}'. Auth entry vehicle: ${deviceType || "Front Desk Console"}.`,
      ipAddress: clientIp,
      createdAt: new Date().toISOString()
    };
    db.auditLogs.unshift(auditRecord);

    saveDb(db);
    return NextResponse.json({ 
      success: true, 
      message: "Successfully checked in", 
      attendance: newAttendance 
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
