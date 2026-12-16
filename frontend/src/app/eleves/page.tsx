"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiFetch } from "@/lib/api";

interface Eleve {
  id: number;
  matricule: string;
  nom: string;
  prenom: string;
  date_naissance: string;
  sexe: string;
  classe_id: number;
  classe_nom?: string | null;
}

interface ElevesResponse {
  items?: Eleve[];
}

interface Classe {
  id: number;
  nom: string;
}

export default function ElevesPage() {
  const [eleves, setEleves] = useState<Eleve[]>([]);
  const [classes, setClasses] = useState<Classe[]>([]);
  const [matricule, setMatricule] = useState("");
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [dateNaissance, setDateNaissance] = useState("2010-01-01");
  const [sexe, setSexe] = useState("M");
  const [classeId, setClasseId] = useState("");
  const [error, setError] = useState("");

  const loadData = () => {
    apiFetch<Eleve[] | ElevesResponse>("/eleves?page=1&page_size=100")
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.items ?? [];
        setEleves(list);
      })
      .catch((e) => setError(e.message));

    apiFetch<Classe[] | { items?: Classe[] }>("/classes")
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.items ?? [];
        setClasses(list);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      await apiFetch("/eleves", {
        method: "POST",
        body: JSON.stringify({
          matricule,
          nom,
          prenom,
          date_naissance: dateNaissance,
          sexe,
          classe_id: Number(classeId),
        }),
      });
      setMatricule("");
      setNom("");
      setPrenom("");
      loadData();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur");
    }
  };

  const handleDelete = async (eleveId: number) => {
    setError("");
    try {
      await apiFetch(`/eleves/${eleveId}`, {
        method: "DELETE",
      });
      loadData();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur lors de la suppression");
    }
  };

  return (
    <ProtectedRoute>
      <h1 className="text-2xl font-bold mb-6">Gestion des élèves</h1>
      {error && <p className="text-rose-600 mb-4 text-sm">{error}</p>}

      <form onSubmit={handleCreate} className="bg-white p-4 rounded-xl border mb-6 grid grid-cols-1 md:grid-cols-6 gap-3">
        <input
          placeholder="Matricule (ex: CH-2026-001)"
          required
          value={matricule}
          onChange={(e) => setMatricule(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        />
        <input
          placeholder="Nom"
          required
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        />
        <input
          placeholder="Prénom"
          required
          value={prenom}
          onChange={(e) => setPrenom(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        />
        <input
          type="date"
          required
          value={dateNaissance}
          onChange={(e) => setDateNaissance(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        />
        <select
          value={sexe}
          onChange={(e) => setSexe(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        >
          <option value="M">Masculin (M)</option>
          <option value="F">Féminin (F)</option>
        </select>
        <select
          required
          value={classeId}
          onChange={(e) => setClasseId(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        >
          <option value="">Choisir une classe</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>{c.nom}</option>
          ))}
        </select>
        <button className="md:col-span-6 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded px-4 py-2 text-sm">
          Inscrire
        </button>
      </form>

      <div className="bg-white rounded-xl border overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Matricule</th>
              <th className="p-3">Nom</th>
              <th className="p-3">Prénom</th>
              <th className="p-3">Date naissance</th>
              <th className="p-3">Sexe</th>
              <th className="p-3">Classe ID</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {eleves.map((el) => (
              <tr key={el.id} className="border-t">
                <td className="p-3">{el.id}</td>
                <td className="p-3 font-mono">{el.matricule}</td>
                <td className="p-3 font-medium">{el.nom}</td>
                <td className="p-3">{el.prenom}</td>
                <td className="p-3">{el.date_naissance}</td>
                <td className="p-3">{el.sexe}</td>
                <td className="p-3">{el.classe_id}</td>
                <td className="p-3">
                  <button
                    type="button"
                    onClick={() => handleDelete(el.id)}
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
