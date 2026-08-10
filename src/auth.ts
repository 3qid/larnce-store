import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcrypt";
import authConfig from "./auth.config";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  trustHost: true,
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        identifier: { label: "Email or Phone", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const identifier = credentials?.identifier as string;
        const password = credentials?.password as string;

        if (!identifier || !password) return null;

        const cleanIdentifier = identifier.trim();
        const isEmail = cleanIdentifier.includes("@");

        // 1. البحث عن المستخدم بالبريد أو رقم الهاتف
        const user = await prisma.user.findFirst({
          where: {
            OR: [
              isEmail ? { email: cleanIdentifier.toLowerCase() } : {},
              !isEmail ? { phone: cleanIdentifier } : {},
              !isEmail ? { accounts: { some: { phone_info: cleanIdentifier } } } : {},
            ],
          },
        });

        if (!user || !user.password) return null;

        // 2. مطابقة كلمة المرور المشفرة
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) return null;

        // 3. إرجاع بيانات المستخدم للـ Token
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
        };
      },
    }),
  ],
  session: { strategy: "jwt" }, // استخدام JWT Tokens للجلسات
  callbacks: {
    ...authConfig.callbacks,
    // إدخال بيانات المستخدم الحساسة داخل الـ JWT Token
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        const extended = user as { role?: string; phone?: string | null };
        token.role = extended.role;
        token.phone = extended.phone;
      }
      return token;
    },
    // قراءة البيانات من الـ Token وإسنادها كـ Session للمتصفح
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        (session.user as { role?: string }).role = token.role as string | undefined;
        (session.user as { phone?: string | null }).phone = token.phone as string | null | undefined;
      }
      return session;
    },
  },
});