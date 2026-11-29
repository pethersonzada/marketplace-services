import type { RequestStatus, Role } from "@prisma/client";

const transitions: Partial<Record<RequestStatus, Partial<Record<RequestStatus, Role[]>>>> = {
  REQUESTED: { QUOTED: ["PROVIDER"], CANCELLED: ["CUSTOMER", "PROVIDER"] },
  QUOTED: { ACCEPTED: ["CUSTOMER"], CANCELLED: ["CUSTOMER", "PROVIDER"] },
  ACCEPTED: { SCHEDULED: ["CUSTOMER"], CANCELLED: ["CUSTOMER", "PROVIDER"] },
  SCHEDULED: { IN_PROGRESS: ["PROVIDER"], CANCELLED: ["CUSTOMER", "PROVIDER"] },
  IN_PROGRESS: { COMPLETED: ["PROVIDER"] },
};
export function canTransition(from: RequestStatus, to: RequestStatus, role: Role): boolean {
  return transitions[from]?.[to]?.includes(role) ?? false;
}
