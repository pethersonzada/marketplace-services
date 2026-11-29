export function isDatabaseMode(): boolean {return process.env.MARKETPLACE_MODE !== "demo" && Boolean(process.env.DATABASE_URL?.trim());}
