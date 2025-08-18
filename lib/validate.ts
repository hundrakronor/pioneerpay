import { z } from "zod";
export const createLinkSchema = z.object({
  title: z.string().min(1).max(120),
  amount: z.number().positive(),
});
