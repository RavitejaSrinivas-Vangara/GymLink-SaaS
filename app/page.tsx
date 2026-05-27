"use client";

import React, { useState, useEffect } from "react";
import { Dumbbell, Shield, User, Lock, Award, Key, Terminal, Code, BookOpen, LogOut, Sun, Moon } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import SsaDocHub from "@/components/docs/SsaDocHub";
import SystemAdminDashboard from "@/components/dashboard/SystemAdminDashboard";
import ClientAdminDashboard from "@/components/dashboard/ClientAdminDashboard";
import TrainerDashboard from "@/components/dashboard/TrainerDashboard";
import MemberDashboard from "@/components/dashboard/MemberDashboard";
import StaffDashboard from "@/components/dashboard/StaffDashboard";
import { UserRole, Tenant, User as UserType, Notification } from "@/lib/types";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserType | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  
  // Active Navigation tab inside the dashboard workspace
  const [currentTab, setCurrentTab] = useState("dashboard");

  // Login form entry states
  const [emailInput, setEmailInput] = useState("admin@gymlink.com");
  const [passInput, setPassInput] = useState("admin123");
  const [subdomainInput, setSubdomainInput] = useState("");
  const [loginError, setLoginError] = useState("");
  const [authenticating, setAuthenticating] = useState(false);

  // Load configuration details
  useEffect(() => {
    // Sync dark mode style attribute
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);

  const fetchNotifications = React.useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/notifications?userId=${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (e) {
      console.error(e);
    }
  }, [user]);

  // Load In-App notification alerts corresponding to authenticated user ID
  useEffect(() => {
    if (isAuthenticated && user) {
      const timer = setTimeout(() => {
        fetchNotifications();
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [isAuthenticated, user, fetchNotifications]);

  const handleAddNotificationInUI = (title: string, message: string, type: string) => {
    if (!user) return;
    const newNotif: Notification = {
      id: `ui-notif-${Date.now()}`,
      tenantId: user.tenantId,
      userId: user.id,
      title,
      message,
      isRead: false,
      type: type as any,
      createdAt: new Date().toISOString()
    };
    setNotifications((prev) => [newNotif, ...prev]);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");
    setAuthenticating(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: emailInput,
          password: passInput,
          subdomain: subdomainInput
        })
      });

      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "Login connection failed.");
        setAuthenticating(false);
        return;
      }

      // Set user session State
      setIsAuthenticated(true);
      setUser(data.user);
      setTenant(data.tenant);
      setCurrentTab("dashboard");
    } catch (err) {
      setLoginError("Could not connect to the authentication server.");
    } finally {
      setAuthenticating(false);
    }
  };

  // Immediate Quick Role switcher utility (Playground helper)
  const handlePlaygroundSign = async (email: string, pass: string) => {
    setEmailInput(email);
    setPassInput(pass);
    setLoginError("");
    setAuthenticating(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: pass })
      });
      const data = await res.json();
      if (res.ok) {
        setIsAuthenticated(true);
        setUser(data.user);
        setTenant(data.tenant);
        setCurrentTab("dashboard");
      } else {
        setLoginError(data.error);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setAuthenticating(false);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUser(null);
    setTenant(null);
    setNotifications([]);
    setEmailInput("");
    setPassInput("");
  };

  const handleClearAllNotifications = async () => {
    if (!user) return;
    try {
      await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markAllRead: true, userId: user.id })
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-150 ${darkMode ? "dark bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"}`}>
      
      {/* 1. LOGIN & SEED DATA PLAYGROUND LAYOUT */}
      {!isAuthenticated ? (
        <div className="flex min-h-screen flex-col lg:flex-row relative">
          
          {/* Left panel: Info Hub & Seed Creds Assistant */}
          <div className="flex-1 bg-slate-900 px-6 py-12 text-white flex flex-col justify-between lg:px-12 relative overflow-hidden dark:bg-slate-950">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/40 via-indigo-950/20 to-transparent"></div>
            
            {/* SaaS Banner */}
            <div className="relative z-10 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 shadow text-white font-black animate-pulse">
                <Dumbbell className="h-5 w-5" />
              </div>
              <span className="text-lg font-bold tracking-tight uppercase">
                GymLink <span className="text-indigo-400">SaaS</span>
              </span>
            </div>

            <div className="relative z-10 my-8 lg:my-0">
              <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl antialiased">
                Multi-Tenant Enterprise Gym Management Matrix
              </h1>
              <p className="mt-4 text-sm text-slate-350 max-w-lg leading-relaxed">
                A highly secure, role-segregated dashboard catering to global wellness chains. This platform demonstrates perfect multitenancy isolation, persistent ledgers, check-in telemetry, and workout classes templates.
              </p>
            </div>

            {/* Simulated Accounts quick switcher wizard */}
            <div className="relative z-10 p-5 rounded-xl border border-slate-800 bg-slate-950/65 backdrop-blur-sm shadow text-left space-y-3 max-w-xl">
              <div className="flex items-center gap-2 text-indigo-400 font-bold font-mono text-xs uppercase tracking-wider">
                <Terminal className="h-4 w-4" />
                <span>Simulation Roster Access Desk</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-snug">
                Click any pre-seeded tenant login template below to instantly load their role profile workspace context.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                
                <button
                  type="button"
                  onClick={() => handlePlaygroundSign("admin@gymlink.com", "admin123")}
                  className="flex items-center gap-2 p-2 rounded-lg bg-slate-800 hover:bg-slate-750 border border-slate-700 text-left transition-all"
                >
                  <div className="h-6 w-6 shrink-0 bg-indigo-600 rounded flex items-center justify-center text-[10px] font-bold">SA</div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold truncate text-indigo-300">System Admin</div>
                    <div className="text-[9px] text-slate-450 truncate">Global Landlord profile</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handlePlaygroundSign("owner.capo@gymlink.com", "capo123")}
                  className="flex items-center gap-2 p-2 rounded-lg bg-slate-800 hover:bg-slate-755 border border-slate-700 text-left transition-all"
                >
                  <div className="h-6 w-6 shrink-0 bg-emerald-600 rounded flex items-center justify-center text-[10px] font-bold">CA</div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold truncate text-emerald-300">Capo Owner (Client Admin)</div>
                    <div className="text-[9px] text-slate-450 truncate">Isolated gym administrator</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handlePlaygroundSign("bob@capo.com", "trainer123")}
                  className="flex items-center gap-2 p-2 rounded-lg bg-slate-800 hover:bg-slate-755 border border-slate-700 text-left transition-all"
                >
                  <div className="h-6 w-6 shrink-0 bg-orange-65 bg-orange-600 rounded flex items-center justify-center text-[10px] font-bold">TC</div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold truncate text-orange-300">Trainer Bob (Coach)</div>
                    <div className="text-[9px] text-slate-450 truncate">Assigned workout scheduler</div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handlePlaygroundSign("john@gmail.com", "member123")}
                  className="flex items-center gap-2 p-2 rounded-lg bg-slate-800 hover:bg-slate-755 border border-slate-700 text-left transition-all"
                >
                  <div className="h-6 w-6 shrink-0 bg-purple-65 bg-purple-600 rounded flex items-center justify-center text-[10px] font-bold">MEM</div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold truncate text-purple-300">John Doe (Member)</div>
                    <div className="text-[9px] text-slate-450 truncate">Pass & Workout sheet view</div>
                  </div>
                </button>

              </div>
              <div className="text-[9px] text-center text-slate-500 font-mono">
                Simulation key bypass active | Date: UTC 2026-05-27
              </div>
            </div>

            <span className="relative z-10 text-[10px] text-slate-500 font-mono">
              GymLink Ltd © 2026 SaaS Platform. All privileges restricted.
            </span>
          </div>

          {/* Right panel: Standard Login Form box */}
          <div className="flex-1 bg-white p-6 md:p-12 flex flex-col justify-center dark:bg-slate-900 transition-colors">
            <div className="w-full max-w-md mx-auto my-auto space-y-6 text-left">
              <div>
                <h2 className="text-xl font-bold font-sans tracking-tight text-slate-850 dark:text-white uppercase leading-none">
                  Authorize Credentials
                </h2>
                <p className="mt-1 text-xs text-slate-500">Sign in to claim your tenant subdomain workspace shard.</p>
              </div>

              {loginError && (
                <div className="p-3 rounded-lg border border-rose-200 bg-rose-50 text-xs font-semibold text-rose-700 dark:bg-rose-950/20 dark:border-rose-900 dark:text-rose-450 flex items-center gap-2 animate-shake">
                  <Shield className="h-4.5 w-4.5 shrink-0" />
                  <span>{loginError}</span>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4 text-xs font-semibold">
                
                <div>
                  <label className="text-slate-450 uppercase tracking-widest font-mono text-[9.5px]">Subdomain Namespace (Optional for Sys)</label>
                  <input
                    type="text"
                    placeholder="e.g. capo"
                    value={subdomainInput}
                    onChange={(e) => setSubdomainInput(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-202 py-2.5 px-3.5 text-xs dark:bg-slate-950 font-mono"
                  />
                </div>

                <div>
                  <label className="text-slate-450 uppercase tracking-widest font-mono text-[9.5px]">Email Address or Username*</label>
                  <div className="relative mt-1.5">
                    <User className="absolute top-3 left-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. owner.capo@gymlink.com"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full rounded-lg border border-slate-202 py-2.5 pl-10 pr-3 text-xs dark:bg-slate-950 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-slate-450 uppercase tracking-widest font-mono text-[9.5px]">Access Security Password*</label>
                  <div className="relative mt-1.5">
                    <Lock className="absolute top-3 left-3 h-4 w-4 text-slate-400" />
                    <input
                      type="password"
                      required
                      placeholder="Enter password"
                      value={passInput}
                      onChange={(e) => setPassInput(e.target.value)}
                      className="w-full rounded-lg border border-slate-202 py-2.5 pl-10 pr-3 text-xs dark:bg-slate-950 font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={authenticating}
                  className="w-full rounded-lg bg-indigo-600 py-3 text-xs font-bold text-white shadow-md shadow-indigo-100 hover:bg-indigo-505 dark:shadow-none hover:bg-indigo-505 transition-colors mt-2"
                >
                  {authenticating ? "Verifying Keys..." : "Authorize Workspace"}
                </button>

              </form>
            </div>
            
            {/* Quick theme controller link on login */}
            <div className="mt-8 flex justify-end">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="text-xs font-mono font-bold text-slate-405 flex items-center gap-1 hover:underline"
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                <span>Toggle Design Theme</span>
              </button>
            </div>

          </div>

        </div>
      ) : (
        
        // 2. AUTHENTICATED CORPORATE WORKSPACE
        <div className="flex min-h-screen flex-col">
          
          {/* Top header navigation */}
          {user && (
            <Navbar
              user={user}
              tenant={tenant}
              notifications={notifications}
              onLogout={handleLogout}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode(!darkMode)}
              onClearNotifications={handleClearAllNotifications}
              activeRoleLabel={user.role}
            />
          )}

          {/* Central Workspace view container */}
          <div className="flex flex-1 pt-1">
            
            {/* Side Navigator */}
            {user && (
              <Sidebar
                userRole={user.role}
                currentTab={currentTab}
                onChangeTab={(tab) => setCurrentTab(tab)}
                tenantName={tenant?.name}
              />
            )}

            {/* Primary scrolling workspace pane */}
            <main className="flex-1 px-6 py-8 lg:pl-72 focus:outline-none overflow-y-auto">
              
              {/* TAB-ROUTING GATE */}
              {currentTab === "dashboard" && (
                <>
                  {user?.role === UserRole.SYS_ADMIN && (
                    <SystemAdminDashboard 
                      onAddNotification={handleAddNotificationInUI} 
                      userId={user.id} 
                    />
                  )}

                  {user?.role === UserRole.CLIENT_ADMIN && tenant && (
                    <ClientAdminDashboard
                      tenant={tenant}
                      user={user}
                      onAddNotification={handleAddNotificationInUI}
                    />
                  )}

                  {user?.role === UserRole.TRAINER && tenant && (
                    <TrainerDashboard
                      tenant={tenant}
                      user={user}
                      onAddNotification={handleAddNotificationInUI}
                    />
                  )}

                  {user?.role === UserRole.STAFF && tenant && (
                    <StaffDashboard
                      tenant={tenant}
                      user={user}
                      onAddNotification={handleAddNotificationInUI}
                    />
                  )}

                  {user?.role === UserRole.MEMBER && tenant && (
                    <MemberDashboard
                      tenant={tenant}
                      user={user}
                    />
                  )}
                </>
              )}

              {currentTab === "tenants" && user?.role === UserRole.SYS_ADMIN && (
                <SystemAdminDashboard 
                  onAddNotification={handleAddNotificationInUI} 
                  userId={user.id} 
                />
              )}

              {currentTab === "audit-logs" && user?.role === UserRole.SYS_ADMIN && (
                <SystemAdminDashboard 
                  onAddNotification={handleAddNotificationInUI} 
                  userId={user.id} 
                />
              )}

              {currentTab === "settings" && user?.role === UserRole.SYS_ADMIN && (
                <SystemAdminDashboard 
                  onAddNotification={handleAddNotificationInUI} 
                  userId={user.id} 
                />
              )}

              {/* CLIENT-ADMIN DOCKING tabs */}
              {currentTab === "members" && user?.role === UserRole.CLIENT_ADMIN && tenant && (
                <ClientAdminDashboard tenant={tenant} user={user} onAddNotification={handleAddNotificationInUI} />
              )}
              {currentTab === "trainers" && user?.role === UserRole.CLIENT_ADMIN && tenant && (
                <ClientAdminDashboard tenant={tenant} user={user} onAddNotification={handleAddNotificationInUI} />
              )}
              {currentTab === "plans" && user?.role === UserRole.CLIENT_ADMIN && tenant && (
                <ClientAdminDashboard tenant={tenant} user={user} onAddNotification={handleAddNotificationInUI} />
              )}
              {currentTab === "payments" && user?.role === UserRole.CLIENT_ADMIN && tenant && (
                <ClientAdminDashboard tenant={tenant} user={user} onAddNotification={handleAddNotificationInUI} />
              )}
              {currentTab === "attendance" && user?.role === UserRole.CLIENT_ADMIN && tenant && (
                <ClientAdminDashboard tenant={tenant} user={user} onAddNotification={handleAddNotificationInUI} />
              )}
              {currentTab === "checkin-console" && user?.role === UserRole.CLIENT_ADMIN && tenant && (
                <ClientAdminDashboard tenant={tenant} user={user} onAddNotification={handleAddNotificationInUI} />
              )}

              {/* TRAINER tabs */}
              {currentTab === "workout-plans" && user?.role === UserRole.TRAINER && tenant && (
                <TrainerDashboard tenant={tenant} user={user} onAddNotification={handleAddNotificationInUI} />
              )}
              {currentTab === "fitness-notes" && user?.role === UserRole.TRAINER && tenant && (
                <TrainerDashboard tenant={tenant} user={user} onAddNotification={handleAddNotificationInUI} />
              )}

              {/* STAFF/CONCIERGE tabs */}
              {currentTab === "checkin-console" && user?.role === UserRole.STAFF && tenant && (
                <StaffDashboard tenant={tenant} user={user} onAddNotification={handleAddNotificationInUI} />
              )}

              {/* MEMBER personal panel tabs */}
              {currentTab === "workout-plans" && user?.role === UserRole.MEMBER && tenant && (
                <MemberDashboard tenant={tenant} user={user} />
              )}
              {currentTab === "attendance" && user?.role === UserRole.MEMBER && tenant && (
                <MemberDashboard tenant={tenant} user={user} />
              )}
              {currentTab === "payments" && user?.role === UserRole.MEMBER && tenant && (
                <MemberDashboard tenant={tenant} user={user} />
              )}

              {/* INTERACTIVE DOCUMENTATION BLUEPRINT PLAYGROUND HUB */}
              {currentTab === "docs" && (
                <SsaDocHub />
              )}

            </main>
          </div>

        </div>
      )}

    </div>
  );
}
