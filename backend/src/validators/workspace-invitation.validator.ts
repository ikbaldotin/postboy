import { z } from "zod";

export const createInvitationSchema = z.object({
  email: z.email(),
  role: z.enum(["ADMIN", "MEMBER"]).default("MEMBER"),
});
export const invitationTokenSchema = z.object({
  token: z.string().min(32).max(512),
});
