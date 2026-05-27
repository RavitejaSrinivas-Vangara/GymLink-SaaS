import Link from "next/link";
import { Dumbbell } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-50 text-slate-900 px-4 text-center dark:bg-slate-950 dark:text-slate-100">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white font-black animate-bounce mb-4 shadow">
        <Dumbbell className="h-6 w-6" />
      </div>
      <h2 id="not-found-heading" className="text-2xl font-black tracking-tight text-slate-800 dark:text-white uppercase">
        404 - Shard Absent
      </h2>
      <p id="not-found-text" className="mt-2 text-sm text-slate-550 dark:text-slate-400 max-w-sm">
        The requested routing namespace or gym subdomain tenant dashboard could not be loaded into memory.
      </p>
      <Link
        id="not-found-return-home"
        href="/"
        className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 text-xs font-bold text-white shadow hover:bg-indigo-505 transition-all uppercase tracking-wider"
      >
        Authorize Home Workspace
      </Link>
    </div>
  );
}
