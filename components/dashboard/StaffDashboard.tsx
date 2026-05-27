"use client";

import React, { useState, useEffect } from "react";
import { Users, Fingerprint, Calendar, Search, CheckCircle, AlertCircle, RefreshCw } from "lucide-react";
import { User, Tenant, Attendance, UserRole } from "@/lib/types";

interface StaffDashboardProps {
  tenant: Tenant;
  user: User;
  onAddNotification: (title: string, msg: string, type: string) => void;
}

export default function StaffDashboard({ tenant, user, onAddNotification }: StaffDashboardProps) {
  const [activeTab, setActiveTab] = useState("concierge");
  const [members, setMembers] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Concierge triggers
  const [memberSearch, setMemberSearch] = useState("");

  const fetchStaffStats = React.useCallback(async () => {
    try {
      setLoading(true);
      const [usersRes, attRes] = await Promise.all([
        fetch(`/api/users?tenantId=${tenant.id}`),
        fetch(`/api/attendance?tenantId=${tenant.id}`)
      ]);

      const users: any[] = await usersRes.json();
      const att = await attRes.json();

      setMembers(users.filter((u) => u.role === UserRole.MEMBER));
      setAttendance(att);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [tenant.id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchStaffStats();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchStaffStats]);

  // Check In member
  const handleCheckinTrigger = async (mId: string, fullName: string) => {
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId: tenant.id,
          memberId: mId,
          deviceType: "RFID Scanner",
          requestingUserId: user.id,
          requestingUserName: user.fullName
        })
      });
      const data = await res.json();
      if (data.success) {
        onAddNotification(
          "concierge log", 
          `${fullName} checked ${data.message.toLowerCase() === "successfully checked in" ? "IN" : "OUT"} via rfid desk link.`,
          "Attendance"
        );
        fetchStaffStats();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const activeFloorCount = attendance.filter((a) => !a.checkOutTime).length;

  const filteredMembers = members.filter((m) => {
    return m.fullName.toLowerCase().includes(memberSearch.toLowerCase()) || 
           m.username.toLowerCase().includes(memberSearch.toLowerCase()) ||
           m.email.toLowerCase().includes(memberSearch.toLowerCase());
  });

  return (
    <div className="space-y-6 text-left">
      
      {/* Front console greeting */}
      <section className="p-5 border rounded-2xl border-slate-202 bg-white shadow-sm dark:border-slate-805 dark:bg-slate-900 transition-colors flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="h-11 w-11 rounded-xl bg-indigo-650 bg-indigo-600 text-white flex items-center justify-center animate-bounce shadow">
            <Fingerprint className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-850 dark:text-white uppercase tracking-tight">Front Desk Concierge Console</h2>
            <p className="text-xs text-slate-500 font-sans mt-0.5">Terminal location: Main lobby gate. Log check-ins manually, audit active cards.</p>
          </div>
        </div>
        <button
          onClick={fetchStaffStats}
          className="flex items-center gap-1.5 text-xs font-mono font-bold text-slate-600 border border-slate-205 dark:border-slate-805 rounded-lg px-3 py-2 bg-slate-50 hover:bg-slate-100"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Lobby Sync</span>
        </button>
      </section>

      {/* Stats row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        <div className="p-4 border rounded-xl border-slate-200 bg-white dark:border-slate-850 dark:bg-slate-900">
          <div className="text-xs font-semibold text-slate-400 uppercase font-mono tracking-wider">Active inside gym floor</div>
          <div className="text-2xl font-bold font-sans text-indigo-600 dark:text-indigo-400 mt-1">{activeFloorCount} Members</div>
        </div>

        <div className="p-4 border rounded-xl border-slate-200 bg-white dark:border-slate-850 dark:bg-slate-900">
          <div className="text-xs font-semibold text-slate-400 uppercase font-mono tracking-wider">Total members in directory</div>
          <div className="text-2xl font-bold font-sans text-slate-800 dark:text-white mt-1">{members.length} Registered</div>
        </div>

        <div className="p-4 border rounded-xl border-slate-200 bg-white dark:border-slate-850 dark:bg-slate-900">
          <div className="text-xs font-semibold text-slate-400 uppercase font-mono tracking-wider">Lobby Visits Today</div>
          <div className="text-2xl font-bold font-sans text-slate-800 dark:text-white mt-1">{attendance.length} Transactions</div>
        </div>

      </section>

      {/* Screen toggle */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-4 text-xs font-bold uppercase tracking-wider font-mono">
        <button
          onClick={() => setActiveTab("concierge")}
          className={`px-3 py-2 border-b-2 transition-all ${
            activeTab === "concierge" ? "border-indigo-650 text-indigo-650 dark:text-indigo-400" : "border-transparent text-slate-450"
          }`}
        >
          RFID Scan Concierge
        </button>
        <button
          onClick={() => setActiveTab("visits")}
          className={`px-3 py-2 border-b-2 transition-all ${
            activeTab === "visits" ? "border-indigo-655 text-indigo-650 dark:text-indigo-400" : "border-transparent text-slate-450"
          }`}
        >
          Live Lobby Visits
        </button>
      </div>

      <div className="mt-2">
        
        {/* TAB 1: RFID SWIPER SCREEN */}
        {activeTab === "concierge" && (
          <div className="p-6 border rounded-2xl border-slate-205 bg-white space-y-4 dark:border-slate-850 dark:bg-slate-900">
            <div>
              <h3 className="text-sm font-bold text-slate-800 dark:text-white">Active Card Swiper lookup</h3>
              <p className="text-xs text-slate-450 font-sans mt-0.5">Use the concierge console to search credentials and manually log an entrance turn.</p>
            </div>

            <div className="relative">
              <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Lookup members by entering name, username, or pass key..."
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                className="w-full rounded-lg border border-slate-202 py-2 pl-9 pr-4 text-xs dark:bg-slate-950 font-medium focus:outline-none"
              />
            </div>

            <div className="overflow-x-auto border rounded-xl dark:border-slate-805">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Member Subject</th>
                    <th className="px-4 py-3">Account Status</th>
                    <th className="px-5 py-3">Rfid details / Username</th>
                    <th className="px-4 py-3 text-right">Gate Swipe</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
                  {loading ? (
                    <tr><td colSpan={4} className="py-6 text-center text-slate-400">Syncing database entries...</td></tr>
                  ) : filteredMembers.length === 0 ? (
                    <tr><td colSpan={4} className="py-6 text-center text-slate-400 font-mono">No gym members match search lookup.</td></tr>
                  ) : (
                    filteredMembers.map((member) => {
                      const isCheckedIn = attendance.some((a) => a.memberId === member.id && !a.checkOutTime);
                      return (
                        <tr key={member.id} className="hover:bg-slate-50/10">
                          <td className="px-4 py-3 font-bold text-slate-900 dark:text-white">{member.fullName}</td>
                          <td className="px-4 py-3">
                            <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[9.5px] font-bold text-emerald-700 font-mono uppercase dark:bg-emerald-950/20">
                              {member.status}
                            </span>
                          </td>
                          <td className="px-5 py-3 font-mono text-xs text-slate-455">{member.username}</td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => handleCheckinTrigger(member.id, member.fullName)}
                              className={`rounded px-2.5 py-1.5 font-bold font-mono text-[10px] leading-tight ${
                                isCheckedIn 
                                  ? "bg-rose-500 text-white hover:bg-rose-600 shadow" 
                                  : "bg-indigo-600 text-white hover:bg-indigo-500 shadow"
                              }`}
                            >
                              {isCheckedIn ? "RFID SCAN CHECKOUT" : "RFID SCAN CHECKIN"}
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: LIVE ENTRY TELEMETRY */}
        {activeTab === "visits" && (
          <div className="p-6 border rounded-2xl border-slate-205 bg-white space-y-4 dark:border-slate-850 dark:bg-slate-900">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Active Lobby Gate Transactions</h3>
            
            <div className="overflow-x-auto border rounded-xl dark:border-slate-805">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] font-bold text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Visit Key ID</th>
                    <th className="px-4 py-3">Member Trainee</th>
                    <th className="px-4 py-3 font-mono">Check In time (UTC)</th>
                    <th className="px-4 py-3 font-mono">Check Out time (UTC)</th>
                    <th className="px-4 py-3 text-right">Source Vehicle</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-850 font-mono text-[11px]">
                  {attendance.length === 0 ? (
                    <tr><td colSpan={5} className="py-6 text-center text-slate-400">Lobby gate has been silent today.</td></tr>
                  ) : (
                    attendance.map((log: any) => (
                      <tr key={log.id} className="hover:bg-slate-50/10">
                        <td className="px-4 py-3 text-slate-400">#{log.id}</td>
                        <td className="px-4 py-3 font-sans font-bold text-slate-850 dark:text-white">{log.memberName}</td>
                        <td className="px-4 py-3">{new Date(log.checkInTime).toLocaleString()}</td>
                        <td className="px-4 py-3">
                          {log.checkOutTime ? (
                            new Date(log.checkOutTime).toLocaleString()
                          ) : (
                            <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-[9.5px] font-bold uppercase animate-pulse dark:bg-emerald-950/20">Inside</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right font-sans text-slate-500 text-xs">{log.deviceType}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
