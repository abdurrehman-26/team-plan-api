import { z } from "zod";

export const registerUserSchema = z.object({
  name: z
    .string({ error: "Name is Required" })
    .min(3, { error: "Name must be at least 3 characters long" })
    .max(50, { error: "Name can't be more than 50 characters long" }),
  email: z.email({ error: "Enter a valid email address" }),
  password: z
    .string({ error: "Password is required" })
    .min(6, { error: "Password must be at least 6 characters" })
    .regex(/[a-z]/, {
      message: "Password must contain at least one lowercase letter",
    })
    .regex(/[A-Z]/, {
      message: "Password must contain at least one uppercase letter",
    })
    .regex(/[^a-zA-Z0-9]/, {
      message: "Password must contain at least one symbol",
    }),
});

export const loginUserSchema = z.object({
  email: z.email({ error: "Email is required" }),
  password: z
    .string({ error: "Password is required" })
    .min(6, { error: "Password must be at least 6 characters" })
    .regex(/[a-z]/, {
      message: "Password must contain at least one lowercase letter",
    })
    .regex(/[A-Z]/, {
      message: "Password must contain at least one uppercase letter",
    })
    .regex(/[^a-zA-Z0-9]/, {
      message: "Password must contain at least one symbol",
    }),
});

export type RegisterUserDTO = z.infer<typeof registerUserSchema>;
export type LoginUserDTO = z.infer<typeof loginUserSchema>;
