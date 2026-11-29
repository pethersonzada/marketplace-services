// Dados fictícios compartilhados, sem persistência.
export const demoItems = Object.freeze([
  Object.freeze({ id: 1, name: "Serviço demonstrativo A", priceCents: 5000 }),
  Object.freeze({ id: 2, name: "Serviço demonstrativo B", priceCents: 3000 }),
]);
export const paymentMethods = Object.freeze(["Cartão de crédito", "Boleto", "PIX"]);
export const categories = Object.freeze(["Informática", "Reformas", "Design & Arte", "Limpeza", "Aulas & Treinamentos"]);
export function totalCents(items) {
  return items.reduce((total, item) => {
    if (!Number.isSafeInteger(item.priceCents) || item.priceCents < 0 || !Number.isSafeInteger(total + item.priceCents)) {
      throw new RangeError("Preço ou total inválido");
    }
    return total + item.priceCents;
  }, 0);
}
export function money(cents) {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(cents / 100);
}
export function validMethod(method) {
  return paymentMethods.includes(method);
}
export function validateDraft({ title, category, description, price, time }) {
  if (![title, category, description, price, time].every(v => typeof v === "string" && v.trim())) return "Preencha todos os campos.";
  if (!categories.includes(category)) return "Selecione uma categoria válida.";
  if (title.trim().length > 120 || description.trim().length > 2000 || time.trim().length > 80) return "Limite de caracteres excedido.";
  if (!/^\d+(\.\d{1,2})?$/.test(price.trim())) return "Informe um preço válido com até duas casas decimais.";
  const [whole, fraction = ""] = price.trim().split(".");
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isSafeInteger(cents) || cents <= 0) return "Informe um preço positivo e válido.";
  return null;
}
