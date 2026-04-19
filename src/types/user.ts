export interface AppUser {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  role: "admin" | "user";
  createdAt: string;
  ordersCount: number;
}
