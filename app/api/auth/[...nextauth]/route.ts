import NextAuth, { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        // 1. Fetch User AND their Group
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: { group: true } // <--- CRITICAL UPDATE: Fetch Group details
        });

        if (!user) return null;

        const isValid = await bcrypt.compare(credentials.password, user.password);
        if (!isValid) return null;

        // 2. Return extended user info
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role, 
          groupName: user.group?.name || null, // <--- Pass Group Name to token
        };
      }
    })
  ],
  callbacks: {
    // Pass data from Authorize -> Token
    async jwt({ token, user }: any) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
        token.groupName = user.groupName; // <--- Store Group Name
      }
      return token;
    },
    // Pass data from Token -> Session (Frontend)
    async session({ session, token }: any) {
      if (session.user) {
        session.user.role = token.role;
        session.user.id = token.id;
        session.user.groupName = token.groupName; // <--- Make available to UI
      }
      return session;
    }
  },
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
  pages: { signIn: '/login' }
};

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };