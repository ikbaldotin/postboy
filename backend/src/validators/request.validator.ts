import { z } from "zod";
const jsonObjectSchema = z.record(z.string(), z.json());
export const requestValidator = z.object({
  name: z
    .string()
    .min(1, { message: "Name is required" })
    .max(50, { message: "Name must be less than 50 characters" }),
  method: z
    .enum(["GET", "POST", "PUT", "DELETE"], {
      message: "Method must be one of GET, POST, PUT, DELETE",
    })
    .default("GET"),
  url: z.url({ message: "Invalid URL" }),
  parameters: jsonObjectSchema.optional(),
  headers: jsonObjectSchema.optional(),
  body: z.string().optional(),
});
export type requestDTO = z.infer<typeof requestValidator>;

export const updateRequestValidator = requestValidator
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update",
  });
export type updateRequestDTO = z.infer<typeof updateRequestValidator>;
