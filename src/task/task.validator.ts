import z from "zod";

export const createTaskSchema = z.object({
  title: z
    .string({ error: "Title is required" })
    .min(3, { error: "Title must be at least 3 characters long" }),
  description: z
    .string({ error: "Description is required" })
    .min(5, { error: "Description must be at least 5 characters long" }),
});

export const updateTaskSchema = z.object({
  title: z
    .string({ error: "Title is required" })
    .min(3, { error: "Title must be at least 3 characters long" })
    .optional(),
  description: z
    .string({ error: "Description is required" })
    .min(5, { error: "Description must be at least 5 characters long" })
    .optional(),
});

export type createTaskDTO = z.infer<typeof createTaskSchema>;
export type updateTaskDTO = z.infer<typeof updateTaskSchema>;
