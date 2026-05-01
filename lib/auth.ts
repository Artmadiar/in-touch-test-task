import { jwtVerify, SignJWT } from "jose";

const encoder = new TextEncoder();
const tokenLifetime = "7d";

export const AUTH_COOKIE_NAME = "token";

type TokenPayload = {
  userId: string;
  username: string;
};

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set");
  }
  return encoder.encode(secret);
}

export async function signAuthToken(payload: TokenPayload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(tokenLifetime)
    .sign(getJwtSecret());
}

export async function verifyAuthToken(token: string) {
  const result = await jwtVerify<TokenPayload>(token, getJwtSecret());
  return result.payload;
}
