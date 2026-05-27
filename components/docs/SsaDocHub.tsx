"use client";

import React, { useState } from "react";
import { Database, Code, BookOpen, Layers, Terminal, Server, FileText } from "lucide-react";

export default function SsaDocHub() {
  const [activeSubTab, setActiveSubTab] = useState("er");

  const docTabs = [
    { id: "er", label: "Relational ER Diagram", icon: Database },
    { id: "api-flow", label: "API Flow Diagram", icon: Code },
    { id: "tenant-arch", label: "Multi-Tenant Architecture", icon: Layers },
    { id: "docker", label: "Docker & Containerization", icon: Terminal },
    { id: "deployment", label: "Deployment Steps", icon: Server },
  ];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 transition-colors">
      
      {/* Title */}
      <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
        <h2 className="text-xl font-bold font-sans tracking-tight text-slate-800 dark:text-white">
          Enterprise Blueprint & Architecture Playground
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Interactive system engineering specs, Docker container scripts, database models, and API definitions.
        </p>
      </div>

      {/* Docs Tabs Navigation */}
      <div className="flex flex-wrap gap-2 mt-4 border-b border-slate-100 pb-3 dark:border-slate-800">
        {docTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
                isActive
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950"
                  : "text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/50"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Subtab Contents */}
      <div className="mt-6 text-left">
        
        {/* TAB 1: ER DIAGRAM */}
        {activeSubTab === "er" && (
          <div className="space-y-6">
            <div className="bg-indigo-50/50 dark:bg-indigo-950/20 p-4 rounded-xl border border-indigo-100 dark:border-indigo-900/40">
              <h3 className="text-sm font-bold text-indigo-950 dark:text-indigo-300 uppercase tracking-widest font-mono">
                Multi-Tenant Relational Entity Schema
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                Data containment is isolated via <code>tenantId</code> keys indexed throughout the relational tree, guaranteeing absolute cross-gym privacy.
              </p>
            </div>

            {/* Visual Schema Relations Panel */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              
              {/* Tenant Table Box */}
              <div className="border border-indigo-200 dark:border-indigo-900 rounded-xl bg-slate-50/70 dark:bg-slate-900/70 p-4 font-mono text-xs">
                <div className="flex items-center justify-between font-bold text-indigo-700 dark:text-indigo-400 border-b border-indigo-100 dark:border-indigo-900 pb-1.5">
                  <span>Tenants / GymClients</span>
                  <span className="text-[10px] bg-indigo-50 text-indigo-600 px-1 py-0.2 rounded dark:bg-indigo-950">PK: id</span>
                </div>
                <div className="mt-2 space-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                  <div>🔐 id: <span className="text-indigo-500">VARCHAR(50)</span> [PK]</div>
                  <div>🏢 name: <span className="text-slate-500">VARCHAR(100)</span></div>
                  <div>🌐 subdomain: <span className="text-slate-500">VARCHAR(30) UNIQUE</span></div>
                  <div>📍 address: <span className="text-slate-500">TEXT</span></div>
                  <div>📞 phone: <span className="text-slate-500">VARCHAR(25)</span></div>
                  <div>📧 email: <span className="text-slate-500">VARCHAR(100)</span></div>
                  <div>📶 status: <span className="text-emerald-500">VARCHAR(15)</span> [Active/Inactive]</div>
                  <div>💰 planType: <span className="text-slate-500">VARCHAR(20)</span></div>
                </div>
              </div>

              {/* Users Table Box */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/70 dark:bg-slate-900/70 p-4 font-mono text-xs">
                <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200 border-b border-slate-200 dark:border-slate-800 pb-1.5">
                  <span>Users (RBAC Core)</span>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-1 py-0.2 rounded dark:bg-slate-800 dark:text-slate-300">PK: id</span>
                </div>
                <div className="mt-2 space-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                  <div>🔐 id: <span className="text-indigo-500">VARCHAR(50)</span> [PK]</div>
                  <div>🔑 tenantId: <span className="text-purple-500">VARCHAR(50)</span> [FK to Tenant.id, NULLable]</div>
                  <div>👤 username: <span className="text-slate-500">VARCHAR(50) UNIQUE</span></div>
                  <div>🛡️ role: <span className="text-indigo-500">VARCHAR(30)</span> [RBAC Enum]</div>
                  <div>📧 email: <span className="text-slate-500">VARCHAR(100) UNIQUE</span></div>
                  <div>💬 passwordHash: <span className="text-slate-500">CHAR(60)</span></div>
                  <div>💪 fullName: <span className="text-slate-500">VARCHAR(100)</span></div>
                  <div>📱 phone: <span className="text-slate-500">VARCHAR(25)</span></div>
                  <div>📶 status: <span className="text-emerald-500">VARCHAR(15)</span> [Active/Inactive]</div>
                </div>
              </div>

              {/* Member Profiles Table Box */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/70 dark:bg-slate-900/70 p-4 font-mono text-xs">
                <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200 border-b border-slate-200 dark:border-slate-800 pb-1.5">
                  <span>MemberProfiles</span>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-1 py-0.2 rounded dark:bg-slate-800 dark:text-slate-300">PK: userId</span>
                </div>
                <div className="mt-2 space-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                  <div>🔐 userId: <span className="text-indigo-500">VARCHAR(50)</span> [PK / FK to User.id]</div>
                  <div>🔑 tenantId: <span className="text-purple-500">VARCHAR(50)</span> [FK to Tenant.id]</div>
                  <div>🏷️ membershipPlanId: <span className="text-purple-500">VARCHAR(50)</span> [FK to Plan.id]</div>
                  <div>🟢 membershipStatus: <span className="text-slate-500">VARCHAR(20)</span> [Active/Expired]</div>
                  <div>📅 startDate: <span className="text-slate-500">DATE</span></div>
                  <div>📅 endDate: <span className="text-slate-500">DATE</span></div>
                  <div>🏋️ assignedTrainerId: <span className="text-purple-500">VARCHAR(50)</span> [FK to User.id, NULLable]</div>
                  <div>🎯 fitnessGoals: <span className="text-slate-500">TEXT[]</span></div>
                </div>
              </div>

              {/* Membership Plans Table Box */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/70 dark:bg-slate-900/70 p-4 font-mono text-xs">
                <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200 border-b border-slate-200 dark:border-slate-800 pb-1.5">
                  <span>MembershipPlans</span>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-1 py-0.2 rounded dark:bg-slate-800 dark:text-slate-300">PK: id</span>
                </div>
                <div className="mt-2 space-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                  <div>🔐 id: <span className="text-indigo-500">VARCHAR(50)</span> [PK]</div>
                  <div>🔑 tenantId: <span className="text-purple-500">VARCHAR(50)</span> [FK to Tenant.id]</div>
                  <div>🏷️ name: <span className="text-slate-500">VARCHAR(50)</span></div>
                  <div>⏳ durationMonths: <span className="text-slate-500">INT</span></div>
                  <div>💰 price: <span className="text-emerald-500">DECIMAL(10,2)</span></div>
                  <div>💎 features: <span className="text-slate-500">TEXT[]</span></div>
                  <div>📶 status: <span className="text-emerald-500">VARCHAR(15)</span> [Active/Inactive]</div>
                </div>
              </div>

              {/* Attendance Table Box */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/70 dark:bg-slate-900/70 p-4 font-mono text-xs">
                <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200 border-b border-slate-200 dark:border-slate-800 pb-1.5">
                  <span>AttendanceLogs</span>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-1 py-0.2 rounded dark:bg-slate-800 dark:text-slate-300">PK: id</span>
                </div>
                <div className="mt-2 space-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                  <div>🔐 id: <span className="text-indigo-505">VARCHAR(50)</span> [PK]</div>
                  <div>🔑 tenantId: <span className="text-purple-500">VARCHAR(50)</span> [FK to Tenant.id]</div>
                  <div>👤 memberId: <span className="text-purple-500">VARCHAR(50)</span> [FK to User.id]</div>
                  <div>🕒 checkInTime: <span className="text-slate-500">TIMESTAMP</span></div>
                  <div>🕒 checkOutTime: <span className="text-slate-500">TIMESTAMP NULLABLE</span></div>
                  <div>📟 deviceType: <span className="text-slate-500">VARCHAR(40)</span></div>
                </div>
              </div>

              {/* Payments Table Box */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/70 dark:bg-slate-900/70 p-4 font-mono text-xs">
                <div className="flex items-center justify-between font-bold text-slate-800 dark:text-slate-200 border-b border-slate-200 dark:border-slate-800 pb-1.5">
                  <span>Payments</span>
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-1 py-0.2 rounded dark:bg-slate-800 dark:text-slate-300">PK: id</span>
                </div>
                <div className="mt-2 space-y-1 text-[11px] text-slate-700 dark:text-slate-300">
                  <div>🔐 id: <span className="text-indigo-505">VARCHAR(50)</span> [PK]</div>
                  <div>🔑 tenantId: <span className="text-purple-500">VARCHAR(50)</span> [FK to Tenant.id]</div>
                  <div>👤 memberId: <span className="text-purple-500">VARCHAR(50)</span> [FK to User.id]</div>
                  <div>💰 amount: <span className="text-emerald-500">DECIMAL(10,2)</span></div>
                  <div>💵 paymentMethod: <span className="text-slate-500">VARCHAR(30)</span></div>
                  <div>📶 status: <span className="text-emerald-500">VARCHAR(15)</span> [Success/Pending/Failed]</div>
                  <div>📅 billingCycle: <span className="text-slate-500">VARCHAR(25)</span></div>
                </div>
              </div>

            </div>

            {/* ASCII Schema Relationships chart */}
            <div className="p-4 bg-slate-950 dark:bg-slate-950 rounded-xl text-left border border-slate-800 font-mono text-[11px] text-indigo-400 overflow-x-auto select-all">
              {`        [System Admin Scope]
                     |
         +===========v===========+
         |     Tenants (SaaS)    |----------------------------------+
         +=======================+                                  |
            | (1)           | (1)                                   | (1)
            |               |                                       |
    (many)  v               v (many)                       (many)   v
+---------------+   +-------------------+              +------------------+
|     Users     |   |  MembershipPlans  |              |  AttendanceLogs  |
+---------------+   +-------------------+              +------------------+
    | (1)                   | (1)                                   | (1)
    |                       |                                       |
    v (1)                   v (many)                       (many)   v
+---------------+   +-------------------+              +------------------+
| MemberProfile |   | Payments (Ledger) |              |  WorkoutPlans    |
+---------------+   +-------------------+              +------------------+`}
            </div>
          </div>
        )}

        {/* TAB 2: API FLOWS */}
        {activeSubTab === "api-flow" && (
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-750 dark:text-slate-300 uppercase tracking-wider font-mono">
              GymLink HTTP Rest API Gateway (Next.js Handlers)
            </h4>
            <p className="text-xs text-slate-500">All requests carry simulated JWT session tokens. Non-admin roles are blockgraded under RBAC checks.</p>
            
            <div className="space-y-3.5 mt-4">
              
              {/* Route 1 */}
              <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-900/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-[10px] font-bold bg-indigo-600 text-white px-2 py-0.5 rounded leading-none">POST</span>
                    <span className="text-xs text-slate-850 dark:text-slate-100 font-bold">/api/auth/login</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">Authenticates email/username. Generates authorization token + loads client scope context.</p>
                </div>
                <div className="text-[10px] text-slate-400 bg-slate-850 text-slate-300 px-2.5 py-1.5 rounded text-left leading-4 md:w-80 overflow-x-auto font-mono">
                  Payload: <code className="text-indigo-400">{"{ email, password }"}</code>
                  <div className="mt-1">Response: JWT Token + Tenant scope object</div>
                </div>
              </div>

              {/* Route 2 */}
              <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-900/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded leading-none">GET</span>
                    <span className="text-xs text-slate-850 dark:text-slate-100 font-bold">/api/tenants</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">Retrieves all registered client tenants (gyms) globally. Authorized for SysAdmin only.</p>
                </div>
                <div className="text-[10px] text-slate-400 bg-slate-850 text-slate-300 px-2.5 py-1.5 rounded text-left leading-4 md:w-80 font-mono">
                  Url Param: <code className="text-amber-400">?none</code>
                  <div className="mt-1">Response: Array of Tenant schemas</div>
                </div>
              </div>

              {/* Route 3 */}
              <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-900/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-[10px] font-bold bg-indigo-600 text-white px-2 py-0.5 rounded leading-none">POST</span>
                    <span className="text-xs text-slate-850 dark:text-slate-100 font-bold">/api/tenants</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">Provisions a new Gym client (tenant), registers Client Owner User, generates 2 standard plans.</p>
                </div>
                <div className="text-[10px] text-slate-400 bg-slate-850 text-slate-300 px-2.5 py-1.5 rounded text-left leading-4 md:w-80 font-mono">
                  Payload: <code className="text-indigo-400">{"{ name, subdomain, ownerEmail }"}</code>
                </div>
              </div>

              {/* Route 4 */}
              <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-900/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded leading-none">GET</span>
                    <span className="text-xs text-slate-850 dark:text-slate-100 font-bold">/api/users</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">Lists tenant-isolated Users (Trainers, Members, Staff) depending on query parameter.</p>
                </div>
                <div className="text-[10px] text-slate-400 bg-slate-850 text-slate-300 px-2.5 py-1.5 rounded text-left leading-4 md:w-80 font-mono">
                  Query: <code className="text-amber-400">?tenantId=X&role=Member</code>
                </div>
              </div>

              {/* Route 5 */}
              <div className="p-3 border border-slate-200 dark:border-slate-800 rounded-lg bg-slate-50/50 dark:bg-slate-900/50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="text-[10px] font-bold bg-indigo-600 text-white px-2 py-0.5 rounded leading-none">POST</span>
                    <span className="text-xs text-slate-850 dark:text-slate-100 font-bold">/api/attendance</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">Check-in member. Alternates between Check-in and out if requested consecutively on same calendar date.</p>
                </div>
                <div className="text-[10px] text-slate-400 bg-slate-850 text-slate-300 px-2.5 py-1.5 rounded text-left leading-4 md:w-80 font-mono">
                  Payload: <code className="text-indigo-400">{"{ tenantId, memberId, deviceType }"}</code>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 3: TENANT ARCHITECTURE */}
        {activeSubTab === "tenant-arch" && (
          <div className="space-y-4">
            <h4 className="text-md font-bold text-slate-850 dark:text-white font-sans tracking-tight">
              SaaS Multi-Tenant Database Topology Choices
            </h4>
            <p className="text-xs text-slate-500">
              For fitness enterprises, picking the right tenant isolation balance minimizes subscription overhead while upholding compliance.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              
              <div className="p-4 border border-indigo-100 dark:border-indigo-900/40 bg-indigo-50/25 dark:bg-indigo-950/10 rounded-xl text-xs">
                <div className="flex items-center gap-2 font-bold text-indigo-700 dark:text-indigo-400">
                  <Layers className="h-4 w-4" />
                  <span>Option A: Shared Database, Logical Isolation (Implemented)</span>
                </div>
                <p className="mt-2 text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                  All gym clients and users share a unified PostgreSQL database shard. Tenants are segregated using a indexed <code>tenantId</code> discriminator column on every row.
                </p>
                <div className="mt-3 text-[10px] text-indigo-600 font-mono font-bold uppercase tracking-wider">
                  Pros: 🟢 Hyper-scalable, instantly provisioned, low database hosting footprints.
                  <br />
                  Cons: ⚠️ Requires strict SQL query filters (<code>WHERE tenant_id = X</code>) in backend services.
                </div>
              </div>

              <div className="p-4 border border-purple-100 dark:border-purple-900/40 bg-purple-50/25 dark:bg-purple-950/10 rounded-xl text-xs">
                <div className="flex items-center gap-2 font-bold text-purple-700 dark:text-purple-400">
                  <Database className="h-4 w-4" />
                  <span>Option B: Separate Schema per-Tenant (Enterprise Upgrade)</span>
                </div>
                <p className="mt-2 text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                  Each gym client has their own isolated Postgres schema room inside the same server (e.g. <code>capo.members</code> vs <code>fitzone.members</code>).
                </p>
                <div className="mt-3 text-[10px] text-purple-600 font-mono font-bold uppercase tracking-wider">
                  Pros: 🟢 Total table-level segregation, easier schema custom migrations.
                  <br />
                  Cons: ⚠️ Higher connection counts and maintenance overhead.
                </div>
              </div>

            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl mt-4">
              <h5 className="font-bold text-xs text-slate-800 dark:text-slate-200 uppercase tracking-widest font-mono">Row-Level Security (RLS) Query Segregation (Postgres Example)</h5>
              <p className="text-[11px] text-slate-500 mt-1">Our Next.js handlers simulation acts precisely like a secure PostgreSQL engine configured with RLS rules:</p>
              <pre className="mt-2 text-[10px] text-slate-300 bg-slate-950 p-3 rounded-lg overflow-x-auto font-mono text-indigo-400 select-all">
{`-- Enable Row Level Security on Gym Core Tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Create Tenant Separation Access Rule Policy
CREATE POLICY gym_tenant_isolation_policy ON users
    FOR ALL
    USING (tenant_id = current_setting('app.current_tenant_id', true));

-- Connect with tenant credentials in application connections
SET LOCAL app.current_tenant_id = 'tenant-capo';
SELECT * FROM users; -- System automatically filters down to Capo members only!`}
              </pre>
            </div>
          </div>
        )}

        {/* TAB 4: DOCKER COMPOSE */}
        {activeSubTab === "docker" && (
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider font-mono">
              Dockerizing GymLink SaaS Infrastructure
            </h4>
            <p className="text-xs text-slate-500">
              Run the full SaaS Next.js App and a production PostgreSQL database locally in containers with 1 command.
            </p>

            {/* Dockerfile Code */}
            <div>
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 font-mono">Dockerfile (Next.js Application Container)</div>
              <pre className="text-[10px] text-slate-350 bg-slate-950 p-3 rounded-xl border border-slate-800 overflow-x-auto font-mono text-purple-300 text-left select-all">
{`# 1. Base stage
FROM node:18-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm ci

# 2. Build stage
FROM base AS builder
WORKDIR /app
COPY . .
ENV NODE_ENV=production
RUN npm run build

# 3. Production runner stage
FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

EXPOSE 3000
CMD ["node", "server.js"]`}
              </pre>
            </div>

            {/* Docker Compose YAML */}
            <div className="mt-4">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5 font-mono">docker-compose.yml (Multi-Container Orch)</div>
              <pre className="text-[10px] text-slate-355 bg-slate-950 p-3 rounded-xl border border-slate-800 overflow-x-auto font-mono text-indigo-400 text-left select-all">
{`version: '3.8'

services:
  # Next.js Applet
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      - PORT=3000
      - GEMINI_API_KEY=\${GEMINI_API_KEY}
      - DATABASE_URL=postgresql://gymadmin:GymIronPass123@postgres:5432/gymlink_db?schema=public
    depends_on:
      - postgres

  # PostgreSQL Database Instance
  postgres:
    image: postgres:15-alpine
    restart: always
    environment:
      POSTGRES_USER: gymadmin
      POSTGRES_PASSWORD: GymIronPass123
      POSTGRES_DB: gymlink_db
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

volumes:
  pgdata:`}
              </pre>
            </div>

            {/* CLI instruction */}
            <div className="p-3 bg-slate-100 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-800 font-mono text-[11px] text-slate-700 dark:text-slate-350">
              ⚡ Boot system locally: <code className="bg-slate-900 text-slate-100 px-1.5 py-0.5 rounded text-[10px] ml-1">docker-compose up --build -d</code>
            </div>
          </div>
        )}

        {/* TAB 5: DEPLOYMENT STEPS */}
        {activeSubTab === "deployment" && (
          <div className="space-y-4">
            <h4 className="text-sm font-bold text-slate-850 dark:text-white uppercase tracking-wider font-mono">
              Enterprise Deployment Workflow
            </h4>
            <p className="text-xs text-slate-500">Guides to shipping GymLink SaaS onto modern Cloud hosting providers (Vercel, GCP Cloud Run, AWS Elastic Beanstalk).</p>
            
            <div className="space-y-3.5 mt-4 text-xs text-slate-700 dark:text-slate-300">
              
              <div className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-extrabold text-slate-800 dark:bg-slate-800 dark:text-slate-300 font-mono">01</span>
                <div>
                  <h5 className="font-bold text-slate-800 dark:text-white">Database Migration Provisioning</h5>
                  <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
                    Set up your cloud PostgreSQL server (e.g. AWS RDS or Supabase). Export DB schemas using Prisma/Entity Framework migrator, then populate global reference seed tables.
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-extrabold text-slate-800 dark:bg-slate-800 dark:text-slate-300 font-mono">02</span>
                <div>
                  <h5 className="font-bold text-slate-800 dark:text-white">Configure Environment Variable Credentials</h5>
                  <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
                    Set critical system environment keys in your hosting provider panel:
                    <code className="block bg-slate-950 text-indigo-400 p-2 font-mono text-[10px] rounded mt-1.5 leading-4">
                      DATABASE_URL=&quot;postgresql://user:pass@endpoint/db&quot;
                      <br />
                      GEMINI_API_KEY=&quot;AI_PRO_KEY&quot;
                      <br />
                      JWT_SECRET_SIGNATURE=&quot;9f345ha7b24...&quot;
                    </code>
                  </p>
                </div>
              </div>

              <div className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-extrabold text-slate-800 dark:bg-slate-800 dark:text-slate-300 font-mono">03</span>
                <div>
                  <h5 className="font-bold text-slate-800 dark:text-white">Deploy App to Google Cloud Run (Recommended for Container SaaS)</h5>
                  <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
                    Build container and push to Artifact Registry, then run with automatic scaling:
                    <code className="block bg-slate-950 text-indigo-400 p-2 font-mono text-[10px] rounded mt-1.5 leading-4">
                      gcloud builds submit --tag gcr.io/gymlink-saas/web-app
                      <br />
                      gcloud run deploy gymlink-saas --image gcr.io/gymlink-saas/web-app --platform managed --allow-unauthenticated
                    </code>
                  </p>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
