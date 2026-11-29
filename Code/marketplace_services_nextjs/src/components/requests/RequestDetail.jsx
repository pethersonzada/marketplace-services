"use client";
import { useEffect, useState, useRef } from "react";
import Timeline from "./Timeline";
import Skeleton from "../ui/Skeleton";
import Icon from "../ui/Icon";
import Link from "next/link";
import { money } from "../../lib/demo.mjs";
import { api, labels, date, cents } from "./client";
export default function RequestDetail({ id }) {
  const [item, setItem] = useState(null); const [user, setUser] = useState(null); const [error, setError] = useState(""); const [busy, setBusy] = useState(false); const [feedback,setFeedback]=useState(""); const cancelDialog=useRef(null);
  const root = "/api/requests/" + id;
  useEffect(() => { let active = true; Promise.all([api(root), api("/api/auth/session")]).then(([detail, session]) => { if (active) { setItem(detail.request); setUser(session.user); } }).catch(err => { if (active) setError(err.message); }); return () => { active = false; }; }, [root]);
  async function mutate(path, method, body) {
    setBusy(true); setError(""); setFeedback("");
    try { setItem((await api(path, method, body)).request); setFeedback("Solicitação atualizada com sucesso."); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  function form(event, path, transform) {
    event.preventDefault(); const data = new FormData(event.currentTarget);
    try { mutate(path, "POST", transform(data)); } catch (err) { setError(err.message); }
  }
  if (!item || !user) return <section className="request-panel"><h1>Solicitação</h1>{error ? <p role="alert">{error} <Link href="/login">Entrar</Link></p> : <Skeleton/>}<Link href="/requests">Voltar</Link></section>;
  const customer = user.role === "CUSTOMER", status = item.status;
  return <section className="request-panel request-detail"><div className="breadcrumb"><Link href="/requests">Minhas solicitações</Link><span>/</span><span>Detalhes</span></div><span className="eyebrow">ACOMPANHAMENTO DO SERVIÇO</span><h1>{item.service.title}</h1><p>{item.description}</p><p>Cliente: {item.customer.displayName} · Prestador: {item.service.provider.user.displayName}</p><p data-testid="request-status" role="status" className="status-badge" data-state={status}>{labels[status]}</p><Timeline item={item}/>{feedback&&<p className="toast" role="status">{feedback}</p>}
    {error && <p role="alert">{error}</p>}
    <fieldset disabled={busy}><legend>Orçamentos</legend>{item.quotes.length === 0 && <p>Nenhum orçamento recebido.</p>}
      {item.quotes.map(quote => <article key={quote.id}><div className="quote-heading"><strong>{money(quote.priceCents)}</strong><span className="status-badge neutral">{labels[quote.status]}</span></div><p>{quote.description}</p>{customer && status === "QUOTED" && quote.status === "PENDING" && <button onClick={() => mutate("/api/quotes/" + quote.id + "/accept", "POST", {})}>Aceitar orçamento</button>}</article>)}
      {!customer && ["REQUESTED","QUOTED"].includes(status) && <form onSubmit={e => form(e, root + "/quotes", d => ({ priceCents: cents(d.get("price")), description: d.get("description") }))}><label>Valor do orçamento (R$)<input name="price" type="number" min="0.01" max="21474836.47" step="0.01" required /></label><label>Descrição do orçamento<textarea name="description" minLength={5} maxLength={2000} required /></label><button>Enviar orçamento</button></form>}
    </fieldset>
    <fieldset disabled={busy}><legend>Agendamento e andamento</legend>
      {item.booking && <div className="booking-summary"><Icon name="calendar" size={24}/><div><strong>Horário reservado</strong><p>{date(item.booking.startsAt)} até {date(item.booking.endsAt)} · {labels[item.booking.status]}</p></div></div>}
      {customer && status === "ACCEPTED" && <form onSubmit={e => form(e, root + "/booking", d => ({ startsAt: new Date(d.get("startsAt")).toISOString() }))}><label>Data e hora de início (horário local)<input name="startsAt" type="datetime-local" required /></label><p>Duração: {item.service.durationMinutes} minutos. O servidor verifica conflitos.</p><button>Confirmar agendamento</button></form>}
      {!customer && status === "SCHEDULED" && <button onClick={() => mutate(root + "/status", "PATCH", { status: "IN_PROGRESS" })}>Iniciar serviço</button>}
      {!customer && status === "IN_PROGRESS" && <button onClick={() => mutate(root + "/status", "PATCH", { status: "COMPLETED" })}>Concluir serviço</button>}
      {["REQUESTED","QUOTED","ACCEPTED","SCHEDULED"].includes(status) && <button className="danger-button" onClick={()=>cancelDialog.current?.showModal()}>Cancelar solicitação</button>}
    </fieldset>
    {item.booking&&<section className="surface profile-section"><h2>{status==="CANCELLED"?"Reserva cancelada":"Resumo da contratação"}</h2><p>Protocolo: <strong className="protocol">{item.id}</strong></p><p>Serviço: {item.service.title}</p><p>Agendamento: {date(item.booking.startsAt)} até {date(item.booking.endsAt)}</p><p>Valor acordado: {item.quotes.find(q=>q.status==="ACCEPTED")?money(item.quotes.find(q=>q.status==="ACCEPTED").priceCents):"Consulte o orçamento"}</p><p>Status registrado: {labels[status]}</p><p className="notice">Pagamento combinado diretamente entre cliente e prestador. Nenhuma cobrança ou quitação é confirmada pela plataforma. Este resumo não é comprovante fiscal ou de pagamento.</p><button type="button" className="button-secondary" onClick={()=>window.print()}>Imprimir resumo</button></section>}
    <fieldset disabled={busy}><legend>Avaliação</legend>
      {item.review ? <p>Nota {item.review.rating}/5 · {item.review.comment}</p> : customer && status === "COMPLETED" ? <form onSubmit={e => form(e, root + "/review", d => ({ rating: Number(d.get("rating")), comment: d.get("comment") }))}><label>Nota<select name="rating" defaultValue="5">{[1,2,3,4,5].map(n => <option key={n}>{n}</option>)}</select></label><label>Comentário<textarea name="comment" maxLength={2000} required /></label><button>Publicar avaliação</button></form> : <p>Disponível após conclusão pelo cliente responsável.</p>}
    </fieldset>
    <dialog ref={cancelDialog} aria-labelledby="cancel-title"><h2 id="cancel-title">Cancelar esta solicitação?</h2><p>O cancelamento encerra a solicitação e libera a reserva, se houver.</p><div className="request-actions"><button type="button" className="button-secondary" onClick={()=>cancelDialog.current?.close()}>Manter solicitação</button><button type="button" className="danger-button" onClick={()=>{cancelDialog.current?.close();mutate(root+"/status","PATCH",{status:"CANCELLED"});}}>Confirmar cancelamento</button></div></dialog><h2>Histórico de status</h2><ol className="event-list">{item.events.map(event => <li key={event.id}>{labels[event.toStatus]} · {event.actor.displayName} · {date(event.createdAt)}</li>)}</ol><Link href="/requests">Voltar às solicitações</Link></section>;
}
