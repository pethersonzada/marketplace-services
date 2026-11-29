"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import CheckoutSteps from "../checkout/CheckoutSteps";
import { demoItems, totalCents, money, paymentMethods, validMethod } from "../../lib/demo.mjs";
import "../../styles/payment.css";

export default function Payment() {
  const [method, setMethod] = useState(paymentMethods[0]);
  const [error, setError] = useState("");
  const router = useRouter();
  function confirm(event) {
    event.preventDefault();
    if (!validMethod(method)) { setError("Selecione um método válido."); return; }
    router.push("/finished");
  }
  return (
    <div className="checkout-page">
      <form className="checkout-form-container" onSubmit={confirm}>
        <CheckoutSteps step={2}/><span className="eyebrow">AMBIENTE DE SIMULAÇÃO</span><h1 className="checkout-title">Pagamento simulado</h1>
        <p className="notice">Não há cobrança, QR code, boleto, coleta de cartão ou pedido real.</p>
        <hr className="checkout-divider" />
        {error && <p role="alert">{error}</p>}
        <fieldset>
          <legend>Meio de pagamento ilustrativo</legend>
          <div className="payment-methods">
            {paymentMethods.map(label => <label className={`option ${method === label ? "active" : ""}`} key={label}>
              <input type="radio" name="payment" value={label} checked={method === label} onChange={() => { setMethod(label); setError(""); }} />
              {label}
            </label>)}
          </div>
        </fieldset>
        <button type="submit" className="btn btn-pay">Concluir demonstração</button>
        <button type="button" className="btn btn-cancel" onClick={() => router.push("/checkout")}>Cancelar</button>
      </form>
      <div className="order-summary-container fade-in">
        <h2 className="summary-title">Resumo demonstrativo</h2>
        {demoItems.map(item => <div className="product-item" key={item.id}><span className="product-name">{item.name}</span><span className="product-price">{money(item.priceCents)}</span></div>)}
        <hr className="divider" />
        <div className="total-row"><span>Total</span><strong className="total-price">{money(totalCents(demoItems))}</strong></div>
      </div>
    </div>
  );
}
