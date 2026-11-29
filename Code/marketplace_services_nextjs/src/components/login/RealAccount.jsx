"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AuthVisual from "./AuthVisual";
import "../../styles/account.css";
import "../../styles/database.css";
export default function RealAccount() {
  const [register, setRegister] = useState(false);
  const [role, setRole] = useState("CUSTOMER");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true); setError("");
    const form = new FormData(event.currentTarget);
    const data = { email: form.get("email"), password: form.get("password") };
    if (register) Object.assign(data, { name: form.get("name"), role, ...(role === "PROVIDER" ? { profession: form.get("profession") } : {}) });
    try {
      const response = await fetch(register ? "/api/auth/register" : "/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      const result = await response.json();
      if (!response.ok) { setError(result.error?.message ?? "Não foi possível entrar."); return; }
      router.replace("/home"); router.refresh();
    } catch { setError("Falha de conexão. Tente novamente."); }
    finally { setBusy(false); }
  }
  return (
    <main className="auth-layout"><AuthVisual/><section className="auth-main"><div className="database-panel"><span className="eyebrow">SUA CONTA</span>
      <h1>{register ? "Criar conta" : "Entrar"}</h1>
      <p>{register ? "Escolha seu perfil e comece a usar a plataforma." : "Acesse suas solicitações e serviços."}</p><p className="notice">Ambiente de desenvolvimento. Use dados de teste.</p>
      <form className="database-form" onSubmit={submit} aria-busy={busy}>
        {register && <label>Nome<input name="name" required maxLength={120} autoComplete="name" /></label>}
        <label>E-mail<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
        <label>Senha<input name="password" type="password" minLength={12} maxLength={128} required autoComplete={register ? "new-password" : "current-password"} /></label>
        {register && <label>Tipo de conta<select value={role} onChange={event => setRole(event.target.value)}><option value="CUSTOMER">Cliente</option><option value="PROVIDER">Prestador</option></select></label>}
        {register && role === "PROVIDER" && <label>Profissão<input name="profession" required minLength={2} maxLength={120} /></label>}
        {error && <p role="alert">{error}</p>}
        <button type="submit" className="all-buttons" disabled={busy}>{busy ? "Enviando…" : register ? "Cadastrar" : "Entrar"}</button>
      </form>
      <button type="button" className="database-secondary" disabled={busy} onClick={() => { setRegister(!register); setError(""); }}>{register ? "Já tenho conta" : "Criar minha conta"}</button>
      {!register&&<p><Link href="/forgot-password">Esqueci minha senha</Link></p>}<p><Link href="/home">Voltar ao catálogo</Link></p>
    </div></section></main>
  );
}
