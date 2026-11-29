"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api, labels, date } from "./client";
export default function RequestList() {
  const [items, setItems] = useState(null); const [error, setError] = useState(""); const [page, setPage] = useState(1);
  useEffect(() => { let active = true; api("/api/requests?page=" + page).then(result => { if (active) setItems(result.requests); }).catch(err => { if (active) setError(err.message); }); return () => { active = false; }; }, [page]);
  return <section className="request-panel"><h1>Minhas solicitações</h1>{error && <p role="alert">{error} <Link href="/login">Entrar</Link></p>}
    {!items && !error && <p>Carregando…</p>}{items?.length === 0 && <p>Nenhuma solicitação nesta página.</p>}
    <ul>{items?.map(item => <li key={item.id}><Link href={"/requests/" + item.id}>{item.service.title}</Link><p>{labels[item.status]} · {date(item.createdAt)}</p></li>)}</ul>
    <div className="request-actions"><button disabled={page === 1} onClick={() => { setItems(null); setError(""); setPage(page - 1); }}>Anterior</button><span>Página {page}</span><button disabled={!items || items.length < 50 || page >= 1000} onClick={() => { setItems(null); setError(""); setPage(page + 1); }}>Próxima</button></div><Link href="/service-providers">Explorar serviços</Link></section>;
}
