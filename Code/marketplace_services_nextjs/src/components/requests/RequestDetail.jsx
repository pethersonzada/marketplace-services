"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { money } from "../../lib/demo.mjs";
import { api, labels, date, cents } from "./client";
export default function RequestDetail({ id }) {
  const [item, setItem] = useState(null); const [user, setUser] = useState(null); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  const root = "/api/requests/" + id;
  useEffect(() => { let active = true; Promise.all([api(root), api("/api/auth/session")]).then(([detail, session]) => { if (active) { setItem(detail.request); setUser(session.user); } }).catch(err => { if (active) setError(err.message); }); return () => { active = false; }; }, [root]);
  async function mutate(path, method, body) {
    setBusy(true); setError("");
    try { setItem((await api(path, method, body)).request); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  function form(event, path, transform) {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    try { mutate(path, "POST", transform(data)); } catch (err) { setError(err.message); }
  }
  if (!item || !user) return <section className="request-panel"><h1>Solicitação</h1>{error ? <p role="alert">{error} <Link href="/login">Entrar</Link></p> : <p>Carregando…</p>}<Link href="/requests">Voltar</Link></section>;
  const customer = user.role === "CUSTOMER", status = item.status;
  return <section className="request-panel"><h1>{item.service.title}</h1><p>{item.description}</p><p>Cliente: {item.customer.displayName} · Prestador: {item.service.provider.user.displayName}</p><p data-testid="request-status" role="status">{labels[status]}</p>
    {error && <p role="alert">{error}</p>}
    <fieldset disabled={busy}><legend>Orçamentos</legend>{item.quotes.length === 0 && <p>Nenhum orçamento recebido.</p>}
      {item.quotes.map(quote => <article key={quote.id}><p>{money(quote.priceCents)} · {labels[quote.status]}</p><p>{quote.description}</p>{customer && status === "QUOTED" && quote.status === "PENDING" && <button onClick={() => mutate("/api/quotes/" + quote.id + "/accept", "POST", {})}>Aceitar orçamento</button>}</article>)}
      {!customer && ["REQUESTED","QUOTED"].includes(status) && <form onSubmit={e => form(e, root + "/quotes", d => ({ priceCents: cents(d.get("price")), description: d.get("description") }))}><label>Valor do orçamento (R$)<input name="price" type="number" min="0.01" max="21474836.47" step="0.01" required /></label><label>Descrição do orçamento<textarea name="description" minLength={5} maxLength={2000} required /></label><button>Enviar orçamento</button></form>}
    </fieldset>
    <fieldset disabled={busy}><legend>Agendamento e andamento</legend>
      {item.booking && <p>{date(item.booking.startsAt)} até {date(item.booking.endsAt)} · {labels[item.booking.status]}</p>}
      {customer && status === "ACCEPTED" && <form onSubmit={e => form(e, root + "/booking", d => ({ startsAt: new Date(d.get("startsAt")).toISOString() }))}><label>Data e hora de início (horário local)<input name="startsAt" type="datetime-local" required /></label><p>Duração: {item.service.durationMinutes} minutos. O servidor verifica conflitos.</p><button>Confirmar agendamento</button></form>}
      {!customer && status === "SCHEDULED" && <button onClick={() => mutate(root + "/status", "PATCH", { status: "IN_PROGRESS" })}>Iniciar serviço</button>}
      {!customer && status === "IN_PROGRESS" && <button onClick={() => mutate(root + "/status", "PATCH", { status: "COMPLETED" })}>Concluir serviço</button>}
      {["REQUESTED","QUOTED","ACCEPTED","SCHEDULED"].includes(status) && <button onClick={() => { if (window.confirm("Cancelar esta solicitação?")) mutate(root + "/status", "PATCH", { status: "CANCELLED" }); }}>Cancelar solicitação</button>}
    </fieldset>
    <fieldset disabled={busy}><legend>Avaliação</legend>
      {item.review ? <p>Nota {item.review.rating}/5 · {item.review.comment}</p> : customer && status === "COMPLETED" ? <form onSubmit={e => form(e, root + "/review", d => ({ rating: Number(d.get("rating")), comment: d.get("comment") }))}><label>Nota<select name="rating" defaultValue="5">{[1,2,3,4,5].map(n => <option key={n}>{n}</option>)}</select></label><label>Comentário<textarea name="comment" maxLength={2000} required /></label><button>Publicar avaliação</button></form> : <p>Disponível após conclusão pelo cliente responsável.</p>}
    </fieldset>
    <h2>Histórico de status</h2><ol>{item.events.map(event => <li key={event.id}>{labels[event.toStatus]} · {event.actor.displayName} · {date(event.createdAt)}</li>)}</ol><Link href="/requests">Voltar às solicitações</Link></section>;
}
