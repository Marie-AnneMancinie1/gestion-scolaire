"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiFetch } from "@/lib/api";

interface Matiere {
  id: number;
  nom: string;
  code: string;
  coefficient: number;
}

export default function MatieresPage() {
  const [matieres, setMatieres] = useState<Matiere[]>([]);
  const [nom, setNom] = useState("");
  const [code, setCode] = useState("");
  const [coefficient, setCoefficient] = useState("2");
  const [error, setError] = useState("");

  const loadMatieres = () => {
    apiFetch<Matiere[]>("/matieres")
      .then(setMatieres)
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
          code,
          coefficient: Number(coefficient),
        }),
      });
      setNom("");
      setCode("");
      setCoefficient("2");
      loadMatieres();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur");
    }
  };

  return (
    <ProtectedRoute>
      <h1 className="text-2xl font-bold mb-6">Gestion des matières</h1>
      {error && <p className="text-rose-600 mb-4 text-sm">{error}</p>}

      <form onSubmit={handleCreate} className="bg-white p-4 rounded-xl border mb-6 grid grid-cols-1 md:grid-cols-4 gap-3">
        <input
          placeholder="Nom (ex: Mathématiques)"
          required
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        />
        <input
          placeholder="Code (ex: MATH101)"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        />
        <input
          type="number"
          min="1"
          max="10"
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
              <th className="p-3">Code</th>
              <th className="p-3">Matière</th>
              <th className="p-3">Coefficient</th>
            </tr>
          </thead>
          <tbody>
            {matieres.map((m) => (
              <tr key={m.id} className="border-t">
                <td className="p-3">{m.id}</td>
                <td className="p-3 font-mono">{m.code}</td>
                <td className="p-3 font-medium">{m.nom}</td>
                <td className="p-3">{m.coefficient}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ProtectedRoute>
  );
}
