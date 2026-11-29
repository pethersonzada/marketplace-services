export function isDatabaseMode(): boolean {
  return process.env.MARKETPLACE_MODE === "database";
}
