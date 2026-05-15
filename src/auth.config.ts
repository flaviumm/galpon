import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  secret: process.env.AUTH_SECRET ?? (process.env.NODE_ENV === "production" ? undefined : "galpon-inteligente-dev-secret-change-me"),
  pages: {
    signIn: "/login"
  },
  session: {
    strategy: "jwt"
  },
  providers: [],
  callbacks: {
    authorized({ auth: session, request }) {
      const { pathname } = request.nextUrl;
      const publicPaths = ["/login", "/api/auth", "/api/health"];
      const isPublic = publicPaths.some((path) => pathname.startsWith(path));
      return isPublic || Boolean(session?.user);
    }
  }
} satisfies NextAuthConfig;
