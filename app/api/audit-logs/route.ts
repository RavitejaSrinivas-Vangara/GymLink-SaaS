import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const tenantId = searchParams.get("tenantId");

    const db = getDb();
    let logs = db.auditLogs;

    // Filter based on multi-tenant hierarchy
    if (tenantId && tenantId !== "null") {
      logs = logs.filter((l) => l.tenantId === tenantId);
    }

    return NextResponse.json(logs);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
