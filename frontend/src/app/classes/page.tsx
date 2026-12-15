"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiFetch } from "@/lib/api";

interface Classe {
  id: number;
  nom: string;
  niveau: string;
  annee_scolaire: string;
}

export default function ClassesPage() {
  const [classes, setClasses] = useState<Classe[]>([]);
  const [nom, setNom] = useState("");
  const [niveau, setNiveau] = useState("");
  const [anneeScolaire, setAnneeScolaire] = useState("2026-2027");
  const [error, setError] = useState("");

  const loadClasses = () => {
    apiFetch<Classe[]>("/classes")
      .then(setClasses)
      .catch((e) => setError(e.message));
  };

  useEffect(() => {
    loadClasses();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await apiFetch("/classes", {
        method: "POST",
        body: JSON.stringify({ nom, niveau, annee_scolaire: anneeScolaire }),
      });
      setNom("");
      setNiveau("");
      loadClasses();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur");
    }
  };

  return (
    <ProtectedRoute>
      <h1 className="text-2xl font-bold mb-6">Gestion des classes</h1>
      {error && <p className="text-rose-600 mb-4 text-sm">{error}</p>}

      <form onSubmit={handleCreate} className="bg-white p-4 rounded-xl border mb-6 grid grid-cols-1 md:grid-cols-4 gap-3">
        <input
          placeholder="Nom (ex: 6e A)"
          required
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        />
        <input
          placeholder="Niveau (ex: 6e)"
          required
          value={niveau}
          onChange={(e) => setNiveau(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        />
        <input
          placeholder="Année (ex: 2026-2027)"
          required
          value={anneeScolaire}
          onChange={(e) => setAnneeScolaire(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        />
        <button className="bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded px-4 py-2 text-sm">
          Ajouter la classe
        </button>
      </form>

      <div className="bg-white rounded-xl border overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Nom</th>
              <th className="p-3">Niveau</th>
              <th className="p-3">Année scolaire</th>
            </tr>
          </thead>
          <tbody>
            {classes.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="p-3">{c.id}</td>
                <td className="p-3 font-medium">{c.nom}</td>
                <td className="p-3">{c.niveau}</td>
                <td className="p-3">{c.annee_scolaire}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ProtectedRoute>
  );
}
