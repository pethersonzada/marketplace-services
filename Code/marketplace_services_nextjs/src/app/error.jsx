"use client";
export default function ErrorPage({reset}){return <main className="shell page-section"><section className="empty-state"><h1>Serviço temporariamente indisponível</h1><p>Não foi possível carregar os dados. Tente novamente.</p><button className="all-buttons" onClick={reset}>Tentar novamente</button><a href="/home">Voltar ao início</a></section></main>;}
