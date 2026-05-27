"use client";

import React from "react";
import { 
  Building2, Users, CreditCard, Calendar, Shield, Activity, 
  Settings, FileText, Fingerprint, Dumbbell, Award, HelpCircle, 
  BookOpen, Terminal
} from "lucide-react";
import { UserRole } from "@/lib/types";

interface SidebarProps {
  userRole: UserRole;
  currentTab: string;
  onChangeTab: (tab: string) => void;
  tenantName?: string;
}

export default function Sidebar({ userRole, currentTab, onChangeTab, tenantName }: SidebarProps) {
  
  // Define items per role
  const getSidebarItems = () => {
    switch (userRole) {
      case UserRole.SYS_ADMIN:
        return [
          { id: "dashboard", label: "SaaS Dashboard", icon: Shield },
          { id: "tenants", label: "Gym Clients (Tenants)", icon: Building2 },
          { id: "audit-logs", label: "Database Audit Logs", icon: Terminal },
          { id: "settings", label: "Global Settings", icon: Settings },
          { id: "docs", label: "SaaS Blueprint Hub", icon: BookOpen },
        ];
        
      case UserRole.CLIENT_ADMIN:
        return [
          { id: "dashboard", label: "Club Analytics", icon: Activity },
          { id: "members", label: "Gym Members", icon: Users },
          { id: "trainers", label: "Trainers & Staff", icon: Award },
          { id: "plans", label: "Membership Plans", icon: BookOpen },
          { id: "payments", label: "Payment tracking", icon: CreditCard },
          { id: "attendance", label: "Member Attendance", icon: Calendar },
          { id: "checkin-console", label: "Check-In Console (RFID)", icon: Fingerprint },
          { id: "docs", label: "SaaS Blueprint Hub", icon: BookOpen },
        ];
        
      case UserRole.TRAINER:
        return [
          { id: "dashboard", label: "Trainer Analytics", icon: Activity },
          { id: "members", label: "My Assigned Members", icon: Users },
          { id: "workout-plans", label: "Workout Worksheets", icon: Dumbbell },
          { id: "fitness-notes", label: "Coach Logs & Notes", icon: FileText },
          { id: "docs", label: "SaaS Blueprint Hub", icon: BookOpen },
        ];
        
      case UserRole.STAFF:
        return [
          { id: "dashboard", label: "Staff Analytics", icon: Activity },
          { id: "checkin-console", label: "Front Desk Console", icon: Fingerprint },
          { id: "members", label: "Scan Status Check", icon: Users },
          { id: "docs", label: "SaaS Blueprint Hub", icon: BookOpen },
        ];
        
      case UserRole.MEMBER:
        return [
          { id: "dashboard", label: "My Gym Pass", icon: Fingerprint },
          { id: "workout-plans", label: "My Workouts", icon: Dumbbell },
          { id: "attendance", label: "Entry History", icon: Calendar },
          { id: "payments", label: "Bills & Receipts", icon: CreditCard },
          { id: "docs", label: "SaaS Blueprint Hub", icon: BookOpen },
        ];
        
      default:
        return [];
    }
  };

  const navItems = getSidebarItems();

  return (
    <aside className="fixed inset-y-16 left-0 hidden w-64 border-r border-slate-200 bg-white pt-2 dark:border-slate-800 dark:bg-slate-950 lg:block transition-all shadow-sm">
      <div className="flex h-full flex-col justify-between p-4">
        
        {/* Navigation Menu Links */}
        <div className="space-y-1">
          <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 font-mono">
            Navigation Menu
          </div>
          <nav className="space-y-1 flex flex-col">
            {navItems.map((item) => {
              const IconComp = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onChangeTab(item.id)}
                  className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-semibold tracking-tight transition-all duration-150 ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-150 dark:bg-indigo-500 dark:shadow-none"
                      : "text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-900/60"
                  }`}
                >
                  <IconComp
                    className={`h-4.5 w-4.5 shrink-0 transition-transform group-hover:scale-105 ${
                      isActive ? "text-white" : "text-slate-400 dark:text-slate-505 group-hover:text-indigo-500"
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Client Label footer context */}
        <div className="border-t border-slate-100 p-3 text-center dark:border-slate-800 font-mono text-[9px] text-slate-400">
          <span>{tenantName || "GymLink Global Cloud Server"}</span>
          <br />
          <span>v1.0.0-PROD</span>
        </div>

      </div>
    </aside>
  );
}
