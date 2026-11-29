"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
export default function SessionMenu() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/auth/session", { signal: controller.signal }).then(async response => {
      if (!response.ok) throw new Error(); setUser((await response.json()).user);
    }).catch(error => { if (error.name !== "AbortError") setError("Sessão indisponível."); });
    return () => controller.abort();
  }, []);
  async function logout() {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      if (!response.ok) throw new Error();
      window.location.assign("/home");
    } catch { setError("Não foi possível sair."); }
  }
  return <div className="session-menu">
    {error && <span role="alert">{error}</span>}
    {user ? <><span className="session-identity"><span className="session-avatar" aria-hidden="true">{user.displayName.slice(0,1).toUpperCase()}</span><span className="session-name">{user.displayName}<small>{user.role === "PROVIDER" ? "Prestador" : "Cliente"}</small></span></span><Link href="/requests">Minhas solicitações</Link>{user.provider && <Link href={"/profile/" + user.provider.slug}>Meu perfil</Link>}<button type="button" className="button-secondary" onClick={logout}>Sair</button></> : <Link href="/login" className="all-buttons">Entrar</Link>}
  </div>;
}
