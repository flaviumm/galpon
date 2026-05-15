"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "@/components/LogoutButton";

const navItems = [
  { href: "/", label: "Centro de control" },
  { href: "/locations", label: "Ubicaciones" },
  { href: "/identify", label: "Identificar" },
  { href: "/inventory", label: "Inventario" }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <main className="min-h-screen bg-[#f4f7f8] text-slate-800">
      <div className="mx-auto flex min-h-screen max-w-[1500px]">
        <aside className="hidden w-72 shrink-0 border-r border-slate-200/70 bg-[#213f54] p-6 text-white lg:block">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f1d66b] text-xl font-black text-[#213f54]">
              G
            </span>
            <span>
              <span className="block text-lg font-bold">Galpon</span>
              <span className="block text-sm text-white/65">Inteligente</span>
            </span>
          </Link>

          <nav className="mt-12 space-y-2">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between rounded-full px-4 py-3 text-sm font-semibold transition ${
                    active ? "bg-[#f1d66b] text-[#213f54]" : "text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {item.label}
                  <span className={active ? "h-2 w-2 rounded-full bg-[#213f54]" : "h-2 w-2 rounded-full bg-white/20"} />
                </Link>
              );
            })}
          </nav>

          <div className="mt-12 rounded-3xl bg-white/10 p-4 text-sm text-white/70">
            <p className="font-semibold text-white">MVP local</p>
            <p className="mt-2">Camara, mapa e inventario listos para conectar a PostgreSQL.</p>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-[#f4f7f8]/90 backdrop-blur">
            <div className="flex items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
              <Link href="/" className="flex items-center gap-2 font-bold text-slate-900 lg:hidden">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#213f54] text-white">G</span>
                Galpon Inteligente
              </Link>
              <div className="hidden flex-1 lg:block">
                <div className="max-w-xl rounded-full border border-slate-200 bg-white px-5 py-3 text-sm text-slate-500 shadow-sm">
                  Buscar objetos, ubicaciones o categorias
                </div>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <Link href="/identify" className="btn-primary py-2.5">
                  Identificar objeto
                </Link>
                <Link href="/inventory" className="btn-secondary hidden py-2.5 sm:inline-flex">
                  Inventario
                </Link>
                <LogoutButton />
              </div>
            </div>
            <nav className="flex gap-2 overflow-x-auto px-4 pb-4 lg:hidden">
              {navItems.map((item) => (
                <Link key={item.href} href={item.href} className={pathname === item.href ? "btn-primary whitespace-nowrap py-2" : "btn-secondary whitespace-nowrap py-2"}>
                  {item.label}
                </Link>
              ))}
            </nav>
          </header>

          <div className="px-4 py-6 sm:px-6 lg:px-8">{children}</div>
        </div>
      </div>
    </main>
  );
}
