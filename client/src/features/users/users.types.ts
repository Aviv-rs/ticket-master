import { z } from "zod";

const UserDtoSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.email().optional(),
  created_at: z.string().optional(),
});

export const UserSchema = UserDtoSchema.transform((user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  createdAt: user.created_at,
}));

export type User = z.infer<typeof UserSchema>;
