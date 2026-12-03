import { z } from "zod";

export const workspaceSchema = z.object({
  name: z.string().min(1, "Workspace name is required"),
  description: z.string().optional(),
});

export type workspaceDTO = z.infer<typeof workspaceSchema>;
