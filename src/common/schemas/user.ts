import * as z from "zod";

export const nicknameSchema = z
  .string()
  .trim()
  .max(20, "Keep it under 20 characters")
  .regex(/^[\w.-]*$/, "Use letters, numbers, . _ or -");

export const mePatchSchema = z.object({ nickname: nicknameSchema });

export type MePatch = z.infer<typeof mePatchSchema>;
