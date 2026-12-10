import "server-only";
import { cookies } from "next/headers";
import { isDemoModeEnabled } from "@/lib/auth/demo-mode";
import { SESSION_COOKIE, SESSION_MAX_AGE_SECONDS, signSession, verifySession } from "@/lib/auth/session";
import { DemoDisabledError } from "@/lib/services/errors";
import {
  authenticate,
  createUser,
  findUserById,
  getDemoUser,
} from "@/lib/services/local/store";
import type { Role, User } from "@/lib/services/types";

const isProduction = process.env.NODE_ENV === "production";

async function setSessionCookie(userId: string): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE, signSession(userId), {
    httpOnly: true,
    sameSite: "lax",
    secure: isProduction,
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function getCurrentUser(): Promise<User | null> {
  const store = await cookies();
  const userId = verifySession(store.get(SESSION_COOKIE)?.value);
  if (!userId) return null;
  return findUserById(userId);
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) throw new Error("AUTH_REQUIRED");
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role !== "admin") throw new Error("ADMIN_REQUIRED");
  return user;
}

export async function login(email: string, password: string): Promise<User> {
  const user = authenticate(email, password);
  await setSessionCookie(user.id);
  return user;
}

export async function register(input: {
  email: string;
  password: string;
  fullName: string;
}): Promise<User> {
  const user = createUser(input);
  await setSessionCookie(user.id);
  return user;
}

export async function demoLogin(role: Role): Promise<User> {
  if (!isDemoModeEnabled()) throw new DemoDisabledError();
  const user = getDemoUser(role);
  await setSessionCookie(user.id);
  return user;
}

export async function logout(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}
