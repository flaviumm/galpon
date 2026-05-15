"use client";

import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);

    const formData = new FormData(event.currentTarget);
    const result = await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirect: false
    });

    setPending(false);

    if (result?.error) {
      setError("Credenciales invalidas o base de datos no disponible.");
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="panel w-full max-w-md space-y-4">
      <div>
        <p className="label">Acceso privado</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-950">Entrar al galpon</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">Usa tu cuenta para administrar ubicaciones, objetos y clasificaciones.</p>
      </div>
      <input className="field" name="email" type="email" autoComplete="email" placeholder="Email" required />
      <input className="field" name="password" type="password" autoComplete="current-password" placeholder="Contrasena" required />
      {error && <p className="rounded-2xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{error}</p>}
      <button className="btn-primary w-full" type="submit" disabled={pending}>
        {pending ? "Ingresando..." : "Ingresar"}
      </button>
      <div className="rounded-3xl bg-slate-50 p-4 text-xs leading-5 text-slate-500">
        Usuario seed: <span className="font-semibold text-slate-700">admin@galpon.local</span>
        <br />
        Clave inicial: <span className="font-semibold text-slate-700">admin1234</span>
      </div>
    </form>
  );
}
