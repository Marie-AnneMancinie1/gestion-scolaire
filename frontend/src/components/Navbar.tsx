"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { removeToken } from "@/lib/api";

const links = [
  { href: "/dashboard", label: "Tableau de bord" },
  { href: "/classes", label: "Classes" },
  { href: "/eleves", label: "Élèves" },
  { href: "/matieres", label: "Matières" },
  { href: "/notes", label: "Notes" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    removeToken();
    router.replace("/login");
  };

  return (
    <nav className="bg-slate-900 text-white shadow">
      <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
        <Link href="/dashboard" className="font-bold text-lg tracking-tight text-sky-400">
          Collège Horizon
        </Link>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          {links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-2 py-1 rounded transition ${
                pathname.startsWith(item.href)
                  ? "bg-sky-600 text-white font-medium"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={handleLogout}
            className="ml-2 bg-rose-600 hover:bg-rose-700 px-3 py-1 rounded text-xs font-semibold"
          >
            Déconnexion
          </button>
        </div>
      </div>
    </nav>
  );
}
