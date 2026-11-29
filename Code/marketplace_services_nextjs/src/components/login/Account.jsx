"use client";
import { useRouter } from "next/navigation";
import "../../styles/account.css";

export default function Account() {
  const router = useRouter();
  return (
    <div className="account-both-sides">
      <div className="account-left-side">
        <div className="greeting-top"><h1>Olá, Seja</h1></div>
        <h1>Bem Vindo!</h1>
      </div>
      <div className="account-right-side">
        <div className="login-content">
          <h1>Acesso demonstrativo</h1>
          <p>Este protótipo não possui cadastro, autenticação ou sessão. Não informe credenciais reais.</p>
          <button className="all-buttons" type="button" onClick={() => router.push("/home")}>Entrar na demonstração</button>
        </div>
      </div>
    </div>
  );
}
