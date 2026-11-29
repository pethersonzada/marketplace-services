"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Skeleton from "../ui/Skeleton";
import Icon from "../ui/Icon";
import "../../styles/database.css";
export default function RealProvide({ categories }) {
  const [user, setUser] = useState(undefined);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/auth/session", { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error();
      const result = await response.json(); setUser(result.user);
    }).catch(error => { if (error.name !== "AbortError") { setUser(null); setError("Não foi possível consultar sua sessão."); } });
    return () => controller.abort();
  }, []);
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setError(""); setSaved(null);
    const form = new FormData(event.currentTarget);
    const price = String(form.get("price") ?? "");
    if (!/^\d+(\.\d{1,2})?$/.test(price)) { setError("Informe um preço válido."); return; }
    const [whole, fraction = ""] = price.split(".");
    const priceCents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
    if (!Number.isSafeInteger(priceCents) || priceCents <= 0 || priceCents > 2147483647) { setError("Preço fora do intervalo permitido."); return; }
    setBusy(true);
    const element = event.currentTarget;
    try {
      const response = await fetch("/api/services", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: form.get("title"), description: form.get("description"), category: form.get("category"), priceCents, durationMinutes: Number(form.get("duration")) }) });
      const result = await response.json();
      if (!response.ok) { setError(result.error?.message ?? "Não foi possível publicar."); return; }
      setSaved(result.service); element.reset();
    } catch { setError("Falha de conexão. Tente novamente."); }
    finally { setBusy(false); }
  }
  return (
    <main className="database-panel">
      <span className="eyebrow">ESPAÇO DO PRESTADOR</span><h1>Publicar serviço</h1><p>Apresente sua especialidade com uma descrição clara, preço base e duração estimada.</p><div className="form-tip"><Icon name="briefcase"/><span>Os serviços publicados aparecem no catálogo e podem receber solicitações de orçamento.</span></div>
      {error && <p role="alert">{error}</p>}
      {user === undefined ? <Skeleton label="Consultando sessão…"/> : !user ? <p><Link href="/login">Entre ou cadastre-se</Link> como prestador para publicar.</p> : user.role !== "PROVIDER" ? <p>Somente contas de prestador podem publicar serviços.</p> : (
        <form className="database-form" onSubmit={submit} aria-busy={busy}>
          <label>Título do serviço<input name="title" required minLength={2} maxLength={120} /></label>
          <label>Categoria<select name="category" required><option value="">Selecione</option>{categories.map(category => <option key={category.slug} value={category.slug}>{category.name}</option>)}</select></label>
          <label>Descrição<textarea name="description" required minLength={5} maxLength={2000} /></label>
          <label>Preço base (R$)<input name="price" type="number" min="0.01" step="0.01" required /></label>
          <label>Duração (minutos)<input name="duration" type="number" min="1" max="1440" step="1" required /></label>
          <button type="submit" className="all-buttons" disabled={busy}>{busy ? "Publicando…" : "Publicar"}</button>
        </form>
      )}
      {saved && <p role="status" className="toast">Serviço publicado. <Link href={"/profile/" + saved.provider.slug}>Ver meu perfil</Link></p>}
    </main>
  );
}
