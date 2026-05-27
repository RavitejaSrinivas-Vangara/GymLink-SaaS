"use client";

import React, { useState } from "react";
import { Bell, Sun, Moon, LogOut, Shield, Award, Dumbbell, Clock } from "lucide-react";
import { User, Tenant, Notification } from "@/lib/types";

interface NavbarProps {
  user: User;
  tenant: Tenant | null;
  notifications: Notification[];
  onLogout: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onClearNotifications: () => void;
  activeRoleLabel: string;
}

export default function Navbar({
  user,
  tenant,
  notifications,
  onLogout,
  darkMode,
  onToggleDarkMode,
  onClearNotifications,
  activeRoleLabel
}: NavbarProps) {
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-slate-950/95">
      <div className="flex h-16 items-center justify-between px-6">
        
        {/* Left Section: Branding */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-200 dark:bg-indigo-500 dark:shadow-none animate-pulse">
            <Dumbbell className="h-5 w-5" />
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-slate-900 dark:text-white uppercase">
              GymLink <span className="text-indigo-600 dark:text-indigo-400">SaaS</span>
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="inline-flex items-center rounded-sm bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300 font-mono">
                {tenant ? `TENANT: ${tenant.name.toUpperCase()}` : "GLOBAL LANDLORD WORKSPACE"}
              </span>
              <span className="inline-flex items-center gap-0.5 rounded-sm bg-indigo-50 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300">
                <Shield className="h-2.5 w-2.5" />
                {activeRoleLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Right Section: Actions */}
        <div className="flex items-center gap-4">
          
          {/* Simulation Time indicator */}
          <div className="hidden md:flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400 font-mono bg-slate-50 border border-slate-200 dark:bg-slate-900 dark:border-slate-800 px-2.5 py-1 rounded-lg">
            <Clock className="h-3.5 w-3.5 text-indigo-500" />
            <span>UTC 2026-05-27</span>
          </div>

          {/* Theme Toggle */}
          <button
            onClick={onToggleDarkMode}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 bg-white hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 transition-all shadow-sm"
            title="Toggle theme"
          >
            {darkMode ? <Sun className="h-4.5 w-4.5 text-amber-500" /> : <Moon className="h-4.5 w-4.5" />}
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifDropdown(!showNotifDropdown)}
              className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 bg-white hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 transition-all shadow-sm"
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white leading-none">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notification panels */}
            {showNotifDropdown && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                  <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">Notifications</h4>
                  {unreadCount > 0 && (
                    <button
                      onClick={() => {
                        onClearNotifications();
                        setShowNotifDropdown(false);
                      }}
                      className="text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                    >
                      Dismiss all
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto mt-1 flex flex-col gap-1">
                  {notifications.length === 0 ? (
                    <div className="py-8 text-center text-xs text-slate-400">
                      No active notifications.
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        className={`rounded-lg p-2.5 text-left text-xs transition-colors ${
                          notif.isRead 
                            ? "bg-transparent text-slate-500" 
                            : "bg-indigo-50/50 dark:bg-indigo-950/20 text-slate-800 dark:text-slate-200"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {notif.title}
                          </span>
                          <span className="text-[9px] text-slate-400 font-mono">
                            {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{notif.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile */}
          <div className="flex items-center gap-2.5 border-l border-slate-200 pl-4 dark:border-slate-800">
            <img
              src={user.avatarUrl || `https://picsum.photos/seed/${user.id}/80/80`}
              alt={user.fullName}
              className="h-9 w-9 rounded-full border-2 border-indigo-100 object-cover dark:border-indigo-900"
            />
            <div className="hidden lg:block text-left">
              <div className="text-xs font-bold text-slate-900 dark:text-white leading-3">{user.fullName}</div>
              <span className="text-[10px] font-mono font-medium text-indigo-600 dark:text-indigo-400">
                {user.role}
              </span>
            </div>
            
            <button
              onClick={onLogout}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-transparent text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white transition-all ml-1.5"
              title="Logout session"
            >
              <LogOut className="h-4 w-4 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400" />
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}
