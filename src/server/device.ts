import { getCookie, setCookie } from "@tanstack/react-start/server";

import { ensureUser } from "@/server/config-store";
import { seed } from "@/server/seed";

const COOKIE = "device_id";
const ONE_YEAR = 60 * 60 * 24 * 365;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// Once per worker isolate. A failed seed is retried on the next request.
let seeded: Promise<unknown> | undefined;

export const getDeviceId = async (): Promise<string> => {
  await (seeded ??= seed().catch((e) => {
    seeded = undefined;
    throw e;
  }));
  const existing = getCookie(COOKIE);
  const id = existing && UUID.test(existing) ? existing : crypto.randomUUID();
  if (id !== existing)
    setCookie(COOKIE, id, {
      httpOnly: true,
      sameSite: "lax",
      secure: import.meta.env.PROD,
      path: "/",
      maxAge: ONE_YEAR,
    });
  await ensureUser(id); // also covers a valid cookie whose user is gone (e.g. the database was reset)
  return id;
};
