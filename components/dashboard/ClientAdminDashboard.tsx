"use client";

import React, { useState, useEffect } from "react";
import { 
  Users, Award, BookOpen, CreditCard, Calendar, Fingerprint, Plus, Search, 
  Trash2, ToggleLeft, ToggleRight, Check, CheckCircle, Smartphone, AlertCircle, RefreshCw 
} from "lucide-react";
import { User, Tenant, MembershipPlan, Payment, Attendance, UserRole } from "@/lib/types";

interface ClientAdminDashboardProps {
  tenant: Tenant;
  user: User;
  onAddNotification: (title: string, msg: string, type: string) => void;
}

export default function ClientAdminDashboard({ tenant, user, onAddNotification }: ClientAdminDashboardProps) {
  const [activeTab, setActiveTab] = useState("members");
  const [loading, setLoading] = useState(true);

  // Entities
  const [members, setMembers] = useState<any[]>([]);
  const [trainers, setTrainers] = useState<User[]>([]);
  const [staff, setStaff] = useState<User[]>([]);
  const [plans, setPlans] = useState<MembershipPlan[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);

  // Search & Filters
  const [memberSearch, setMemberSearch] = useState("");
  const [trainerSearch, setTrainerSearch] = useState("");
  const [planSearch, setPlanSearch] = useState("");

  // Modals & Creation States
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  // Form states - Member
  const [memberForm, setMemberForm] = useState({
    fullName: "",
    username: "",
    email: "",
    phone: "",
    password: "memberpassword123",
    membershipPlanId: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    assignedTrainerId: "",
    fitnessGoals: [] as string[],
    goalInput: ""
  });

  // Form states - Plan
  const [planForm, setPlanForm] = useState({
    name: "",
    durationMonths: "1",
    price: "49.99",
    featureInput: "",
    features: [] as string[]
  });

  // Form states - Staff
  const [staffForm, setStaffForm] = useState({
    fullName: "",
    username: "",
    email: "",
    phone: "",
    password: "staffpassword123",
    role: UserRole.TRAINER
  });

  // Form states - Payment
  const [payForm, setPayForm] = useState({
    memberId: "",
    amount: "",
    paymentMethod: "Credit Card" as const,
    billingCycle: "May 2026"
  });

  const fetchTenantData = React.useCallback(async () => {
    try {
      setLoading(true);
      const [usersRes, plansRes, paymentsRes, attRes] = await Promise.all([
        fetch(`/api/users?tenantId=${tenant.id}`),
        fetch(`/api/plans?tenantId=${tenant.id}`),
        fetch(`/api/payments?tenantId=${tenant.id}`),
        fetch(`/api/attendance?tenantId=${tenant.id}`)
      ]);

      const usersData: any[] = await usersRes.json();
      const plansData = await plansRes.json();
      const paymentsData = await paymentsRes.json();
      const attData = await attRes.json();

      setMembers(usersData.filter((u) => u.role === UserRole.MEMBER));
      setTrainers(usersData.filter((u) => u.role === UserRole.TRAINER));
      setStaff(usersData.filter((u) => u.role === UserRole.STAFF || u.role === UserRole.CLIENT_ADMIN));
      setPlans(plansData);
      setPayments(paymentsData);
      setAttendance(attData);

      if (plansData.length > 0) {
        setMemberForm(prev => {
          if (!prev.membershipPlanId) {
            return { ...prev, membershipPlanId: plansData[0].id };
          }
          return prev;
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [tenant.id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTenantData();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchTenantData]);

  // Add Member
  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberForm.fullName || !memberForm.email || !memberForm.username) {
      alert("Missing required fields");
      return;
    }
    try {
      const payload = {
        ...memberForm,
        tenantId: tenant.id,
        role: UserRole.MEMBER,
        requestingUserId: user.id,
        requestingUserName: user.fullName,
        requestingUserRole: user.role
      };
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
        return;
      }
      onAddNotification("Member Enrolled", `Welcome ${memberForm.fullName}! Record logged securely.`, "System");
      setShowMemberModal(false);
      setMemberForm({
        fullName: "",
        username: "",
        email: "",
        phone: "",
        password: "memberpassword123",
        membershipPlanId: plans[0]?.id || "",
        emergencyContactName: "",
        emergencyContactPhone: "",
        assignedTrainerId: "",
        fitnessGoals: [],
        goalInput: ""
      });
      fetchTenantData();
    } catch (err) {
      console.error(err);
    }
  };

  // Add Plan
  const handleAddPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planForm.name || !planForm.price) {
      alert("Missing required fields");
      return;
    }
    try {
      const payload = {
        ...planForm,
        tenantId: tenant.id,
        requestingUserId: user.id,
        requestingUserName: user.fullName,
        requestingUserRole: user.role
      };
      const res = await fetch("/api/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        onAddNotification("Plan Added", `Package '${planForm.name}' published successfully.`, "System");
        setShowPlanModal(false);
        setPlanForm({ name: "", durationMonths: "1", price: "49.99", featureInput: "", features: [] });
        fetchTenantData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Add Staff Member / Trainer
  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffForm.fullName || !staffForm.username || !staffForm.email) {
      alert("Missing values");
      return;
    }
    try {
      const payload = {
        ...staffForm,
        tenantId: tenant.id,
        requestingUserId: user.id,
        requestingUserName: user.fullName,
        requestingUserRole: user.role
      };
      const res = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
        return;
      }
      onAddNotification("Employee Activated", `Registered profile for ${staffForm.fullName} on dashboard.`, "System");
      setShowStaffModal(false);
      setStaffForm({ fullName: "", username: "", email: "", phone: "", password: "staffpassword123", role: UserRole.TRAINER });
      fetchTenantData();
    } catch (err) {
      console.error(err);
    }
  };

  // Record Member Payment ledger entry
  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payForm.memberId || !payForm.amount) {
      alert("Please fill necessary values");
      return;
    }
    try {
      const payload = {
        ...payForm,
        tenantId: tenant.id,
        status: "Success",
        requestingUserId: user.id,
        requestingUserName: user.fullName,
        requestingUserRole: user.role
      };
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        onAddNotification("Invoice Settled", `Invoice payment recorded successfully.`, "Payment");
        setShowPaymentModal(false);
        setPayForm({ memberId: "", amount: "", paymentMethod: "Credit Card", billingCycle: "May 2026" });
        fetchTenantData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Manual RFID / Console Check-in trigger
  const handleTriggerCheckin = async (id: string, memberName: string) => {
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tenantId: tenant.id,
          memberId: id,
          deviceType: "Front Desk Console",
          requestingUserId: user.id,
          requestingUserName: user.fullName
        })
      });
      const data = await res.json();
      if (data.success) {
        onAddNotification("Attendance Logged", `${memberName} successfully ${data.message.toLowerCase()}.`, "Attendance");
        fetchTenantData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete User
  const handleDeleteUser = async (id: string, name: string) => {
    if (!confirm(`Wipe ${name} completely? This action is irreversible and purges security records.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
      if (res.ok) {
        onAddNotification("Profile Purged", `${name} profile removed from organization index.`, "System");
        fetchTenantData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Filter rosters
  const filteredMembers = members.filter((m) => {
    return m.fullName.toLowerCase().includes(memberSearch.toLowerCase()) || 
           m.email.toLowerCase().includes(memberSearch.toLowerCase());
  });

  const filteredTrainers = trainers.filter((t) => {
    return t.fullName.toLowerCase().includes(trainerSearch.toLowerCase()) || 
           t.email.toLowerCase().includes(trainerSearch.toLowerCase());
  });

  // Calculate stats
  const totalRevenue = payments.reduce((acc, curr) => acc + (curr.status === "Success" ? curr.amount : 0), 0);
  const activeCheckins = attendance.filter((a) => !a.checkOutTime).length;

  return (
    <div className="space-y-6">
      
      {/* Gym Brand Profile Summary */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition-colors flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-4 text-left">
          <img src={tenant.logoUrl} className="h-14 w-14 rounded-xl object-cover bg-slate-100" alt="logo" />
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white uppercase tracking-tight">{tenant.name}</h2>
            <p className="text-xs text-slate-505 font-mono">{tenant.address} | Support: {tenant.phone}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchTenantData}
            className="flex items-center gap-1 text-[11px] font-mono text-slate-450 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 hover:bg-slate-50 transition-all bg-white"
          >
            <RefreshCw className="h-3 w-3 animate-spin duration-1000" />
            <span>Sync Data</span>
          </button>
        </div>
      </div>

      {/* Local stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        
        <div className="rounded-xl border border-slate-250 bg-white p-5 shadow-sm dark:border-slate-808 dark:bg-slate-900 transition-colors text-left">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Total Club Members</div>
          <div className="text-2xl font-bold font-sans text-slate-900 dark:text-white mt-1">
            {members.length}
          </div>
          <div className="mt-1 text-[9.5px] font-mono font-medium text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
            <CheckCircle className="h-3.5 w-3.5" />
            Active Contracts: {members.filter(m => m.status === "Active").length}
          </div>
        </div>

        <div className="rounded-xl border border-slate-250 bg-white p-5 shadow-sm dark:border-slate-808 dark:bg-slate-900 transition-colors text-left">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Physically Checked In</div>
          <div className="text-2xl font-bold font-sans text-slate-900 dark:text-white mt-1">
            {activeCheckins}
          </div>
          <div className="mt-1 text-[9.5px] text-slate-400 font-mono">
            Active training inside gym floor right now
          </div>
        </div>

        <div className="rounded-xl border border-slate-250 bg-white p-5 shadow-sm dark:border-slate-808 dark:bg-slate-900 transition-colors text-left">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Settled Revenue ledger</div>
          <div className="text-2xl font-bold text-emerald-600 font-sans mt-1">
            ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-1 text-[9.5px] text-slate-400 font-mono">
            Direct member billing invoice transactions
          </div>
        </div>

        <div className="rounded-xl border border-slate-250 bg-white p-5 shadow-sm dark:border-slate-808 dark:bg-slate-900 transition-colors text-left">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Staff & Trainers count</div>
          <div className="text-2xl font-bold font-sans text-slate-900 dark:text-white mt-1">
            {trainers.length + staff.length}
          </div>
          <div className="mt-1 text-[9.5px] text-slate-400 font-mono">
            Assigned professional instructors + hosts
          </div>
        </div>

      </section>

      {/* Tabs navigation for inner modules */}
      <div className="border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-2">
        {[
          { id: "members", label: "Members enrolled", icon: Users },
          { id: "employees", label: "Trainers & Staff", icon: Award },
          { id: "plans", label: "Classes & Plans", icon: BookOpen },
          { id: "billing", label: "Payments", icon: CreditCard },
          { id: "attendance", label: "Schedules & Entries", icon: Calendar },
        ].map((innerTab) => {
          const Icon = innerTab.icon;
          const isActive = activeTab === innerTab.id;
          return (
            <button
              key={innerTab.id}
              onClick={() => setActiveTab(innerTab.id)}
              className={`flex items-center gap-2 px-4 py-2 border-b-2 text-xs font-bold transition-all ${
                isActive 
                  ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400" 
                  : "border-transparent text-slate-500 hover:text-slate-850 dark:hover:text-slate-350"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{innerTab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT SPACES */}
      <div className="mt-4">
        
        {/* MEMBERS SCREEN */}
        {activeTab === "members" && (
          <div className="rounded-2xl border border-slate-250 bg-white p-6 shadow-sm dark:border-slate-808 dark:bg-slate-900 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Active Members Directory</h3>
                <p className="text-xs text-slate-505">Search members, trigger physical RFID entrances, or add applications.</p>
              </div>
              <button
                onClick={() => setShowMemberModal(true)}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-500 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Enroll New Member</span>
              </button>
            </div>

            {/* Inputs */}
            <div className="flex">
              <div className="relative flex-1">
                <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search members by full name, email, or credentials..."
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-4 text-xs dark:border-slate-850 dark:bg-slate-950 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Listing Grid */}
            <div className="overflow-x-auto border border-slate-150 rounded-xl dark:border-slate-800">
              <table className="w-full text-left text-xs text-slate-600 dark:text-slate-450">
                <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Member name</th>
                    <th className="px-4 py-3">Contract Plan</th>
                    <th className="px-4 py-3">Emergency contacts</th>
                    <th className="px-4 py-3">Trainer assigned</th>
                    <th className="px-4 py-3 text-center">RFID Entry Link</th>
                    <th className="px-4 py-3 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
                  {loading ? (
                    <tr><td colSpan={6} className="py-6 text-center text-slate-400 font-mono">Telemetry sync...</td></tr>
                  ) : filteredMembers.length === 0 ? (
                    <tr><td colSpan={6} className="py-6 text-center text-slate-400 font-mono">No gym members active in this client scope.</td></tr>
                  ) : (
                    filteredMembers.map((member) => {
                      const mPlan = plans.find((p) => p.id === member.profile?.membershipPlanId);
                      const mTrainer = trainers.find((t) => t.id === member.profile?.assignedTrainerId);
                      const isCheckedIn = attendance.some((a) => a.memberId === member.id && !a.checkOutTime);
                      return (
                        <tr key={member.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-950/20">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <img src={member.avatarUrl} className="h-8 w-8 rounded-full border dark:border-slate-800" alt="avatar" />
                              <div>
                                <div className="font-bold text-slate-800 dark:text-white leading-tight">{member.fullName}</div>
                                <span className="font-mono text-[10px] text-slate-400">{member.email}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-semibold text-slate-700 dark:text-slate-200">{mPlan?.name || "No Plan assigned"}</div>
                            <span className="font-mono text-[9px] text-indigo-500 font-bold">Expires: {member.profile?.endDate || "N/A"}</span>
                          </td>
                          <td className="px-4 py-3 font-mono text-[11px]">
                            <div>{member.profile?.emergencyContactName || "Not listed"}</div>
                            <div className="text-slate-400">{member.profile?.emergencyContactPhone || ""}</div>
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-750 dark:text-slate-350">{mTrainer?.fullName || "Unmanaged / Self"}</td>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => handleTriggerCheckin(member.id, member.fullName)}
                              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-bold font-mono transition-colors ${
                                isCheckedIn 
                                  ? "bg-amber-500 text-white hover:bg-amber-600 shadow-sm" 
                                  : "bg-slate-100 hover:bg-slate-200 text-slate-705 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-750"
                              }`}
                            >
                              <Fingerprint className="h-3.5 w-3.5" />
                              <span>{isCheckedIn ? "SWIPE CHECKOUT" : "LOG SWIPE IN"}</span>
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              onClick={() => handleDeleteUser(member.id, member.fullName)}
                              className="rounded p-1 text-slate-405 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                            >
                              <Trash2 className="h-4 w-4" />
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

        {/* TRAINERS SCREEN */}
        {activeTab === "employees" && (
          <div className="rounded-2xl border border-slate-250 bg-white p-6 shadow-sm dark:border-slate-808 dark:bg-slate-900 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Trainers & Operational Staff</h3>
                <p className="text-xs text-slate-505">Active instructors and reception desk keyholders assigned to {tenant.name}.</p>
              </div>
              <button
                onClick={() => setShowStaffModal(true)}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-500"
              >
                <Plus className="h-4 w-4" />
                <span>Add Fitness Employee</span>
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-150 rounded-xl dark:border-slate-800">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] font-bold text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Employee Name</th>
                    <th className="px-4 py-3">Dashboard Role Access</th>
                    <th className="px-4 py-3">Phone Roster</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Delete</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
                  {trainers.concat(staff as any).map((emp: any) => (
                    <tr key={emp.id} className="hover:bg-slate-50/20">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          <img src={emp.avatarUrl} className="h-8 w-8 rounded-full border dark:border-slate-805" alt="avatar" />
                          <div>
                            <div className="font-bold text-slate-850 dark:text-white leading-tight">{emp.fullName}</div>
                            <span className="font-mono text-[10px] text-slate-400">{emp.email}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-700 dark:text-slate-350">{emp.role}</td>
                      <td className="px-4 py-3 font-mono text-[11px]">{emp.phone || "Not scheduled"}</td>
                      <td className="px-4 py-3">
                        <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[9px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-450 font-mono">
                          {emp.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          disabled={emp.role === UserRole.CLIENT_ADMIN}
                          onClick={() => handleDeleteUser(emp.id, emp.fullName)}
                          className="rounded p-1 text-slate-405 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 disabled:opacity-30"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* WORKOUT / IN-APP PLAN MAKER */}
        {activeTab === "plans" && (
          <div className="rounded-2xl border border-slate-250 bg-white p-6 shadow-sm dark:border-slate-808 dark:bg-slate-900 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Standard Class & Membership Plans</h3>
                <p className="text-xs text-slate-505">Define billing contracts and gym amenities accessible by members.</p>
              </div>
              <button
                onClick={() => setShowPlanModal(true)}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-500"
              >
                <Plus className="h-4 w-4" />
                <span>Create Gym Plan Template</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {plans.map((pl) => (
                <div key={pl.id} className="p-4 rounded-xl border border-slate-205 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/10 text-left font-sans flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-indigo-650 bg-indigo-50 dark:bg-indigo-950 dark:text-indigo-300 font-mono uppercase px-1.5 py-0.2 rounded">
                        {pl.durationMonths} MO Plan
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-extrabold text-sm font-mono">${pl.price}</span>
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-905 dark:text-white mt-2 leading-tight">{pl.name}</h4>
                    <ul className="mt-3.5 space-y-1.5 text-[11px] text-slate-550 dark:text-slate-400">
                      {pl.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-805 flex justify-end">
                    <button
                      onClick={async () => {
                        if (confirm(`Delete plan template '${pl.name}'?`)) {
                          const res = await fetch(`/api/plans/${pl.id}`, { method: "DELETE" });
                          if (res.ok) {
                            onAddNotification("Plan Deleted", "Wiped plan successfully", "System");
                            fetchTenantData();
                          }
                        }
                      }}
                      className="text-[10px] uppercase font-mono font-bold text-rose-500 hover:underline"
                    >
                      Archive Template
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PAYMENTS & BILLING */}
        {activeTab === "billing" && (
          <div className="rounded-2xl border border-slate-250 bg-white p-6 shadow-sm dark:border-slate-808 dark:bg-slate-900 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Active Payment Ledger</h3>
                <p className="text-xs text-slate-505">Receipt histories logging manual desk checkouts and card bills.</p>
              </div>
              <button
                onClick={() => setShowPaymentModal(true)}
                className="flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-500"
              >
                <Plus className="h-4 w-4" />
                <span>Log Transaction Receipt</span>
              </button>
            </div>

            <div className="overflow-x-auto border border-slate-150 rounded-xl dark:border-slate-850">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] font-bold text-slate-500 uppercase">
                  <tr>
                    <th className="px-4 py-3">Receipt ID</th>
                    <th className="px-4 py-3">Billing Cycle</th>
                    <th className="px-4 py-3">Member Details</th>
                    <th className="px-4 py-3">Billing Amount</th>
                    <th className="px-4 py-3">Method</th>
                    <th className="px-4 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
                  {payments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/10 font-mono text-xs">
                      <td className="px-4 py-3 text-[11px] text-slate-400">#{p.id}</td>
                      <td className="px-4 py-3 font-semibold font-sans">{p.billingCycle}</td>
                      <td className="px-4 py-3 font-sans">
                        <div className="font-bold text-slate-800 dark:text-white">{p.memberName}</div>
                        <span className="text-[10px] text-slate-450 font-mono">{p.memberEmail}</span>
                      </td>
                      <td className="px-4 py-3 font-extrabold text-emerald-600 font-mono">${p.amount}</td>
                      <td className="px-4 py-3">{p.paymentMethod}</td>
                      <td className="px-4 py-3 text-center text-[10px] font-bold">
                        <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-400 font-mono uppercase text-[9px]">
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* LOG FILES SCREEN */}
        {activeTab === "attendance" && (
          <div className="rounded-2xl border border-slate-250 bg-white p-6 shadow-sm dark:border-slate-808 dark:bg-slate-900 space-y-4">
            <div>
              <h3 className="text-base font-bold text-slate-805 dark:text-white">Historical Entry Logs</h3>
              <p className="text-xs text-slate-505 font-sans mt-0.5">Physical card triggers tracking gym checkin hours inside your network.</p>
            </div>

            <div className="overflow-x-auto border border-slate-150 rounded-xl dark:border-slate-850">
              <table className="w-full text-left text-xs text-slate-600 dark:text-slate-400">
                <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] font-bold uppercase text-slate-505">
                  <tr>
                    <th className="px-4 py-3">Rfid Scan ID</th>
                    <th className="px-4 py-3">Member Subject</th>
                    <th className="px-4 py-3 font-mono">Checkin Time (UTC)</th>
                    <th className="px-4 py-3 font-mono">Checkout Time (UTC)</th>
                    <th className="px-4 py-3">Verified Device Portal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-850 font-mono text-[11px]">
                  {attendance.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/10">
                      <td className="px-4 py-3 text-slate-400">#{log.id}</td>
                      <td className="px-4 py-3 font-sans font-bold text-slate-850 dark:text-white">{log.memberName}</td>
                      <td className="px-4 py-3">{new Date(log.checkInTime).toLocaleString()}</td>
                      <td className="px-4 py-3">
                        {log.checkOutTime ? (
                          new Date(log.checkOutTime).toLocaleString()
                        ) : (
                          <span className="inline-flex rounded-full bg-amber-50 px-2 py-0.5 text-[9px] font-bold text-amber-700 animate-pulse dark:bg-amber-950/50 dark:text-amber-300 uppercase">
                            Training Active
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-sans text-xs">
                        <span className="inline-flex items-center gap-1 rounded bg-slate-100 px-2 py-0.7 text-[9px] font-bold text-slate-700 dark:bg-slate-850 dark:text-slate-350">
                          {log.deviceType}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* MEMBER ENROLLMENT MODAL */}
      {showMemberModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 dark:bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl border border-slate-205 dark:bg-slate-900 dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h4 className="text-base font-bold text-slate-800 dark:text-white">Enroll New Gym Member</h4>
              <button onClick={() => setShowMemberModal(false)} className="text-slate-400 hover:text-slate-655 font-bold font-mono">×</button>
            </div>
            
            <form onSubmit={handleAddMember} className="mt-4 space-y-4 text-xs font-semibold text-left">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-450 uppercase tracking-wide font-mono text-[10px]">Member Full Name*</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. John Doe"
                    value={memberForm.fullName}
                    onChange={(e) => setMemberForm({ ...memberForm, fullName: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-450 uppercase tracking-wide font-mono text-[10px]">Username ID*</label>
                  <input
                    type="text"
                    required
                    placeholder="john_doe"
                    value={memberForm.username}
                    onChange={(e) => setMemberForm({ ...memberForm, username: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-450 uppercase tracking-wide font-mono text-[10px]">Member Direct Email* (Signin key)</label>
                  <input
                    type="email"
                    required
                    placeholder="member@gmail.com"
                    value={memberForm.email}
                    onChange={(e) => setMemberForm({ ...memberForm, email: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-450 uppercase tracking-wide font-mono text-[10px]">Contract Membership Plan*</label>
                  <select
                    value={memberForm.membershipPlanId}
                    onChange={(e) => setMemberForm({ ...memberForm, membershipPlanId: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none font-bold"
                  >
                    {plans.map((p) => (
                      <option key={p.id} value={p.id}>{p.name} - ${p.price}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <label className="text-slate-455 uppercase tracking-wide font-mono text-[10px]">Assign Instructor / Trainer</label>
                  <select
                    value={memberForm.assignedTrainerId}
                    onChange={(e) => setMemberForm({ ...memberForm, assignedTrainerId: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none font-bold"
                  >
                    <option value="">No personal trainer (Self)</option>
                    {trainers.map((tr) => (
                      <option key={tr.id} value={tr.id}>{tr.fullName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-455 uppercase tracking-wide font-mono text-[10px]">Contact Mobile</label>
                  <input
                    type="text"
                    value={memberForm.phone}
                    onChange={(e) => setMemberForm({ ...memberForm, phone: e.target.value })}
                    placeholder="+1 (555) 000-1111"
                    className="mt-1 w-full rounded-lg border border-slate-200 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none"
                  />
                </div>
              </div>

              {/* Emergency info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-450 uppercase tracking-wide font-mono text-[10px]">Emergency contact name</label>
                  <input
                    type="text"
                    value={memberForm.emergencyContactName}
                    onChange={(e) => setMemberForm({ ...memberForm, emergencyContactName: e.target.value })}
                    placeholder="e.g. Jane Doe"
                    className="mt-1 w-full rounded-lg border border-slate-200 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-450 uppercase tracking-wide font-mono text-[10px]">Emergency contact phone</label>
                  <input
                    type="text"
                    value={memberForm.emergencyContactPhone}
                    onChange={(e) => setMemberForm({ ...memberForm, emergencyContactPhone: e.target.value })}
                    placeholder="+1 (555) 999-9999"
                    className="mt-1 w-full rounded-lg border border-slate-200 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Form Buttons */}
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowMemberModal(false)}
                  className="rounded-lg border border-slate-202 px-4 py-2 hover:bg-slate-50 dark:border-slate-805"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500 shadow-sm"
                >
                  Confirm Registration
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* PLAN MODAL */}
      {showPlanModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 dark:bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-205 dark:bg-slate-900 dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h4 className="text-base font-bold text-slate-805 dark:text-white">Create Membership Plan</h4>
              <button onClick={() => setShowPlanModal(false)} className="text-slate-400 hover:text-slate-655 font-bold">×</button>
            </div>
            <form onSubmit={handleAddPlan} className="mt-4 space-y-4 text-xs font-semibold text-left">
              <div>
                <label className="text-slate-450 uppercase font-mono tracking-wide">Plan Title*</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Iron Titan Pass"
                  value={planForm.name}
                  onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-202 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-455 uppercase font-mono tracking-wide">Duration (Months)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={planForm.durationMonths}
                    onChange={(e) => setPlanForm({ ...planForm, durationMonths: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-202 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-455 uppercase font-mono tracking-wide">Price (USD)</label>
                  <input
                    type="text"
                    required
                    value={planForm.price}
                    onChange={(e) => setPlanForm({ ...planForm, price: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-202 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Tag features */}
              <div>
                <label className="text-slate-450 uppercase font-mono tracking-wide">Plan Inclusions / Features</label>
                <div className="flex gap-2 mt-1">
                  <input
                    type="text"
                    placeholder="e.g. 24/7 Floor entrance"
                    value={planForm.featureInput}
                    onChange={(e) => setPlanForm({ ...planForm, featureInput: e.target.value })}
                    className="flex-1 rounded-lg border border-slate-202 py-1.5 px-3 text-xs dark:border-slate-850 dark:border-slate-850 dark:bg-slate-950 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (planForm.featureInput.trim()) {
                        setPlanForm(prev => ({
                          ...prev,
                          features: [...prev.features, prev.featureInput.trim()],
                          featureInput: ""
                        }));
                      }
                    }}
                    className="rounded bg-indigo-50 px-3 py-1.5 text-xs text-indigo-650 hover:bg-indigo-100 font-bold dark:bg-indigo-950/40 dark:text-indigo-400"
                  >
                    Add Row
                  </button>
                </div>
                {planForm.features.length > 0 && (
                  <div className="mt-2.5 p-2 bg-slate-50 dark:bg-slate-950 rounded-lg flex flex-wrap gap-1">
                    {planForm.features.map((feat, idx) => (
                      <span key={idx} className="bg-indigo-50 dark:bg-indigo-950 border border-indigo-100 dark:border-indigo-900 rounded px-2 py-0.5 text-[10.5px] text-indigo-705 dark:text-indigo-350 flex items-center gap-1 font-mono">
                        <span>{feat}</span>
                        <button
                          type="button"
                          onClick={() => setPlanForm(prev => ({ ...prev, features: prev.features.filter((_, i) => i !== idx) }))}
                          className="text-rose-600 font-bold"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowPlanModal(false)}
                  className="rounded px-4 py-2 border dark:border-slate-805"
                >
                  Cancel
                </button>
                <button type="submit" className="rounded bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-500">
                  Publish Plan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* STAFF / TRAINER MODAL */}
      {showStaffModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 dark:bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-205 dark:bg-slate-900 dark:border-slate-805">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h4 className="text-base font-bold text-slate-805 dark:text-white">Add Gym Fitness Employee</h4>
              <button onClick={() => setShowStaffModal(false)} className="text-slate-405 font-bold">×</button>
            </div>
            
            <form onSubmit={handleAddStaff} className="mt-4 space-y-4 text-xs font-semibold text-left">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-455 uppercase font-mono tracking-wide">Full Name*</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Coach Bob"
                    value={staffForm.fullName}
                    onChange={(e) => setStaffForm({ ...staffForm, fullName: e.target.value })}
                    className="w-full rounded-lg border border-slate-202 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-455 uppercase font-mono tracking-wide">Username ID*</label>
                  <input
                    type="text"
                    required
                    placeholder="coach_bob"
                    value={staffForm.username}
                    onChange={(e) => setStaffForm({ ...staffForm, username: e.target.value })}
                    className="w-full rounded-lg border border-slate-202 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-455 uppercase font-mono tracking-wide">Roster Role*</label>
                  <select
                    value={staffForm.role}
                    onChange={(e) => setStaffForm({ ...staffForm, role: e.target.value as any })}
                    className="w-full rounded-lg border border-slate-202 py-1.5 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none font-bold"
                  >
                    <option value={UserRole.TRAINER}>Fitness Trainer / Coach</option>
                    <option value={UserRole.STAFF}>Front Desk Staff</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-455 uppercase font-mono tracking-wide">Contact Phone</label>
                  <input
                    type="text"
                    placeholder="+1 (555) 777-1234"
                    value={staffForm.phone}
                    onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
                    className="w-full rounded-lg border border-slate-202 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-450 uppercase font-mono tracking-wide">Work Email* (Signin ID)</label>
                <input
                  type="email"
                  required
                  placeholder="coach@gym.com"
                  value={staffForm.email}
                  onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                  className="w-full rounded-lg border border-slate-202 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none font-mono"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button type="button" onClick={() => setShowStaffModal(false)} className="rounded border px-4 py-2">Cancel</button>
                <button type="submit" className="rounded bg-indigo-600 px-4 py-2 text-white">Save Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* TRANSACTION PAYMENT MODAL */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 dark:bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-205 dark:bg-slate-900 dark:border-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h4 className="text-base font-bold text-slate-805 dark:text-white">Record Invoice Payment Receipt</h4>
              <button onClick={() => setShowPaymentModal(false)} className="text-slate-400 font-bold font-mono">×</button>
            </div>
            <form onSubmit={handleAddPayment} className="mt-4 space-y-4 text-xs font-semibold text-left">
              <div>
                <label className="text-slate-450 uppercase font-mono tracking-wide">Target Member*</label>
                <select
                  required
                  value={payForm.memberId}
                  onChange={(e) => {
                    const mId = e.target.value;
                    const memberObj = members.find((m) => m.id === mId);
                    const planObj = plans.find((p) => p.id === memberObj?.profile?.membershipPlanId);
                    setPayForm({
                      ...payForm,
                      memberId: mId,
                      amount: planObj ? String(planObj.price) : ""
                    });
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-202 py-1.5 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none font-bold"
                >
                  <option value="">-- Choose Member --</option>
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>{m.fullName} ({m.username})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-455 uppercase font-mono tracking-wide font-bold">Billing Cycle</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. May 2026"
                    value={payForm.billingCycle}
                    onChange={(e) => setPayForm({ ...payForm, billingCycle: e.target.value })}
                    className="w-full rounded-lg border border-slate-202 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-slate-455 uppercase font-mono tracking-wide text-emerald-600">Amount USD*</label>
                  <input
                    type="text"
                    required
                    placeholder="49.99"
                    value={payForm.amount}
                    onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                    className="w-full rounded-lg border border-slate-202 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-455 uppercase font-mono tracking-wide">Payment Method*</label>
                <select
                  value={payForm.paymentMethod}
                  onChange={(e) => setPayForm({ ...payForm, paymentMethod: e.target.value as any })}
                  className="mt-1 w-full rounded-lg border border-slate-202 py-1.5 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none font-bold"
                >
                  <option value="Credit Card">Credit Card</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                  <option value="UPI">UPI</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button type="button" onClick={() => setShowPaymentModal(false)} className="rounded border px-4 py-2">Cancel</button>
                <button type="submit" className="rounded bg-indigo-600 px-4 py-2 text-white">Log Payment Receipt</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
