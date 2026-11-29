"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Skeleton from "../ui/Skeleton";
import Icon from "../ui/Icon";
import { api, labels, date } from "./client";
export default function RequestList() {
  const [items, setItems] = useState(null); const [error, setError] = useState(""); const [page, setPage] = useState(1); const [filter,setFilter]=useState("ALL");
  useEffect(() => { let active = true; api("/api/requests?page=" + page).then(result => { if (active) setItems(result.requests); }).catch(err => { if (active) setError(err.message); }); return () => { active = false; }; }, [page]);
  const visible=items?.filter(item=>filter==="ALL"||item.status===filter); const active=items?.filter(item=>!["COMPLETED","CANCELLED"].includes(item.status)).length??0;
  return <section className="request-panel dashboard"><span className="eyebrow">SEU ESPAÇO DE TRABALHO</span><h1>Minhas solicitações</h1><p>Acompanhe propostas, horários e o andamento dos serviços.</p>{items&&<><p className="muted">Resumo desta página</p><div className="dashboard-summary"><div><span>Solicitações</span><strong>{items.length}</strong></div><div><span>Em andamento</span><strong>{active}</strong></div><div><span>Concluídas</span><strong>{items.filter(item=>item.status==="COMPLETED").length}</strong></div></div><label className="dashboard-filter">Filtrar estado nesta página<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="ALL">Todos os estados</option>{["REQUESTED","QUOTED","ACCEPTED","SCHEDULED","IN_PROGRESS","COMPLETED","CANCELLED"].map(state=><option key={state} value={state}>{labels[state]}</option>)}</select></label></>}{error && <p role="alert">{error} <Link href="/login">Entrar</Link></p>}
    {!items && !error && <Skeleton/>}{visible?.length===0&&<div className="empty-state"><span className="category-icon"><Icon name="briefcase"/></span><p>Nenhuma solicitação nesta página para este filtro.</p></div>}
    <ul className="request-list">{visible?.map(item=><li key={item.id}><div><Link href={"/requests/"+item.id}>{item.service.title}</Link><p>Criada em {date(item.createdAt)}</p>{item.booking&&<p className="inline-icon"><Icon name="calendar" size={15}/>{date(item.booking.startsAt)}</p>}</div><span className="status-badge" data-state={item.status}>{labels[item.status]}</span></li>)}</ul>
    <div className="request-actions"><button disabled={page === 1} onClick={() => { setItems(null); setError(""); setPage(page - 1); }}>Anterior</button><span>Página {page}</span><button disabled={!items || items.length < 50 || page >= 1000} onClick={() => { setItems(null); setError(""); setPage(page + 1); }}>Próxima</button></div><Link href="/service-providers">Explorar serviços</Link></section>;
}
