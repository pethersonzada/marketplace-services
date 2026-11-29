import Link from "next/link";
import CheckoutSteps from "./CheckoutSteps";
import { demoItems, totalCents, money } from "../../lib/demo.mjs";
import "../../styles/checkout.css";

export default function CheckoutCard() {
  return (
    <div className="alinhar">
      <div className="checkout-card">
        <CheckoutSteps step={1}/><span className="eyebrow">CHECKOUT DEMONSTRATIVO</span><h1 className="checkout-card-title">Resumo demonstrativo</h1>
        <p className="notice">Itens fictícios. Nenhum serviço foi contratado.</p>
        <div className="checkout-items">
          {demoItems.map(item => <div className="checkout-item" key={item.id}><span>{item.name}</span><span>{money(item.priceCents)}</span></div>)}
        </div>
        <div className="checkout-total"><span>Total:</span><strong>{money(totalCents(demoItems))}</strong></div>
        <div className="alinhar"><Link href="/payment" className="all-buttons">Continuar simulação</Link></div>
      </div>
    </div>
  );
}
