import { Prisma, type RequestStatus } from "@prisma/client";
import { z } from "zod";
import { getDb } from "../../lib/db";
import { ApiError } from "../../lib/api";
import type { AuthUser } from "../auth/service";
import { canTransition } from "./state";

export const idSchema = z.uuid();
export const requestSchema = z.object({ serviceId: idSchema, description: z.string().trim().min(10).max(2000) }).strict();
export const quoteSchema = z.object({ priceCents: z.number().int().positive().max(2147483647), description: z.string().trim().min(5).max(2000) }).strict();
export const bookingSchema = z.object({ startsAt: z.iso.datetime({ offset: true }) }).strict();
export const statusSchema = z.object({ status: z.enum(["IN_PROGRESS", "COMPLETED", "CANCELLED"]) }).strict();
export const reviewSchema = z.object({ rating: z.number().int().min(1).max(5), comment: z.string().trim().min(1).max(2000) }).strict();
export const pageSchema = z.coerce.number().int().min(1).max(1000);

const requestSelect = {
  id: true, description: true, status: true, createdAt: true, updatedAt: true,
  customer: { select: { displayName: true } },
  service: { select: { id: true, title: true, durationMinutes: true, provider: { select: { slug: true, user: { select: { displayName: true } } } } } },
  quotes: { select: { id: true, priceCents: true, description: true, status: true, createdAt: true }, orderBy: [{ createdAt: "asc" }, { id: "asc" }] },
  booking: { select: { id: true, startsAt: true, endsAt: true, status: true } },
  review: { select: { id: true, rating: true, comment: true, createdAt: true } },
  events: { select: { id: true, fromStatus: true, toStatus: true, createdAt: true, actor: { select: { displayName: true, role: true } } }, orderBy: [{ createdAt: "asc" }, { id: "asc" }] },
} satisfies Prisma.ServiceRequestSelect;

type Tx = Prisma.TransactionClient;
function scope(user: AuthUser): Prisma.ServiceRequestWhereInput {
  return user.role === "CUSTOMER" ? { customerId: user.id } : { service: { provider: { userId: user.id } } };
}
function missing(): never { throw new ApiError(404, "NOT_FOUND", "Solicitação não encontrada."); }
function conflict(message = "Operação incompatível com o estado atual."): never { throw new ApiError(409, "INVALID_STATE", message); }
async function locked(tx: Tx, id: string, user: AuthUser) {
  // FOR UPDATE serializa alterações do mesmo pedido, inclusive aceite e cancelamento.
  const rows = await tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "ServiceRequest" WHERE "id" = ${id}::uuid FOR UPDATE`;
  if (!rows.length) missing();
  const record = await tx.serviceRequest.findFirst({ where: { id, ...scope(user) }, include: { service: { include: { provider: { select: { id: true, userId: true } } } }, booking: true } });
  if (!record) missing();
  return record;
}
async function view(tx: Tx, id: string) { return tx.serviceRequest.findUniqueOrThrow({ where: { id }, select: requestSelect }); }
async function transition(tx: Tx, id: string, from: RequestStatus, to: RequestStatus, user: AuthUser) {
  if (!canTransition(from, to, user.role)) conflict();
  await tx.serviceRequest.update({ where: { id }, data: { status: to } });
  await tx.statusEvent.create({ data: { requestId: id, actorId: user.id, fromStatus: from, toStatus: to } });
}
export async function listRequests(user: AuthUser, page = 1) {
  return getDb().serviceRequest.findMany({ where: scope(user), select: requestSelect, orderBy: [{ createdAt: "desc" }, { id: "asc" }], take: 50, skip: (page - 1) * 50 });
}
export async function getRequest(user: AuthUser, id: string) {
  const record = await getDb().serviceRequest.findFirst({ where: { id, ...scope(user) }, select: requestSelect });
  if (!record) missing();
  return record;
}
export async function createRequest(user: AuthUser, input: z.infer<typeof requestSchema>) {
  if (user.role !== "CUSTOMER") throw new ApiError(403, "FORBIDDEN", "Somente clientes podem solicitar serviços.");
  return getDb().$transaction(async tx => {
    const service = await tx.service.findFirst({ where: { id: input.serviceId, active: true }, select: { id: true, provider: { select: { userId: true } } } });
    if (!service) throw new ApiError(404, "NOT_FOUND", "Serviço não encontrado.");
    if (service.provider.userId === user.id) throw new ApiError(403, "FORBIDDEN", "Não é possível contratar o próprio serviço.");
    const request = await tx.serviceRequest.create({ data: { customerId: user.id, serviceId: service.id, description: input.description } });
    await tx.statusEvent.create({ data: { requestId: request.id, actorId: user.id, toStatus: "REQUESTED" } });
    return view(tx, request.id);
  });
}
export async function sendQuote(user: AuthUser, id: string, input: z.infer<typeof quoteSchema>) {
  if (user.role !== "PROVIDER") throw new ApiError(403, "FORBIDDEN", "Somente o prestador responsável pode enviar orçamento.");
  return getDb().$transaction(async tx => {
    const request = await locked(tx, id, user);
    if (!["REQUESTED", "QUOTED"].includes(request.status)) conflict();
    await tx.quote.create({ data: { requestId: id, priceCents: input.priceCents, description: input.description } });
    if (request.status === "REQUESTED") await transition(tx, id, "REQUESTED", "QUOTED", user);
    return view(tx, id);
  });
}
export async function acceptQuote(user: AuthUser, quoteId: string) {
  if (user.role !== "CUSTOMER") throw new ApiError(403, "FORBIDDEN", "Somente o cliente pode aceitar o orçamento.");
  return getDb().$transaction(async tx => {
    const reference = await tx.quote.findUnique({ where: { id: quoteId }, select: { requestId: true } });
    if (!reference) missing();
    const request = await locked(tx, reference.requestId, user);
    if (request.status !== "QUOTED") conflict("A solicitação não está aguardando aceite.");
    const quote = await tx.quote.findFirst({ where: { id: quoteId, requestId: request.id, status: "PENDING" } });
    if (!quote) conflict("Orçamento indisponível.");
    await tx.quote.update({ where: { id: quoteId }, data: { status: "ACCEPTED" } });
    await tx.quote.updateMany({ where: { requestId: request.id, id: { not: quoteId }, status: "PENDING" }, data: { status: "REJECTED" } });
    await transition(tx, request.id, "QUOTED", "ACCEPTED", user);
    return view(tx, request.id);
  });
}
export async function schedule(user: AuthUser, id: string, input: z.infer<typeof bookingSchema>) {
  if (user.role !== "CUSTOMER") throw new ApiError(403, "FORBIDDEN", "Somente o cliente pode agendar.");
  const startsAt = new Date(input.startsAt);
  if (!Number.isFinite(startsAt.getTime()) || startsAt.getTime() <= Date.now() || startsAt.getTime() > Date.now() + 366 * 86400000) throw new ApiError(422, "INVALID_DATE", "Escolha uma data futura dentro de um ano.");
  try {
    return await getDb().$transaction(async tx => {
      const request = await locked(tx, id, user);
      if (request.status !== "ACCEPTED") conflict("Aceite o orçamento antes de agendar.");
      const endsAt = new Date(startsAt.getTime() + request.service.durationMinutes * 60000);
      // Serializa reservas do mesmo prestador antes de testar o intervalo.
      // NO KEY UPDATE não interfere nas referências FK; a exclusão GiST continua sendo a garantia final.
      await tx.$queryRaw`SELECT "id" FROM "ProviderProfile" WHERE "id" = ${request.service.providerId}::uuid FOR NO KEY UPDATE`;
      const overlap = await tx.booking.findFirst({ where: { providerId: request.service.providerId, status: "ACTIVE", startsAt: { lt: endsAt }, endsAt: { gt: startsAt } }, select: { id: true } });
      if (overlap) throw new ApiError(409, "BOOKING_CONFLICT", "Este horário já está reservado para o prestador.");
      await tx.booking.create({ data: { requestId: id, providerId: request.service.providerId, startsAt, endsAt } });
      await transition(tx, id, "ACCEPTED", "SCHEDULED", user);
      return view(tx, id);
    });
  } catch (error) {
    if ((error instanceof Prisma.PrismaClientKnownRequestError && ["P2004", "P2002"].includes(error.code)) || (error instanceof Error && /booking_no_provider_overlap|23P01/.test(error.message))) throw new ApiError(409, "BOOKING_CONFLICT", "Este horário já está reservado para o prestador.");
    throw error;
  }
}
export async function changeStatus(user: AuthUser, id: string, input: z.infer<typeof statusSchema>) {
  return getDb().$transaction(async tx => {
    const request = await locked(tx, id, user);
    if (!canTransition(request.status, input.status, user.role)) conflict();
    if (input.status === "IN_PROGRESS" && request.booking?.status !== "ACTIVE") conflict("Agendamento ativo necessário.");
    if (input.status === "CANCELLED") {
      await tx.booking.updateMany({ where: { requestId: id, status: "ACTIVE" }, data: { status: "CANCELLED" } });
      await tx.quote.updateMany({ where: { requestId: id, status: "PENDING" }, data: { status: "CANCELLED" } });
    }
    await transition(tx, id, request.status, input.status, user);
    return view(tx, id);
  });
}
export async function createReview(user: AuthUser, id: string, input: z.infer<typeof reviewSchema>) {
  if (user.role !== "CUSTOMER") throw new ApiError(403, "FORBIDDEN", "Somente o cliente pode avaliar.");
  return getDb().$transaction(async tx => {
    const request = await locked(tx, id, user);
    if (request.status !== "COMPLETED") conflict("Avaliações são permitidas somente após a conclusão.");
    if (await tx.review.findUnique({ where: { requestId: id } })) conflict("Este serviço já foi avaliado.");
    await tx.review.create({ data: { requestId: id, rating: input.rating, comment: input.comment } });
    return view(tx, id);
  });
}
