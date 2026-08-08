import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  providers: [], // تركناها فارغة هنا لأننا أضفنا Credentials داخل auth.ts
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnDashboard = nextUrl.pathname.startsWith("/admin") || nextUrl.pathname.startsWith("/profile");

      if (isOnDashboard) {
        if (isLoggedIn) return true;
        return false; // إعادة التوجيه إلى صفحة التسجيل
      }
      return true;
    },
  },
} satisfies NextAuthConfig;

// إضافة export default لحل مشكلة الاستيراد في auth.ts و middleware.ts
export default authConfig;