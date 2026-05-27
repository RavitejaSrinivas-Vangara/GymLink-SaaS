import { NextRequest, NextResponse } from "next/server";
import { getDb, saveDb } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    const db = getDb();
    const notifications = db.notifications.filter((n) => n.userId === userId);

    return NextResponse.json(notifications);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { notificationId, markAllRead, userId } = body;

    const db = getDb();

    if (markAllRead && userId) {
      db.notifications.forEach((n) => {
        if (n.userId === userId) {
          n.isRead = true;
        }
      });
    } else if (notificationId) {
      const idx = db.notifications.findIndex((n) => n.id === notificationId);
      if (idx !== -1) {
        db.notifications[idx].isRead = true;
      }
    }

    saveDb(db);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
