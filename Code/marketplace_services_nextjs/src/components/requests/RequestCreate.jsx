"use client";
import { useState } from "react";
import Link from "next/link";
import { api } from "./client";
export default function RequestCreate({ serviceId }) {
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError("");
    const description = new FormData(event.currentTarget).get("description");
    try { const result = await api("/api/requests", "POST", { serviceId, description }); window.location.assign("/requests/" + result.request.id); }
    catch (err) { setError(err.message); setBusy(false); }
  }
  return <section className="request-panel"><div className="breadcrumb"><Link href="/service-providers">Catálogo</Link><span>/</span><span>Nova solicitação</span></div><span className="eyebrow">ETAPA 01 · SOLICITAÇÃO</span><h1>Solicitar serviço</h1><p>Entre com uma conta de cliente para solicitar um orçamento. Não há cobrança nesta etapa.</p><Link href="/login">Entrar ou criar conta</Link>
    <form onSubmit={submit} aria-busy={busy}><label>Descrição da necessidade<textarea name="description" required minLength={10} maxLength={2000} /></label><button disabled={busy}>{busy?"Enviando…":"Enviar solicitação"}</button></form>
    {error && <p role="alert">{error}</p>}<Link href="/service-providers">Voltar ao catálogo</Link></section>;
}
