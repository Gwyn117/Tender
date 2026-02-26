import { z } from 'zod';

export const CreateLogSchema = z.object({
  habitId: z.number().int(),
  // Ensure date does NOT have .optional() at the end
  date: z
    .string()
    .datetime()
    .or(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)),
  note: z.string().max(200).optional(),
});

export type CreateLogInput = z.infer<typeof CreateLogSchema>;
