import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import type { JWT } from "next-auth/jwt";

const sheetsScope = "https://www.googleapis.com/auth/spreadsheets";

async function refreshGoogleAccessToken(token: JWT) {
  const body = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    client_secret: process.env.GOOGLE_CLIENT_SECRET!,
    grant_type: "refresh_token",
    refresh_token: String(token.refresh_token),
  });
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const data = (await res.json()) as {
    access_token?: string;
    expires_in?: number;
    refresh_token?: string;
    error?: string;
  };
  if (!res.ok || !data.access_token) {
    throw new Error(data.error ?? "refresh_failed");
  }
  return {
    access_token: data.access_token,
    expires_at: Math.floor(Date.now() / 1000 + (data.expires_in ?? 3600)),
    refresh_token: data.refresh_token ?? token.refresh_token,
  };
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code",
          scope: `openid email profile ${sheetsScope}`,
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      if (account?.access_token) {
        token.access_token = account.access_token;
        token.expires_at = account.expires_at;
        token.refresh_token = account.refresh_token;
        return token;
      }
      const exp = token.expires_at as number | undefined;
      if (exp && Date.now() < exp * 1000 - 60_000) {
        return token;
      }
      if (!token.refresh_token) {
        return token;
      }
      try {
        const refreshed = await refreshGoogleAccessToken(token);
        return { ...token, ...refreshed, error: undefined };
      } catch {
        return { ...token, error: "RefreshAccessTokenError" as const };
      }
    },
    async session({ session, token }) {
      session.accessToken = token.access_token as string | undefined;
      session.error = token.error as string | undefined;
      return session;
    },
  },
});
