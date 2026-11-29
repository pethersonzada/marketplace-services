export const labels = { REQUESTED: "Solicitado", QUOTED: "Orçado", ACCEPTED: "Aceito", SCHEDULED: "Agendado", IN_PROGRESS: "Em andamento", COMPLETED: "Concluído", CANCELLED: "Cancelado", PENDING: "Pendente", REJECTED: "Recusado", ACTIVE: "Ativo" };
export async function api(path, method = "GET", data) {
  const response = await fetch(path, { method, cache: "no-store", ...(data !== undefined ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) } : {}) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || "Não foi possível concluir a operação.");
  return result;
}
export function date(value) { return new Date(value).toLocaleString("pt-BR"); }
export function cents(value) { return Math.round(Number(value) * 100); }
