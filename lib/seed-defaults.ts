export const DEFAULT_SEED_USERNAME = "user";
export const DEFAULT_SEED_PASSWORD = "user";

export function getSeedUsername(): string {
  return process.env.SEED_USERNAME?.trim() || DEFAULT_SEED_USERNAME;
}

export function getSeedPassword(): string {
  return process.env.SEED_PASSWORD?.trim() || DEFAULT_SEED_PASSWORD;
}
