"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiFetch } from "@/lib/api";

interface Stats {
  total_classes?: number;
  total_eleves?: number;
  total_matieres?: number;
  moyenne_generale?: number | null;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    apiFetch<Stats>("/stats")
      .then(setStats)
      .catch((e) => setError(e.message));
  }, []);

  return (
    <ProtectedRoute>
      <h1 className="text-2xl font-bold mb-6">Tableau de bord</h1>
      {error && <p className="text-rose-600 mb-4 text-sm">{error}</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Classes</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{stats?.total_classes ?? "-"}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Élèves</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{stats?.total_eleves ?? "-"}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Matières</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{stats?.total_matieres ?? "-"}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Moyenne générale</p>
          <p className="text-3xl font-bold text-sky-600 mt-1">
            {stats?.moyenne_generale != null ? stats.moyenne_generale : "-"}
          </p>
        </div>
      </div>
    </ProtectedRoute>
  );
}
