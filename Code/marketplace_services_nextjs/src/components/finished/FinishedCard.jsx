import Link from "next/link";
import "../../styles/finished.css";
export default function FinishedCard() {
  return (
    <div className="checkout-page">
      <div className="checkout-form-container">
        <h1 className="checkout-title">Demonstração concluída</h1>
        <hr className="checkout-divider" />
        <p className="success-message">Fluxo de demonstração concluído.</p>
        <p className="success-subtitle">Nenhum pedido foi criado, nenhuma cobrança foi realizada e nenhum e-mail foi enviado.</p>
        <Link href="/home" className="btn btn-pay">Voltar ao início</Link>
      </div>
    </div>
  );
}
