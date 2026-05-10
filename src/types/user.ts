import type { UserId } from "./_brand";

export type UserRole = "owner" | "admin" | "viewer";

export interface User {
  id: UserId;
  name: string;
  email: string;
  role: UserRole;
}
