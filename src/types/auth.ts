import type { Role, UserStatus } from "./models";

// The logged-in user, attached to req.user by verifyToken
export type AuthUser = {
  id: string;
  name: string;
  email: string;
  image?: string;
  role: Role;
  status: UserStatus;
};

// What the client's /api/token signs
export type TokenPayload = {
  email: string;
};
