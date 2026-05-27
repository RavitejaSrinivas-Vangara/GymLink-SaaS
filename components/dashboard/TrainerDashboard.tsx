"use client";

import React, { useState, useEffect } from "react";
import { Users, Dumbbell, FileText, Plus, Check, ChevronRight, Activity, Trash2, Heart } from "lucide-react";
import { User, Tenant, WorkoutPlan, FitnessNote, UserRole } from "@/lib/types";

interface TrainerDashboardProps {
  tenant: Tenant;
  user: User;
  onAddNotification: (title: string, msg: string, type: string) => void;
}

export default function TrainerDashboard({ tenant, user, onAddNotification }: TrainerDashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState("my-members");
  const [loading, setLoading] = useState(true);

  // Entities
  const [members, setMembers] = useState<any[]>([]);
  const [workoutPlans, setWorkoutPlans] = useState<any[]>([]);
  const [fitnessNotes, setFitnessNotes] = useState<any[]>([]);

  // Selected state
  const [selectedMemberId, setSelectedMemberId] = useState("");

  // Workout form state
  const [showWorkoutModal, setShowWorkoutModal] = useState(false);
  const [newWorkout, setNewWorkout] = useState({
    title: "",
    description: "",
    dietNotes: "",
    exercises: [] as { name: string; sets: number; reps: string; weightKg?: number }[],
    exerciseInput: { name: "", sets: 3, reps: "10-12", weightInput: "60" }
  });

  // Note form state
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [noteContent, setNoteContent] = useState("");

  const fetchTrainerData = React.useCallback(async () => {
    try {
      setLoading(true);
      const [usersRes, workoutsRes, notesRes] = await Promise.all([
        fetch(`/api/users?tenantId=${tenant.id}`),
        fetch(`/api/workout-plans?tenantId=${tenant.id}&trainerId=${user.id}`),
        fetch(`/api/fitness-notes?tenantId=${tenant.id}`)
      ]);

      const users: any[] = await usersRes.json();
      const workouts = await workoutsRes.json();
      const notes = await notesRes.json();

      // Filter members assigned to this trainer
      const assigned = users.filter(
        (u) => u.role === UserRole.MEMBER && u.profile?.assignedTrainerId === user.id
      );

      setMembers(assigned);
      setWorkoutPlans(workouts);
      setFitnessNotes(notes);

      if (assigned.length > 0) {
        setSelectedMemberId(prev => {
          if (!prev) {
            return assigned[0].id;
          }
          return prev;
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [tenant.id, user.id]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTrainerData();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchTrainerData]);

  // Submit Workout
  const handleCreateWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMemberId || !newWorkout.title) {
      alert("Missing member selection or title");
      return;
    }
    try {
      const payload = {
        tenantId: tenant.id,
        memberId: selectedMemberId,
        trainerId: user.id,
        title: newWorkout.title,
        description: newWorkout.description,
        exercises: newWorkout.exercises,
        dietNotes: newWorkout.dietNotes
      };
      const res = await fetch("/api/workout-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        onAddNotification(
          "Workout Prescribed", 
          `Created program '${newWorkout.title}' for assigned trainee.`, 
          "Workout"
        );
        setShowWorkoutModal(false);
        setNewWorkout({ title: "", description: "", dietNotes: "", exercises: [], exerciseInput: { name: "", sets: 3, reps: "10-12", weightInput: "60" } });
        fetchTrainerData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit Note
  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMemberId || !noteContent.trim()) {
      alert("Missing value");
      return;
    }
    try {
      const payload = {
        tenantId: tenant.id,
        memberId: selectedMemberId,
        trainerId: user.id,
        note: noteContent
      };
      const res = await fetch("/api/fitness-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        onAddNotification("Progress Logged", "Remark appended to member fitness logs.", "System");
        setShowNoteModal(false);
        setNoteContent("");
        fetchTrainerData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Intro board */}
      <div className="rounded-2xl border border-slate-205 bg-white p-5 shadow-sm dark:border-slate-808 dark:bg-slate-900 transition-colors flex items-center gap-4">
        <div className="rounded-xl bg-orange-50 p-2.5 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400">
          <Heart className="h-6 w-6 animate-pulse" />
        </div>
        <div>
          <h2 className="text-base font-bold text-slate-800 dark:text-white">Coach Workspace Panel</h2>
          <p className="text-xs text-slate-500 font-sans mt-0.5">Trainer: {user.fullName} | Subscribed roster: {members.length} members under {tenant.name}.</p>
        </div>
      </div>

      {/* Roster lists navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-4">
        {[
          { id: "my-members", label: "Assigned Trainees", icon: Users },
          { id: "workouts", label: "Training Prescriptions", icon: Dumbbell },
          { id: "notes", label: "Trainer's Remarks Log", icon: FileText },
        ].map((subTab) => {
          const Icon = subTab.icon;
          const isActive = activeSubTab === subTab.id;
          return (
            <button
              key={subTab.id}
              onClick={() => setActiveSubTab(subTab.id)}
              className={`flex items-center gap-2 px-3 py-2 border-b-2 text-xs font-bold transition-all ${
                isActive 
                  ? "border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400" 
                  : "border-transparent text-slate-505 hover:text-slate-800 dark:hover:text-slate-300"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{subTab.label}</span>
            </button>
          );
        })}
      </div>

      {/* INNER SCREENS */}
      <div className="mt-2">
        
        {/* MEMBERS SCREEN */}
        {activeSubTab === "my-members" && (
          <div className="rounded-2xl border border-slate-250 bg-white p-6 shadow-sm dark:border-slate-808 dark:bg-slate-900 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Assigned Trainees Directory</h3>
                <p className="text-xs text-slate-505">These members are assigned to your roster profile for customized training plans.</p>
              </div>
              
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    if (members.length === 0) {
                      alert("You have no assigned members to prescribe workouts for.");
                      return;
                    }
                    setShowWorkoutModal(true);
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-lg bg-indigo-605 bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-indigo-505"
                >
                  <Plus className="h-4 w-4" />
                  <span>Prescribe Workout</span>
                </button>
                <button
                  onClick={() => {
                    if (members.length === 0) {
                      alert("You have no assigned members to log fitness remarks for.");
                      return;
                    }
                    setShowNoteModal(true);
                  }}
                  className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-xs font-bold text-slate-800 shadow-sm hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-850"
                >
                  <FileText className="h-4 w-4" />
                  <span>Log Fitness Note</span>
                </button>
              </div>
            </div>

            {/* Trainee directory table */}
            <div className="overflow-x-auto border border-slate-150 rounded-xl dark:border-slate-800">
              <table className="w-full text-left text-xs text-slate-650">
                <thead className="bg-slate-50 dark:bg-slate-950 text-[10px] font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Member Trainee</th>
                    <th className="px-4 py-3">Goal Metrics</th>
                    <th className="px-4 py-3 font-mono">Assigned Start/End</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    <th className="px-4 py-3 text-right font-mono">Profile key</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
                  {members.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400 font-mono">
                        No members currently assigned to you. Admin can link members inside the Member Directory.
                      </td>
                    </tr>
                  ) : (
                    members.map((member) => (
                      <tr key={member.id} className="hover:bg-slate-50/20">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2.5">
                            <img src={member.avatarUrl} className="h-8 w-8 rounded-full border border-slate-205 dark:border-slate-800" alt="avatar" />
                            <div>
                              <div className="font-bold text-slate-850 dark:text-white leading-tight">{member.fullName}</div>
                              <span className="font-mono text-[10px] text-slate-400">{member.email}</span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-1 max-w-xs">
                            {member.profile?.fitnessGoals && member.profile.fitnessGoals.length > 0 ? (
                              member.profile.fitnessGoals.map((g: string, i: number) => (
                                <span key={i} className="bg-orange-50 text-orange-650 border border-orange-100 rounded px-1.5 py-0.2 text-[9.5px] font-mono dark:bg-orange-950/20 dark:text-orange-400">
                                  {g}
                                </span>
                              ))
                            ) : (
                              <span className="text-slate-400">No targets cataloged</span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-mono text-[11px]">
                          <div>Start: {member.profile?.startDate}</div>
                          <div className="text-slate-455">Expires: {member.profile?.endDate}</div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <span className="inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[9.5px] font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-450 font-mono uppercase">
                            {member.profile?.membershipStatus || "Active"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-mono text-[10px] text-slate-400">
                          {member.id}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* WORKOUTS SCREEN */}
        {activeSubTab === "workouts" && (
          <div className="rounded-2xl border border-slate-250 bg-white p-6 shadow-sm dark:border-slate-808 dark:bg-slate-900 space-y-4">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Active Workout Routines</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {workoutPlans.length === 0 ? (
                <div className="col-span-full py-8 text-center text-slate-400 border border-dashed rounded-xl border-slate-200">
                  No fitness programs formulated yet. Click &quot;Prescribe Workout&quot; to create card templates.
                </div>
              ) : (
                workoutPlans.map((wp) => (
                  <div key={wp.id} className="p-4 border border-slate-150 rounded-xl bg-slate-50/50 dark:bg-slate-950/10 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold font-mono text-indigo-600 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded">
                          WP KEY: {wp.id}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400">
                          {new Date(wp.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mt-2 leading-snug">{wp.title}</h4>
                      <p className="text-xs text-slate-500 mt-1">{wp.description || "Progressive load training blocks."}</p>
                      
                      {/* Exercises listing */}
                      <div className="mt-3.5 space-y-2 border-t border-slate-202 pt-3 dark:border-slate-850">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Target Exercises</div>
                        {wp.exercises.map((ex: any, i: number) => (
                          <div key={i} className="flex justify-between items-center text-xs font-mono font-medium p-1 bg-white border dark:bg-slate-950 dark:border-slate-900 rounded">
                            <span className="text-slate-800 dark:text-slate-200">{ex.name}</span>
                            <span className="text-indigo-650 dark:text-indigo-400 px-1 py-0.2 rounded text-[10.5px]">
                              {ex.sets} Sets × {ex.reps} reps {ex.weightKg ? `(${ex.weightKg}kg)` : ""}
                            </span>
                          </div>
                        ))}
                      </div>

                      {wp.dietNotes && (
                        <div className="mt-3 p-2 bg-indigo-50/20 dark:bg-indigo-950/20 rounded border border-indigo-50/50 text-[10.5px] text-slate-600 dark:text-slate-400">
                          <strong>Nutrition prescription:</strong> {wp.dietNotes}
                        </div>
                      )}
                    </div>
                    <div className="mt-4 pt-2.5 border-t border-slate-200 dark:border-slate-850 text-right pr-1.5 flex justify-between items-center">
                      <span className="text-[10px] text-slate-505">Trainee Name: <strong>{wp.memberName}</strong></span>
                      <button
                        onClick={async () => {
                          if (confirm("Delete training schedule?")) {
                            const res = await fetch(`/api/workout-plans/${wp.id}`, { method: "DELETE" });
                            if (res.ok) {
                              onAddNotification("Plan Purged", "Workout prescription deleted.", "System");
                              fetchTrainerData();
                            }
                          }
                        }}
                        className="text-rose-500 text-[11px] font-mono hover:underline font-bold"
                      >
                        Purge Plan Order
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* FEEDBACK LOGS SCREEN */}
        {activeSubTab === "notes" && (
          <div className="rounded-2xl border border-slate-250 bg-white p-6 shadow-sm dark:border-slate-808 dark:bg-slate-900 space-y-4">
            <h3 className="text-base font-bold text-slate-850 dark:text-white">Trainer&apos;s Journal Remarks</h3>
            
            <div className="space-y-3.5">
              {fitnessNotes.length === 0 ? (
                <div className="py-8 text-center text-slate-400 font-mono border border-dashed rounded-xl">
                  No coach journals filed yet inside {tenant.name}.
                </div>
              ) : (
                fitnessNotes.map((note) => (
                  <div key={note.id} className="p-3.5 border border-slate-100 rounded-lg bg-orange-50/20 dark:border-slate-850 text-xs flex items-start gap-3">
                    <div className="h-5 w-5 rounded bg-orange-55 text-orange-650 dark:bg-orange-950 font-bold font-mono text-[10px] flex items-center justify-center shrink-0">
                      📝
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-extrabold text-slate-800 dark:text-white">Note for: {note.memberName}</span>
                        <span className="text-[4px] text-slate-400">•</span>
                        <span className="text-[10px] text-slate-400 font-mono">{new Date(note.createdAt).toLocaleString()}</span>
                      </div>
                      <p className="mt-1 text-slate-650 dark:text-slate-350 italic text-xs leading-relaxed">
                        &quot;{note.note}&quot;
                      </p>
                      <div className="mt-1.5 text-[10px] font-light text-slate-400">
                        Filed by: {note.trainerName}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

      </div>

      {/* WORKOUT ADD PREPARATION MODAL */}
      {showWorkoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 dark:bg-black/60 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl border border-slate-205 dark:bg-slate-900 dark:border-slate-800 text-xs font-semibold text-left">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h4 className="text-base font-bold text-slate-850 dark:text-white">Prescribe Customized Workout Program</h4>
              <button onClick={() => setShowWorkoutModal(false)} className="text-slate-405 font-bold">×</button>
            </div>
            
            <form onSubmit={handleCreateWorkout} className="mt-4 space-y-4 font-semibold">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-450 uppercase font-mono tracking-wide text-[10px]">Recipient Trainee Member*</label>
                  <select
                    required
                    value={selectedMemberId}
                    onChange={(e) => setSelectedMemberId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-202 py-1.5 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 font-bold"
                  >
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>{m.fullName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-slate-450 uppercase font-mono tracking-wide text-[10px]">Program Title*</label>
                  <input
                    type="text"
                    required
                    value={newWorkout.title}
                    onChange={(e) => setNewWorkout({ ...newWorkout, title: e.target.value })}
                    placeholder="e.g. Venice Beach Compound Push B"
                    className="mt-1 w-full rounded-lg border border-slate-202 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-450 uppercase font-mono tracking-wide text-[10px]">Overview prescription description</label>
                <input
                  type="text"
                  value={newWorkout.description}
                  onChange={(e) => setNewWorkout({ ...newWorkout, description: e.target.value })}
                  placeholder="Focus on compounding progressive weight loads with clean reps."
                  className="mt-1 w-full rounded-lg border border-slate-202 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none"
                />
              </div>

              {/* Add exercise list builder */}
              <div className="p-3 border rounded-xl border-slate-150 bg-slate-50/50 dark:border-slate-805 dark:bg-slate-950/10">
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-505 mb-2">Configure Exercise Row Builder</div>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    type="text"
                    placeholder="Gym Exercise (e.g. Squat)"
                    value={newWorkout.exerciseInput.name}
                    onChange={(e) => setNewWorkout(prev => ({ ...prev, exerciseInput: { ...prev.exerciseInput, name: e.target.value } }))}
                    className="rounded border p-1 text-xs sm:col-span-2 focus:outline-none bg-white dark:border-slate-850 dark:bg-slate-950"
                  />
                  <input
                    type="number"
                    placeholder="Sets (3)"
                    value={newWorkout.exerciseInput.sets}
                    onChange={(e) => setNewWorkout(prev => ({ ...prev, exerciseInput: { ...prev.exerciseInput, sets: Number(e.target.value) } }))}
                    className="rounded border p-1 text-xs focus:outline-none bg-white dark:border-slate-850 dark:bg-slate-950 font-mono"
                  />
                  <input
                    type="text"
                    placeholder="Reps (10-12)"
                    value={newWorkout.exerciseInput.reps}
                    onChange={(e) => setNewWorkout(prev => ({ ...prev, exerciseInput: { ...prev.exerciseInput, reps: e.target.value } }))}
                    className="rounded border p-1 text-xs focus:outline-none bg-white dark:border-slate-850 dark:bg-slate-950 font-mono"
                  />
                </div>
                
                <div className="mt-2.5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400 font-mono font-medium">Load weight (Optional kg):</span>
                    <input
                      type="number"
                      placeholder="e.g. 80"
                      value={newWorkout.exerciseInput.weightInput}
                      onChange={(e) => setNewWorkout(prev => ({ ...prev, exerciseInput: { ...prev.exerciseInput, weightInput: e.target.value } }))}
                      className="rounded border p-1 w-16 text-xs text-center focus:outline-none bg-white dark:border-slate-850 dark:bg-slate-950 font-mono"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (newWorkout.exerciseInput.name.trim()) {
                        setNewWorkout(prev => ({
                          ...prev,
                          exercises: [
                            ...prev.exercises,
                            {
                              name: prev.exerciseInput.name,
                              sets: prev.exerciseInput.sets,
                              reps: prev.exerciseInput.reps,
                              weightKg: prev.exerciseInput.weightInput ? Number(prev.exerciseInput.weightInput) : undefined
                            }
                          ],
                          exerciseInput: { name: "", sets: 3, reps: "10-12", weightInput: "" }
                        }));
                      }
                    }}
                    className="rounded bg-indigo-50 dark:bg-indigo-950/70 text-indigo-650 dark:text-indigo-400 font-bold px-3 py-1 text-xs"
                  >
                    Add Exercise Row
                  </button>
                </div>

                {newWorkout.exercises.length > 0 && (
                  <div className="mt-3.5 space-y-1">
                    {newWorkout.exercises.map((ex, idx) => (
                      <div key={idx} className="flex justify-between items-center text-[11.5px] font-mono bg-white dark:bg-slate-950 p-1.5 rounded border dark:border-slate-850">
                        <span className="font-bold text-slate-805 dark:text-slate-100">{ex.name}</span>
                        <div className="flex items-center gap-2 text-indigo-605 dark:text-indigo-400 font-semibold">
                          <span>{ex.sets} sets × {ex.reps} reps {ex.weightKg ? `(${ex.weightKg}kg)` : ""}</span>
                          <button
                            type="button"
                            onClick={() => setNewWorkout(prev => ({ ...prev, exercises: prev.exercises.filter((_, i) => i !== idx) }))}
                            className="text-rose-500 hover:scale-105"
                          >
                            ×
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="text-slate-450 uppercase font-mono tracking-wide text-[10px]">Diet & Supplementary instructions</label>
                <input
                  type="text"
                  value={newWorkout.dietNotes}
                  onChange={(e) => setNewWorkout({ ...newWorkout, dietNotes: e.target.value })}
                  placeholder="Increase protein intake, drink 3 liters of water, sleep 8 hours."
                  className="mt-1 w-full rounded-lg border border-slate-202 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-105 pt-4 dark:border-slate-805">
                <button type="button" onClick={() => setShowWorkoutModal(false)} className="rounded border px-4 py-2">Cancel</button>
                <button type="submit" className="rounded bg-indigo-600 px-4 py-2 text-white">Save Prescription</button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* NOTE ADD MODAL */}
      {showNoteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 dark:bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-205 dark:bg-slate-900 dark:border-slate-800 text-xs font-semibold text-left">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <h4 className="text-base font-bold text-slate-850 dark:text-white">Log Fitness Remark / Journal note</h4>
              <button onClick={() => setShowNoteModal(false)} className="text-slate-450 font-bold">×</button>
            </div>
            <form onSubmit={handleCreateNote} className="mt-4 space-y-4">
              <div>
                <label className="text-slate-450 uppercase font-mono tracking-wide">Target Member</label>
                <select
                  required
                  value={selectedMemberId}
                  onChange={(e) => setSelectedMemberId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-202 py-1.5 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 font-bold"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>{m.fullName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-slate-445 uppercase font-mono tracking-wide">Trainer Remark / note*</label>
                <textarea
                  required
                  rows={4}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="e.g. John reached a new personal record of 100kg standard flat bench press today. Outstanding motivation."
                  className="mt-1 w-full rounded-lg border border-slate-202 py-2 px-3 text-xs dark:border-slate-850 dark:bg-slate-950 font-normal focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button type="button" onClick={() => setShowNoteModal(false)} className="rounded border px-4 py-2">Cancel</button>
                <button type="submit" className="rounded bg-indigo-600 px-4 py-2 text-white">Log Progress Note</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
