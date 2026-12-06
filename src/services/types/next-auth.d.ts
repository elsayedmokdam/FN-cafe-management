import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface User {
    id: string;
    name: string;
    email: string;
    roleSlug?: string;
    isAdmin?: boolean;
    accessToken?: string;
    sessionExpires?: number;
  }
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      roleSlug?: string;
      isAdmin?: boolean;
    };
    sessionExpires?: number;
    error?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    userId?: string;
    roleSlug?: string;
    isAdmin?: boolean;
    accessToken?: string;
    sessionExpires?: number;
    error?: string;
  }
}
