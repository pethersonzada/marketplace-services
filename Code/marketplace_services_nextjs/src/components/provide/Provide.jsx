"use client";
import { useState } from "react";
import { categories, validateDraft } from "../../lib/demo.mjs";
import "../../styles/provide.css";
export default function ProvidePage() {
  const [draft, setDraft] = useState({ title: "", category: "", description: "", price: "", time: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  function change(event) {
    const { name, value } = event.target;
    setDraft(previous => ({ ...previous, [name]: value }));
    setError(""); setSuccess(false);
  }
  function submit(event) {
    event.preventDefault();
    const result = validateDraft(draft);
    setError(result ?? ""); setSuccess(!result);
  }
  return (
    <div className="provide-container">
      {error && <div role="alert" className="form-error-overlay">{error}</div>}
      <span className="eyebrow">ESPAÇO DO PRESTADOR · DEMONSTRAÇÃO</span><h1 className="provide-title">Simular cadastro de serviço</h1>
      <p className="provide-subtitle">Use somente informações fictícias. Nada será publicado ou salvo.</p>
      <form className="provide-card" onSubmit={submit}>
        <div className="provide-field">
          <label className="provide-label" htmlFor="title">Título do Serviço</label>
          <input id="title" name="title" className="provide-input" required maxLength={120} value={draft.title} onChange={change} />
        </div>
        <div className="provide-field">
          <label className="provide-label" htmlFor="category">Categoria</label>
          <select id="category" name="category" className="provide-select" required value={draft.category} onChange={change}>
            <option value="">Selecione...</option>
            {categories.map(name => <option key={name} value={name}>{name}</option>)}
          </select>
        </div>
        <div className="provide-field">
          <label className="provide-label" htmlFor="description">Descrição</label>
          <textarea id="description" name="description" className="provide-textarea" required maxLength={2000} value={draft.description} onChange={change} />
        </div>
        <div className="provide-row">
          <div className="provide-field provide-field-half">
            <label className="provide-label" htmlFor="price">Preço Base (R$)</label>
            <input id="price" name="price" className="provide-input" type="number" required min="0.01" step="0.01" value={draft.price} onChange={change} />
          </div>
          <div className="provide-field provide-field-half">
            <label className="provide-label" htmlFor="time">Tempo Médio</label>
            <input id="time" name="time" className="provide-input" required maxLength={80} value={draft.time} onChange={change} />
          </div>
        </div>
        <button className="all-buttons" type="submit">Validar demonstração</button>
        {success && <p role="status" className="toast">Dados de exemplo validados. Nenhum serviço foi publicado ou salvo.</p>}
      </form>
    </div>
  );
}
