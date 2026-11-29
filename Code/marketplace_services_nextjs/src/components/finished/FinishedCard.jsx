import Link from "next/link";
import CheckoutSteps from "../checkout/CheckoutSteps";
import Icon from "../ui/Icon";
import "../../styles/finished.css";
export default function FinishedCard() {
  return (
    <div className="checkout-page">
      <div className="checkout-form-container">
        <CheckoutSteps step={3}/><div className="confirmation-icon"><Icon name="check" size={32}/></div><h1 className="checkout-title">Demonstração concluída</h1>
        <hr className="checkout-divider" />
        <p className="success-message">Fluxo de demonstração concluído.</p>
        <p className="success-subtitle">Nenhum pedido foi criado, nenhuma cobrança foi realizada e nenhum e-mail foi enviado.</p>
        <Link href="/home" className="btn btn-pay">Voltar ao início</Link>
      </div>
    </div>
  );
}
