export { auth as middleware } from "@/auth";

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};

// هذا السطر يمنع خطأ node:util/types نهائياً في Next.js 16
export const runtime = "nodejs";