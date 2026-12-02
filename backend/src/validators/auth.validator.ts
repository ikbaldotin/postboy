import { z } from "zod";

export const registerSchema = z.object({
  name: z
    .string()
    .min(3, { message: "Name must be at least 3 characters long" }),
  email: z.email({ message: "Invalid email address" }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters long" }),
});

export type registerDTO = z.infer<typeof registerSchema>;
export const loginSchema = z.object({
  email: z.email({ message: "Invalid email address" }),
  password: z.string(),
});
export type loginDTO = z.infer<typeof loginSchema>;
export const changePasswordSchema = z.object({
  currentPassword: z.string(),
  newPassword: z
    .string()
    .min(6, { message: "New Password must be at least 6 characters long" }),
});

export type changePasswordDTO = z.infer<typeof changePasswordSchema>;
