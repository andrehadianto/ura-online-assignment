import { getCookie, setCookie } from "@tanstack/react-start/server";
import { randomUUID } from "node:crypto";

import { ensureUser } from "@/server/config-store";

const COOKIE = "device_id";
const ONE_YEAR = 60 * 60 * 24 * 365;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export const getDeviceId = (): string => {
  const existing = getCookie(COOKIE);
  const id = existing && UUID.test(existing) ? existing : randomUUID();
  if (id !== existing)
    setCookie(COOKIE, id, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: ONE_YEAR,
    });
  ensureUser(id); // also covers a valid cookie whose user is gone (e.g. data/ was deleted)
  return id;
};
