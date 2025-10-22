import z from "zod";

export const crateTeamSchema = z.object({
  name: z
    .string({ error: "name is required" })
    .min(3, { error: "name must be at least 3 characters long" }),
});

export const updateTeamSchema = z.object({
  name: z
    .string({ error: "name is required" })
    .min(3, { error: "name must be at least 3 characters long" })
    .optional(),
});

export type updatedTeamDTO = z.infer<typeof updateTeamSchema>;
