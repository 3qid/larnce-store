import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  providers: [], // تركناها فارغة هنا لأننا أضفنا Credentials داخل auth.ts
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnAdmin = nextUrl.pathname.startsWith("/admin");
      const isOnDashboard = nextUrl.pathname.startsWith("/profile");

      if (isOnAdmin) {
        if (isLoggedIn && (auth?.user as { role?: string })?.role === "ADMIN") {
          return true;
        }
        return false; // إعادة التوجيه إلى صفحة التسجيل
      }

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