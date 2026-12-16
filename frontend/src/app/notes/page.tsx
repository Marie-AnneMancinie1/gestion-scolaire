"use client";

import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiFetch } from "@/lib/api";

interface Note {
  id: number;
  eleve_id: number;
  matiere_id: number;
  valeur: number;
  date: string;
}

interface Eleve {
  id: number;
  nom: string;
  prenom: string;
}

interface Matiere {
  id: number;
  nom: string;
}

export default function NotesPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [eleves, setEleves] = useState<Eleve[]>([]);
  const [matieres, setMatieres] = useState<Matiere[]>([]);
  const [eleveId, setEleveId] = useState("");
  const [matiereId, setMatiereId] = useState("");
  const [valeur, setValeur] = useState("");
  const [dateNote, setDateNote] = useState(() => new Date().toISOString().slice(0, 10));
  const [error, setError] = useState("");

  const loadData = () => {
    apiFetch<Note[] | { items?: Note[] }>("/notes")
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.items ?? [];
        setNotes(list);
      })
      .catch((e) => setError(e.message));

    apiFetch<Eleve[] | { items?: Eleve[] }>("/eleves?page=1&page_size=100")
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.items ?? [];
        setEleves(list);
      })
      .catch(() => {});

    apiFetch<Matiere[] | { items?: Matiere[] }>("/matieres")
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.items ?? [];
        setMatieres(list);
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
      await apiFetch("/notes", {
        method: "POST",
        body: JSON.stringify({
          eleve_id: Number(eleveId),
          matiere_id: Number(matiereId),
          valeur: Number(valeur),
          date: dateNote,
        }),
      });
      setValeur("");
      loadData();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur");
    }
  };

  const handleDelete = async (noteId: number) => {
    setError("");
    try {
      await apiFetch(`/notes/${noteId}`, {
        method: "DELETE",
      });
      loadData();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Erreur lors de la suppression");
    }
  };

  return (
    <ProtectedRoute>
      <h1 className="text-2xl font-bold mb-6">Saisie et consultation des notes</h1>
      {error && <p className="text-rose-600 mb-4 text-sm">{error}</p>}

      <form onSubmit={handleCreate} className="bg-white p-4 rounded-xl border mb-6 grid grid-cols-1 md:grid-cols-5 gap-3">
        <select
          required
          value={eleveId}
          onChange={(e) => setEleveId(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        >
          <option value="">Élève</option>
          {eleves.map((el) => (
            <option key={el.id} value={el.id}>
              {el.id} - {el.prenom} {el.nom}
            </option>
          ))}
        </select>

        <select
          required
          value={matiereId}
          onChange={(e) => setMatiereId(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        >
          <option value="">Matière</option>
          {matieres.map((m) => (
            <option key={m.id} value={m.id}>
              {m.id} - {m.nom}
            </option>
          ))}
        </select>

        <input
          type="number"
          step="0.25"
          min="0"
          max="100"
          placeholder="Valeur"
          required
          value={valeur}
          onChange={(e) => setValeur(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        />

        <input
          type="date"
          required
          value={dateNote}
          onChange={(e) => setDateNote(e.target.value)}
          className="border rounded px-3 py-2 text-sm"
        />

        <button className="bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded px-4 py-2 text-sm">
          Enregistrer
        </button>
      </form>

      <div className="bg-white rounded-xl border overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Élève ID</th>
              <th className="p-3">Matière ID</th>
              <th className="p-3">Valeur</th>
              <th className="p-3">Date</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {notes.map((n) => (
              <tr key={n.id} className="border-t">
                <td className="p-3">{n.id}</td>
                <td className="p-3">{n.eleve_id}</td>
                <td className="p-3">{n.matiere_id}</td>
                <td className="p-3 font-semibold">{n.valeur}</td>
                <td className="p-3">{n.date}</td>
                <td className="p-3">
                  <button
                    type="button"
                    onClick={() => handleDelete(n.id)}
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
