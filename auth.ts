import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: process.env.AUTH_SECRET,
  providers: [
    Credentials({
      name: "Bishopric credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "").trim().toLowerCase();
        const password = String(credentials?.password ?? "");
        const configuredEmail = process.env.BISHOPRIC_EMAIL;
        const expectedPassword = process.env.BISHOPRIC_PASSWORD;

        if (!process.env.AUTH_SECRET || !configuredEmail || !expectedPassword) {
          throw new Error(
            "AUTH_SECRET, BISHOPRIC_EMAIL, and BISHOPRIC_PASSWORD must be configured.",
          );
        }

        const expectedEmail = configuredEmail.trim().toLowerCase();

        if (email !== expectedEmail || password !== expectedPassword) {
          return null;
        }

        return {
          id: "bishopric",
          name: "Bishopric",
          email: expectedEmail,
        };
      },
    }),
  ],
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth }) {
      return !!auth;
    },
  },
});
