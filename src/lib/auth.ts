import type { NextAuthOptions } from "next-auth";
import GitHubProvider from "next-auth/providers/github";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "@/lib/prisma";

export type AdminConfiguration = {
  ready: boolean;
  missing: string[];
};

function isUsableEnvironmentValue(value: string | undefined) {
  return Boolean(value && !value.includes("USER:PASSWORD") && !value.includes("generate-a-long-random-secret") && !value.includes("example.com"));
}

export function getAdminConfiguration(): AdminConfiguration {
  const required = [
    ["DATABASE_URL", process.env.DATABASE_URL],
    ["NEXTAUTH_SECRET (or AUTH_SECRET)", process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET],
    ["NEXTAUTH_URL (or AUTH_URL)", process.env.NEXTAUTH_URL ?? process.env.AUTH_URL],
    ["GITHUB_ID", process.env.GITHUB_ID],
    ["GITHUB_CLIENT_SECRET", process.env.GITHUB_CLIENT_SECRET],
    ["ADMIN_EMAIL", process.env.ADMIN_EMAIL],
  ] as const;
  const missing = required.filter(([, value]) => !isUsableEnvironmentValue(value)).map(([name]) => name);
  return { ready: missing.length === 0, missing };
}

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as NextAuthOptions["adapter"],
  secret: process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET,
  session: { strategy: "database" },
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_ID ?? "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      const allowedEmail = process.env.ADMIN_EMAIL;
      return Boolean(allowedEmail && user.email && user.email.toLowerCase() === allowedEmail.toLowerCase());
    },
  },
  pages: {
    signIn: "/admin",
  },
};
