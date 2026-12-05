import { z } from "zod";
export const collectionValidator = z.object({
  name: z.string().min(1, { message: "Collection name is required" }),
  description: z.string().optional(),
});
export type collectionDTO = z.infer<typeof collectionValidator>;
