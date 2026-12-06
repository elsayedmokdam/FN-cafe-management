import $SERVICE_REPOSITORY from "@/services/service.repo";
import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";

const SESSION_SECONDS = 8 * 60 * 60;

export const nextAuthConfig: NextAuthOptions = {
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
        challengeId: { label: "Challenge", type: "text" },
        otp: { label: "OTP", type: "text" },
      },
      authorize: async (credentials) => {
        if (credentials?.challengeId && credentials?.otp) {
          const res = await $SERVICE_REPOSITORY.Auth.verifyOtp({
            challengeId: credentials.challengeId,
            otp: credentials.otp,
          });
          if (!res.ok) throw new Error(res.error.issues?.[0] ?? res.error.message);
          const { access_token, expiresAt, user } = res.data.data;
          return {
            id: user._id,
            name: user.fullName,
            email: user.email,
            roleSlug: user.role?.slug ?? "staff",
            isAdmin: Boolean(user.isAdmin),
            accessToken: access_token,
            sessionExpires: new Date(expiresAt).getTime(),
          };
        }

        const res = await $SERVICE_REPOSITORY.Auth.login({
          email: credentials?.email ?? "",
          password: credentials?.password ?? "",
        });
        if (!res.ok) throw new Error(res.error.issues?.[0] ?? res.error.message);

        const payload = res.data.data;
        if (payload.mfaRequired) {
          throw new Error(`MFA_REQUIRED:${JSON.stringify(payload)}`);
        }

        const { access_token, expiresAt, user } = payload;
        return {
          id: user._id,
          name: user.fullName,
          email: user.email,
          roleSlug: user.role?.slug ?? "staff",
          isAdmin: Boolean(user.isAdmin),
          accessToken: access_token,
          sessionExpires: new Date(expiresAt).getTime(),
        };
      },
    }),
  ],

  pages: { signIn: "/signin", error: "/signin" },
  session: { strategy: "jwt", maxAge: SESSION_SECONDS },
  jwt: { maxAge: SESSION_SECONDS },

  callbacks: {
    async jwt({ token, user }) {
      if (user?.accessToken) {
        return {
          ...token,
          userId: user.id,
          roleSlug: user.roleSlug,
          isAdmin: user.isAdmin,
          accessToken: user.accessToken,
          sessionExpires: user.sessionExpires,
          error: undefined,
        };
      }
      if (token.sessionExpires && Date.now() > token.sessionExpires) {
        return { ...token, accessToken: undefined, error: "SessionExpired" };
      }
      return token;
    },
    async session({ session, token }) {
      session.user = {
        id: token.userId ?? token.sub ?? "",
        name: (token.name as string) ?? "",
        email: (token.email as string) ?? "",
        roleSlug: token.roleSlug,
        isAdmin: token.isAdmin,
      };
      session.sessionExpires = token.sessionExpires;
      session.error = token.error;
      return session;
    },
  },
};
