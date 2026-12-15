"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiFetch } from "@/lib/api";

interface Releve {
  eleve_id: number;
  nom?: string;
  prenom?: string;
  matricule?: string;
  moyenne_generale?: number;
  notes?: Array<{
    matiere?: string;
    valeur: number;
    coefficient?: number;
    trimestre?: string;
  }>;
}

export default function EleveRelevePage() {
  const params = useParams();
  const id = params?.id;
  const [releve, setReleve] = useState<Releve | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!id) return;
    apiFetch<Releve>(`/eleves/${id}/releve`)
      .then(setReleve)
      .catch((e) => setError(e.message));
  }, [id]);

  return (
    <ProtectedRoute>
      <h1 className="text-2xl font-bold mb-2">Relevé de notes</h1>
      {error && <p className="text-rose-600 mb-4 text-sm">{error}</p>}

      {releve && (
        <div className="bg-white p-6 rounded-xl border space-y-4">
          <div className="flex flex-wrap justify-between items-center border-b pb-4">
            <div>
              <p className="text-lg font-bold">
                {releve.prenom} {releve.nom}
              </p>
              <p className="text-sm text-slate-500">Matricule : {releve.matricule || `#${releve.eleve_id}`}</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-slate-500">Moyenne générale</p>
              <p className="text-2xl font-bold text-sky-600">
                {releve.moyenne_generale != null ? `${releve.moyenne_generale}/20` : "N/A"}
              </p>
            </div>
          </div>

          <table className="w-full text-sm text-left">
            <thead className="bg-slate-100">
              <tr>
                <th className="p-3">Matière</th>
                <th className="p-3">Trimestre</th>
                <th className="p-3">Coefficient</th>
                <th className="p-3">Note (/20)</th>
              </tr>
            </thead>
            <tbody>
              {(releve.notes || []).map((n, idx) => (
                <tr key={idx} className="border-t">
                  <td className="p-3 font-medium">{n.matiere || "—"}</td>
                  <td className="p-3">{n.trimestre || "—"}</td>
                  <td className="p-3">{n.coefficient ?? 1}</td>
                  <td className="p-3 font-semibold">{n.valeur}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </ProtectedRoute>
  );
}
