"use client";

import React, { useState, useEffect } from "react";
import { Building2, Plus, Settings, Terminal, Activity, Trash2, CheckCircle, AlertCircle, Eye, Search } from "lucide-react";
import { Tenant, AuditLog, GlobalSettings } from "@/lib/types";

interface SystemAdminDashboardProps {
  onAddNotification: (title: string, msg: string, type: string) => void;
  userId: string;
}

export default function SystemAdminDashboard({ onAddNotification, userId }: SystemAdminDashboardProps) {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [settings, setSettings] = useState<GlobalSettings | null>(null);
  const [loading, setLoading] = useState(true);

  // Search, Filter & Pagination states
  const [tenantSearch, setTenantSearch] = useState("");
  const [tenantFilter, setTenantFilter] = useState("all");
  const [auditSearch, setAuditSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // New Tenant Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    subdomain: "",
    address: "",
    phone: "",
    email: "",
    subscriptionPlan: "Basic" as const,
    ownerName: "",
    ownerEmail: "",
    ownerPassword: ""
  });

  // Global setting states
  const [systemName, setSystemName] = useState("");
  const [supportEmail, setSupportEmail] = useState("");
  const [allowReg, setAllowReg] = useState(true);
  const [maintMode, setMaintMode] = useState(false);

  const [savingSettings, setSavingSettings] = useState(false);
  const [creatingTenant, setCreatingTenant] = useState(false);

  const fetchData = React.useCallback(async () => {
    try {
      setLoading(true);
      const [tenantsRes, auditRes, settingsRes] = await Promise.all([
        fetch("/api/tenants"),
        fetch("/api/audit-logs"),
        fetch("/api/global-settings")
      ]);

      const tenantsData = await tenantsRes.json();
      const auditData = await auditRes.json();
      const settingsData = await settingsRes.json();

      setTenants(tenantsData);
      setAuditLogs(auditData);
      setSettings(settingsData);
      
      if (settingsData) {
        setSystemName(settingsData.systemName);
        setSupportEmail(settingsData.supportEmail);
        setAllowReg(settingsData.allowSelfRegistration);
        setMaintMode(settingsData.enableMaintenanceMode);
      }
    } catch (err) {
      console.error("Failed fetching System Admin details", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchData]);

  // Create Gym Tenant
  const handleCreateTenant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.subdomain || !formData.ownerEmail) {
      alert("Please enter all required fields.");
      return;
    }
    try {
      setCreatingTenant(true);
      const res = await fetch("/api/tenants", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      
      if (data.error) {
        alert("Error: " + data.error);
        return;
      }

      onAddNotification(
        "Tenant Provisioned", 
        `New gym client '${formData.name}' successfully cataloged. Owner account is ${formData.ownerEmail}.`,
        "System"
      );
      
      setShowAddModal(false);
      setFormData({
        name: "",
        subdomain: "",
        address: "",
        phone: "",
        email: "",
        subscriptionPlan: "Basic",
        ownerName: "",
        ownerEmail: "",
        ownerPassword: ""
      });
      fetchData();
    } catch (err) {
      alert("Creation connection timed out.");
    } finally {
      setCreatingTenant(false);
    }
  };

  // Toggle Activation
  const handleToggleStatus = async (id: string, currentStatus: "Active" | "Inactive") => {
    const nextStatus = currentStatus === "Active" ? "Inactive" : "Active";
    try {
      const res = await fetch(`/api/tenants/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        onAddNotification("Tenant Updated", `Status updated for tenant.`, "System");
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Tenant Client
  const handleDeleteTenant = async (id: string, name: string) => {
    if (!confirm(`Are you absolutely sure you want to completely purge '${name}'? This deletes all associated member profiles, payments ledger records, and gym databases permanently.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/tenants/${id}`, { method: "DELETE" });
      if (res.ok) {
        onAddNotification("Tenant Purged", `Completely wiped tenant ${name} database shard.`, "System");
        fetchData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Save Settings
  const handleSaveSettings = async () => {
    try {
      setSavingSettings(true);
      const res = await fetch("/api/global-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemName,
          supportEmail,
          allowSelfRegistration: allowReg,
          enableMaintenanceMode: maintMode
        })
      });
      if (res.ok) {
        onAddNotification("Settings Saved", "Global system settings updated.", "System");
        fetchData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingSettings(false);
    }
  };

  // Tenant Filtering & Searching
  const filteredTenants = tenants.filter((t) => {
    const matchesSearch = t.name.toLowerCase().includes(tenantSearch.toLowerCase()) || 
                          t.subdomain.toLowerCase().includes(tenantSearch.toLowerCase()) ||
                          t.email.toLowerCase().includes(tenantSearch.toLowerCase());
    const matchesStatus = tenantFilter === "all" || t.status.toLowerCase() === tenantFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  // Audit Logs Filtering & Pagination
  const filteredAudits = auditLogs.filter((log) => {
    return log.action.toLowerCase().includes(auditSearch.toLowerCase()) || 
           log.userName.toLowerCase().includes(auditSearch.toLowerCase()) || 
           log.details.toLowerCase().includes(auditSearch.toLowerCase());
  });

  const totalPages = Math.ceil(filteredAudits.length / itemsPerPage);
  const currentAudits = filteredAudits.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <div className="space-y-6">
      
      {/* Analytics Highlights */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        
        <div className="rounded-xl border border-slate-250 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition-colors">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Total Tenant Gyms</div>
              <div className="text-2xl font-bold font-sans text-slate-900 dark:text-white mt-1">
                {tenants.length}
              </div>
            </div>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 font-mono">
            Active Shards: {tenants.filter(t => t.status === "Active").length} | Suspended: {tenants.filter(t => t.status === "Inactive").length}
          </div>
        </div>

        <div className="rounded-xl border border-slate-250 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition-colors">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Platform Plan Mix</div>
              <div className="text-sm font-bold font-sans text-slate-900 dark:text-white mt-1.5 flex gap-1.5">
                <span className="bg-indigo-50 dark:bg-indigo-950 px-1.5 py-0.5 rounded text-[10px] text-indigo-600 dark:text-indigo-300">Ent: {tenants.filter(t => t.subscriptionPlan === "Enterprise").length}</span>
                <span className="bg-emerald-50 dark:bg-emerald-950 px-1.5 py-0.5 rounded text-[10px] text-emerald-600 dark:text-emerald-300">Prem: {tenants.filter(t => t.subscriptionPlan === "Premium").length}</span>
              </div>
            </div>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 font-mono">
            Global Cloud Subscription SaaS
          </div>
        </div>

        <div className="rounded-xl border border-slate-250 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition-colors">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-violet-50 p-2 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400">
              <Terminal className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Global Security Logs</div>
              <div className="text-2xl font-bold font-sans text-slate-900 dark:text-white mt-1">
                {auditLogs.length}
              </div>
            </div>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 font-mono">
            Tracked activities across all gym databases
          </div>
        </div>

        <div className="rounded-xl border border-slate-250 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition-colors">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400">
              <Settings className="h-5 w-5" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Maintenance Mode</div>
              <div className="text-lg font-bold font-sans text-slate-900 dark:text-white mt-1 flex items-center gap-1.5">
                {maintMode ? <span className="text-amber-500">ENABLED</span> : <span className="text-emerald-500">DISABLED OFF</span>}
              </div>
            </div>
          </div>
          <div className="mt-2 text-[11px] text-slate-500 font-mono">
            Public Self-Registration: {allowReg ? "ON" : "OFF"}
          </div>
        </div>

      </section>

      {/* Main SaaS Tenants Grid */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition-colors">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Registered Gym Tenants</h3>
            <p className="text-xs text-slate-500 mt-0.5">Edit, activate, or completely wipe individual local gym client networks.</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-500 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Provision New Tenant Gym</span>
          </button>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mt-4">
          <div className="relative flex-1">
            <Search className="absolute top-2.5 left-2.5 h-4 w-4 text-slate-450" />
            <input
              type="text"
              placeholder="Search by gym name, email, or subdomain..."
              value={tenantSearch}
              onChange={(e) => setTenantSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50/50 py-2 pl-9 pr-4 text-xs dark:border-slate-850 dark:bg-slate-950 font-medium focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <select
            value={tenantFilter}
            onChange={(e) => setTenantFilter(e.target.value)}
            className="rounded-lg border border-slate-200 bg-slate-50/50 py-1.5 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 font-bold focus:outline-none"
          >
            <option value="all">Filter Active State: ALL</option>
            <option value="active">Active Only</option>
            <option value="inactive">Suspended Only</option>
          </select>
        </div>

        {/* Dynamic Table listing */}
        <div className="mt-4 overflow-x-auto border border-slate-150 rounded-xl dark:border-slate-850">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-400">
            <thead className="bg-slate-50/70 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:bg-slate-950/70 border-b border-slate-150 dark:border-slate-850">
              <tr>
                <th className="px-4 py-3">Tenant Name</th>
                <th className="px-4 py-3">Database Slug / Subdomain</th>
                <th className="px-4 py-3 font-mono">Support Phone & Email</th>
                <th className="px-4 py-3">Subscription Tier</th>
                <th className="px-4 py-3 text-center">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-mono">Loading telemetry...</td>
                </tr>
              ) : filteredTenants.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400 font-mono">No gym clients match the selected criteria.</td>
                </tr>
              ) : (
                filteredTenants.map((tenant) => (
                  <tr key={tenant.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/30 transition-colors">
                    <td className="px-4 py-3 font-bold text-slate-800 dark:text-white">{tenant.name}</td>
                    <td className="px-4 py-3 font-mono text-[11px] text-indigo-600 dark:text-indigo-400">
                      /{tenant.subdomain}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px]">
                      <div>{tenant.email}</div>
                      <div className="text-slate-400">{tenant.phone}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-[9.5px] font-bold ${
                        tenant.subscriptionPlan === "Enterprise" 
                          ? "bg-purple-50 text-purple-700 dark:bg-purple-950/50 dark:text-purple-300" 
                          : "bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300"
                      }`}>
                        {tenant.subscriptionPlan}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => handleToggleStatus(tenant.id, tenant.status)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold font-mono transition-all ${
                          tenant.status === "Active"
                            ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-400"
                            : "bg-rose-50 text-rose-700 hover:bg-rose-100 dark:bg-rose-950/40 dark:text-rose-450"
                        }`}
                        title="Click to toggle active state"
                      >
                        {tenant.status === "Active" ? <CheckCircle className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                        <span>{tenant.status.toUpperCase()}</span>
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleDeleteTenant(tenant.id, tenant.name)}
                          className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition-colors"
                          title="Wipe database shard"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Database Security logs & Settings bottom layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Global Configuration Cards */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition-colors">
          <div className="border-b border-slate-100 pb-3 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Platform Settings</h3>
            <p className="text-xs text-slate-500 mt-0.5">Control SaaS environmental metrics dynamically.</p>
          </div>
          
          <div className="mt-4 space-y-4 text-xs font-semibold">
            <div>
              <label className="text-[11px] text-slate-450 uppercase tracking-wider font-mono">SaaS Platform Branding Name</label>
              <input
                type="text"
                value={systemName}
                onChange={(e) => setSystemName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-205 py-2 px-3 text-xs dark:border-slate-800 dark:bg-slate-950 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] text-slate-455 uppercase tracking-wider font-mono">Central Support Mail</label>
              <input
                type="email"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-205 py-2 px-3 text-xs dark:border-slate-800 dark:bg-slate-950 focus:outline-none"
              />
            </div>

            <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <div className="text-slate-850 dark:text-slate-250">Allow New Gym Self-Registration</div>
                <div className="text-[10px] font-normal text-slate-400">Enables online portal signups.</div>
              </div>
              <input
                type="checkbox"
                checked={allowReg}
                onChange={(e) => setAllowReg(e.target.checked)}
                className="h-4 w-4 text-indigo-600 focus:ring-0 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-slate-800">
              <div>
                <div className="text-slate-850 dark:text-slate-250 text-amber-600">Enterprise Maintenance Mode</div>
                <div className="text-[10px] font-normal text-slate-400">Blocks incoming client API flows.</div>
              </div>
              <input
                type="checkbox"
                checked={maintMode}
                onChange={(e) => setMaintMode(e.target.checked)}
                className="h-4 w-4 text-indigo-600 focus:ring-0 cursor-pointer"
              />
            </div>

            <button
              onClick={handleSaveSettings}
              disabled={savingSettings}
              className="w-full rounded-lg bg-indigo-600 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50 transition-colors mt-2"
            >
              {savingSettings ? "Saving Settings..." : "Save Config Profile"}
            </button>
          </div>
        </div>

        {/* Audit Log Feed */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2 dark:border-slate-800 dark:bg-slate-900 transition-colors">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 pb-3 dark:border-slate-800 gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white">Active Audit Records</h3>
              <p className="text-xs text-slate-500 mt-0.5">Physical trace logs capturing user security mutations.</p>
            </div>
            
            <input
              type="text"
              placeholder="Filter actions or operators..."
              value={auditSearch}
              onChange={(e) => setAuditSearch(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50/50 py-1.5 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 font-medium focus:outline-none"
            />
          </div>

          {/* Audit Logs listings */}
          <div className="mt-4 space-y-2">
            {loading ? (
              <div className="py-8 text-center text-xs text-slate-400 font-mono">Retrieving database logs...</div>
            ) : currentAudits.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 font-mono">No logs match query criteria.</div>
            ) : (
              currentAudits.map((log) => (
                <div key={log.id} className="p-3 border border-slate-100 dark:border-slate-850 rounded-lg flex items-start gap-3 bg-slate-50/30 dark:bg-slate-950/20 text-xs font-mono">
                  <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-slate-200 dark:bg-slate-800 text-[9px] font-bold text-slate-700 dark:text-slate-300">
                    ID
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-bold text-indigo-650 dark:text-indigo-400 text-[11px]">{log.action}</span>
                      <span className="text-[10px] text-slate-400 font-light">{new Date(log.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-350 mt-1 font-sans text-xs break-words">{log.details}</p>
                    <div className="mt-1 flex gap-2 text-[10px] text-slate-400 font-light">
                      <span>Operator: {log.userName}</span>
                      <span>|</span>
                      <span>IP: {log.ipAddress}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Audit Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 pt-3 mt-4 dark:border-slate-800">
              <span className="text-[10px] font-mono text-slate-400">Page {currentPage} of {totalPages} ({filteredAudits.length} entries)</span>
              <div className="flex gap-1">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  className="rounded border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-500 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:hover:bg-slate-850 dark:text-slate-300"
                >
                  Previous
                </button>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  className="rounded border border-slate-200 px-2 py-1 text-[10px] font-semibold text-slate-500 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-800 dark:hover:bg-slate-850 dark:text-slate-300"
                >
                  Next
                </button>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* PROVISIONING MODAL DIALOG */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl border border-slate-200 dark:bg-slate-900 dark:border-slate-800 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h4 className="text-base font-bold text-slate-800 dark:text-white">Provision New SaaS Tenant Gym</h4>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-650 font-bold font-mono">×</button>
            </div>
            
            <form onSubmit={handleCreateTenant} className="mt-4 space-y-4 text-xs font-semibold text-left">
              
              <div className="bg-indigo-50/50 dark:bg-indigo-950/20 p-2.5 rounded-lg border border-indigo-100 dark:border-indigo-900/40 text-[11px] leading-4 text-slate-600 dark:text-slate-400 font-normal">
                ✍️ This wizard registers a distinct database namespace key, setups default pricing tiers, and provisions a Client Owner administrator account instantly.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-450 uppercase tracking-wide font-mono text-[10px]">Gym Brand Name*</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Capo Power House"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 py-2 px-3 text-xs dark:border-slate-805 dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-slate-450 uppercase tracking-wide font-mono text-[10px]">Subdomain/Db Key* (Letters/Numbers)</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. capo"
                    value={formData.subdomain}
                    onChange={(e) => setFormData({ ...formData, subdomain: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 py-2 px-3 text-xs dark:border-slate-805 dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-450 uppercase tracking-wide font-mono text-[10px]">Support Phone*</label>
                  <input
                    type="text"
                    required
                    placeholder="+1 (555) 123-4567"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 py-2 px-3 text-xs dark:border-slate-805 dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-450 uppercase tracking-wide font-mono text-[10px]">System Brand Email*</label>
                  <input
                    type="email"
                    required
                    placeholder="info@capo.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 py-2 px-3 text-xs dark:border-slate-805 dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-450 uppercase tracking-wide font-mono text-[10px]">Gym Address Locations*</label>
                <input
                  type="text"
                  required
                  placeholder="Street details, City, Postcode"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 py-2 px-3 text-xs dark:border-slate-805 dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-450 uppercase tracking-wide font-mono text-[10px]">SaaS Subscription Plan Type</label>
                  <select
                    value={formData.subscriptionPlan}
                    onChange={(e) => setFormData({ ...formData, subscriptionPlan: e.target.value as any })}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 px-3 text-xs dark:border-slate-805 dark:bg-slate-950 focus:outline-none font-bold"
                  >
                    <option value="Basic">Basic - 1 Gym Floor</option>
                    <option value="Premium">Premium - Multi-floor + Sauna</option>
                    <option value="Enterprise">Enterprise - Unlimited Networks</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-450 uppercase tracking-wide font-mono text-[10px]">Gym Owner Full Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Marcus Aurelius"
                    value={formData.ownerName}
                    onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 py-2 px-3 text-xs dark:border-slate-805 dark:bg-slate-950 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                <div>
                  <label className="text-indigo-600 uppercase tracking-wide font-mono text-[10px]">Gym Admin Signin Login*</label>
                  <input
                    type="email"
                    required
                    placeholder="owner.capo@gymlink.com"
                    value={formData.ownerEmail}
                    onChange={(e) => setFormData({ ...formData, ownerEmail: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-indigo-200 bg-slate-50 py-2 px-3 text-xs dark:border-indigo-950 dark:bg-slate-950 focus:outline-none font-mono focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="text-indigo-600 uppercase tracking-wide font-mono text-[10px]">Gym Admin Access Password*</label>
                  <input
                    type="password"
                    required
                    placeholder="e.g. capo123"
                    value={formData.ownerPassword}
                    onChange={(e) => setFormData({ ...formData, ownerPassword: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-indigo-200 bg-slate-50 py-2 px-3 text-xs dark:border-indigo-950 dark:bg-slate-950 focus:outline-none font-mono focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-850"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creatingTenant}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50"
                >
                  {creatingTenant ? "Cataloging Gym..." : "Confirm & Launch Tenant"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
