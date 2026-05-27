"use client";

import React, { useState, useEffect } from "react";
import { CreditCard, Calendar, Dumbbell, Fingerprint, RefreshCw, Key, ShieldAlert } from "lucide-react";
import { User, Tenant } from "@/lib/types";

interface MemberDashboardProps {
  tenant: Tenant;
  user: User;
}

export default function MemberDashboard({ tenant, user }: MemberDashboardProps) {
  const [activeTab, setActiveTab] = useState("pass");
  const [loading, setLoading] = useState(true);

  // Entities
  const [workouts, setWorkouts] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);

  const fetchMemberData = React.useCallback(async () => {
    try {
      setLoading(true);
      const [userRes, workoutsRes, paymentsRes, attRes] = await Promise.all([
        fetch(`/api/users/${user.id}`),
        fetch(`/api/workout-plans?tenantId=${tenant.id}&memberId=${user.id}`),
        fetch(`/api/payments?tenantId=${tenant.id}&memberId=${user.id}`),
        fetch(`/api/attendance?tenantId=${tenant.id}&memberId=${user.id}`)
      ]);

      const uData = await userRes.json();
      const wData = await workoutsRes.json();
      const pData = await paymentsRes.json();
      const aData = await attRes.json();

      setProfile(uData.profile);
      setWorkouts(wData);
      setPayments(pData);
      setAttendance(aData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [tenant.id, user.id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMemberData();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchMemberData]);

  const isCurrentlyIn = attendance.some((a) => !a.checkOutTime);

  return (
    <div className="space-y-6">
      
      {/* Tab Navigation header */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-4 text-xs font-bold font-sans">
        {[
          { id: "pass", label: "Digital Club Pass", icon: Fingerprint },
          { id: "workouts", label: "My Prescribed Workouts", icon: Dumbbell },
          { id: "entries", label: "Gym Visits Log", icon: Calendar },
          { id: "billing", label: "Billing Receipts", icon: CreditCard },
        ].map((sub) => {
          const Icon = sub.icon;
          const isActive = activeTab === sub.id;
          return (
            <button
              key={sub.id}
              onClick={() => setActiveTab(sub.id)}
              className={`flex items-center gap-2 px-3 py-2 border-b-2 transition-all ${
                isActive 
                  ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400" 
                  : "border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-slate-300"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{sub.label}</span>
            </button>
          );
        })}
      </div>

      {/* INNER VIEW CONTENT */}
      <div className="mt-2 text-left">
        
        {/* SUBTAB 1 : PASSPORT */}
        {activeTab === "pass" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Digital pass layout */}
            <div className="md:col-span-1 rounded-2xl border-2 border-indigo-650 bg-gradient-to-br from-indigo-900 to-slate-950 p-6 shadow-xl text-white text-center flex flex-col items-center justify-between min-h-[360px] relative overflow-hidden">
              <div className="absolute top-[-40px] right-[-40px] w-32 h-32 rounded-full bg-indigo-500/10 blur-xl"></div>
              
              <div className="w-full text-left">
                <span className="text-[10px] font-mono tracking-widest text-indigo-305 font-bold uppercase">
                  GymLink Digital RFID Pass
                </span>
                <h3 className="text-base font-extrabold uppercase mt-1 leading-tight tracking-tight">
                  {tenant.name}
                </h3>
              </div>

              {/* simulated QR barcode holder */}
              <div className="bg-white p-3.5 rounded-xl mt-4 shadow-md flex flex-col items-center justify-center">
                <div className="h-28 w-28 bg-slate-100 flex items-center justify-center relative border border-slate-205">
                  {/* barcode lines */}
                  <div className="grid grid-cols-12 gap-1 h-20 w-24">
                    <span className="bg-slate-900 h-full col-span-1"></span>
                    <span className="bg-slate-900 h-full col-span-1"></span>
                    <span className="bg-transparent h-full col-span-1"></span>
                    <span className="bg-slate-900 h-full col-span-2"></span>
                    <span className="bg-slate-900 h-full col-span-1"></span>
                    <span className="bg-transparent h-full col-span-1"></span>
                    <span className="bg-slate-900 h-full col-span-1"></span>
                    <span className="bg-slate-900 h-full col-span-2"></span>
                    <span className="bg-slate-900 h-full col-span-1"></span>
                    <span className="bg-slate-900 h-full col-span-1"></span>
                  </div>
                  {/* secure digital layer over */}
                  <div className="absolute inset-0 bg-transparent flex items-center justify-center">
                    <div className="bg-indigo-600 text-white rounded-lg px-2 py-1 font-mono text-[9px] font-bold shadow animate-pulse">
                      SECURE RFID LINK
                    </div>
                  </div>
                </div>
                <div className="text-[9px] font-mono font-medium text-slate-500 uppercase tracking-widest mt-2">{user.username}</div>
              </div>

              <div className="w-full mt-4 flex items-center justify-between border-t border-indigo-800/60 pt-4 text-xs font-mono">
                <div className="text-left">
                  <div className="text-[10px] text-slate-400">STATUS</div>
                  <div className="font-extrabold text-emerald-450 uppercase flex items-center gap-1 mt-0.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping"></span>
                    {profile?.membershipStatus || "Active"}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] text-slate-400">EXPIRES</div>
                  <div className="font-extrabold text-slate-200 mt-0.5">{profile?.endDate || "2026-06-27"}</div>
                </div>
              </div>

            </div>

            {/* Profile status details */}
            <div className="md:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 space-y-4">
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Active Contract & Profile</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 dark:border-slate-850 dark:bg-slate-950/20 text-xs">
                  <div className="text-slate-400 font-mono uppercase text-[9.5px]">FullName / Member Subject</div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white mt-1">{user.fullName}</div>
                  <div className="text-slate-500 text-[11px] font-mono mt-0.5">{user.email}</div>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-103 bg-slate-50/50 dark:border-slate-850 dark:bg-slate-950/20 text-xs">
                  <div className="text-slate-400 font-mono uppercase text-[9.5px]">Contract Period</div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white mt-1">Monthly Active Pass</div>
                  <div className="text-indigo-600 dark:text-indigo-400 text-[11px] font-mono mt-0.5">
                    {profile?.startDate || "2026-05-27"} to {profile?.endDate || "2026-06-27"}
                  </div>
                </div>
              </div>

              {/* Status Alert logs */}
              <div className="p-4 rounded-xl border border-indigo-150 bg-indigo-50/20 dark:border-indigo-905 dark:bg-indigo-950/10 text-xs text-slate-700 dark:text-slate-350">
                <div className="flex items-center gap-2 font-bold text-indigo-700 dark:text-indigo-400 mb-1.5 font-mono">
                  <Key className="h-4 w-4" />
                  <span>Physical check-in simulation guidelines</span>
                </div>
                <p className="leading-relaxed text-[11px]">
                  Use the digital ID barcode scanner to tap in and out at physical club turns. You can test your RFID access cards by clicking the check-in triggers inside either the <strong>Front Desk Console</strong> (Staff role) or <strong>Check-In Console</strong> (Client Admin role).
                </p>
                <div className="mt-3 flex items-center gap-1.5 text-xs">
                  <span>Current Physical State: </span>
                  {isCurrentlyIn ? (
                    <span className="bg-emerald-50 text-emerald-705 border border-emerald-200 px-2.5 py-0.5 rounded font-mono font-bold uppercase text-[9.5px]">Inside Gym Floor</span>
                  ) : (
                    <span className="bg-slate-100 text-slate-600 border border-slate-200 px-2.5 py-0.5 rounded font-mono font-bold uppercase text-[9.5px]">Outside Club Floor</span>
                  )}
                </div>
              </div>
            </div>

          </div>
        )}

        {/* SUBTAB 2 : WORKOUT CARDS */}
        {activeTab === "workouts" && (
          <div className="rounded-2xl border border-slate-250 bg-white p-6 shadow-sm dark:border-slate-808 dark:bg-slate-900">
            <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">My Prescribed Exercise worksheets</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {workouts.length === 0 ? (
                <div className="py-8 text-center text-slate-400 font-mono col-span-full border border-dashed rounded-xl">
                  📄 No active programs prescribed by your coach yet. Contact your gym trainer to set up your weightlifting card.
                </div>
              ) : (
                workouts.map((wp) => (
                  <div key={wp.id} className="p-4 rounded-xl border border-slate-202 bg-slate-50/50 dark:border-slate-805 dark:bg-slate-950/20">
                    <span className="text-[9.5px] font-bold font-mono text-indigo-605 bg-indigo-50 dark:bg-indigo-950 px-1.5 py-0.2 rounded uppercase">
                      Coach Card: {wp.trainerName}
                    </span>
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mt-1">{wp.title}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{wp.description}</p>
                    
                    <div className="mt-4 space-y-2 border-t border-slate-202 pt-3 dark:border-slate-800">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Target Sets & Exercises</div>
                      {wp.exercises.map((ex: any, i: number) => (
                        <div key={i} className="flex justify-between items-center text-xs font-mono p-1 bg-white border dark:bg-slate-950 dark:border-slate-900 rounded font-medium">
                          <span className="text-slate-800 dark:text-slate-350">{ex.name}</span>
                          <span className="text-indigo-600 font-bold dark:text-indigo-400">{ex.sets}s × {ex.reps} reps {ex.weightKg ? `(${ex.weightKg}kg)` : ""}</span>
                        </div>
                      ))}
                    </div>

                    {wp.dietNotes && (
                      <div className="mt-3.5 p-2 bg-indigo-50/30 rounded border text-[11px] text-slate-600 dark:text-slate-400 font-mono leading-relaxed">
                        🍎 <strong>Diet instructions:</strong> {wp.dietNotes}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* SUBTAB 3 : ENTRY HISTORY */}
        {activeTab === "entries" && (
          <div className="rounded-2xl border border-slate-250 bg-white p-6 shadow-sm dark:border-slate-808 dark:bg-slate-900 space-y-4">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Club visits log</h3>
            
            <div className="overflow-x-auto border border-slate-150 rounded-xl dark:border-slate-850">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] font-bold text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Scan ID</th>
                    <th className="px-4 py-3">Tap In time (UTC)</th>
                    <th className="px-4 py-3">Tap Out time (UTC)</th>
                    <th className="px-4 py-3">Entry Mechanism</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-850 font-medium text-[11.5px]">
                  {attendance.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-slate-400">No active check-in history logged in db.</td>
                    </tr>
                  ) : (
                    attendance.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/10">
                        <td className="px-4 py-3 text-slate-405">#{log.id}</td>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{new Date(log.checkInTime).toLocaleString()}</td>
                        <td className="px-4 py-3">
                          {log.checkOutTime ? (
                            new Date(log.checkOutTime).toLocaleString()
                          ) : (
                            <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-[9px] font-bold uppercase dark:bg-emerald-950/20">Active</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-sans text-slate-500 text-xs">{log.deviceType}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SUBTAB 4 : PAYMENTS BILLED */}
        {activeTab === "billing" && (
          <div className="rounded-2xl border border-slate-250 bg-white p-6 shadow-sm dark:border-slate-808 dark:bg-slate-900 space-y-4">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Payments & Billings history</h3>
            
            <div className="overflow-x-auto border border-slate-150 rounded-xl dark:border-slate-851">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] font-bold text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Receipt Invoice</th>
                    <th className="px-4 py-3 font-sans">Billing Cycle</th>
                    <th className="px-4 py-3 text-emerald-600 font-bold">Charge Amount</th>
                    <th className="px-4 py-3">Payment Method</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-850 font-medium">
                  {payments.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-slate-400">No payment receipts logged under your member ID.</td>
                    </tr>
                  ) : (
                    payments.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/11">
                        <td className="px-4 py-3 text-slate-450">#{p.id}</td>
                        <td className="px-4 py-3 font-sans font-bold">{p.billingCycle}</td>
                        <td className="px-4 py-3 text-emerald-605 font-bold">${p.amount}</td>
                        <td className="px-4 py-3">{p.paymentMethod}</td>
                        <td className="px-4 py-3 text-[10px] font-extrabold uppercase text-emerald-600">{p.status}</td>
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
