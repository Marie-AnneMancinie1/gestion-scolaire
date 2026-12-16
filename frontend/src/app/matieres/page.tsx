"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiFetch } from "@/lib/api";

interface Matiere {
  id: number;
  nom: string;
  coefficient: number;
}

export default function MatieresPage() {
  const [matieres, setMatieres] = useState<Matiere[]>([]);
  const [nom, setNom] = useState("");
  const [coefficient, setCoefficient] = useState("1");
  const [error, setError] = useState("");

  const loadMatieres = () => {
    apiFetch<Matiere[]>("/matieres")
      .then((res) => setMatieres(Array.isArray(res) ? res : []))
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    loadMatieres();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await apiFetch("/matieres", {
        method: "POST",
        body: JSON.stringify({
          nom,
          coefficient: Number(coefficient),
        }),
      });
      setNom("");
      setCoefficient("1");
      loadMatieres();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur");
    }
  };

  const handleDelete = async (matiereId: number) => {
    setError("");
    try {
      await apiFetch(`/matieres/${matiereId}`, {
        method: "DELETE",
      });
      loadMatieres();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur lors de la suppression");
    }
  };

  return (
    <ProtectedRoute>
      <h1 className="text-2xl font-bold mb-6">Gestion des matières</h1>
      {error && <p className="text-rose-600 mb-4 text-sm">{error}</p>}

      <form onSubmit={handleCreate} className="bg-white p-4 rounded-xl border mb-6 grid grid-cols-1 md:grid-cols-3 gap-3">
        <input
          placeholder="Nom (ex: Mathématiques)"
          required
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        />
        <input
          type="number"
          step="0.5"
          min="0.5"
          max="50"
          placeholder="Coefficient"
          required
          value={coefficient}
          onChange={(e) => setCoefficient(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        />
        <button className="bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded px-4 py-2 text-sm">
          Ajouter la matière
        </button>
      </form>

      <div className="bg-white rounded-xl border overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Nom</th>
              <th className="p-3">Coefficient</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {matieres.map((m) => (
              <tr key={m.id} className="border-t">
                <td className="p-3">{m.id}</td>
                <td className="p-3 font-medium">{m.nom}</td>
                <td className="p-3">{m.coefficient}</td>
                <td className="p-3">
                  <button
                    type="button"
                    onClick={() => handleDelete(m.id)}
                    className="bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold px-3 py-1 rounded"
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ProtectedRoute>
  );
}
