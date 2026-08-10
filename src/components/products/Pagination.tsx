"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
}

export default function Pagination({ currentPage, totalPages }: PaginationProps) {
  const searchParams = useSearchParams();

  if (totalPages <= 1) return null;

  function pageHref(page: number): string {
    const params = new URLSearchParams(searchParams.toString());
    if (page <= 1) params.delete("page");
    else params.set("page", String(page));
    return `/products?${params.toString()}`;
  }

  const pages: number[] = [];
  const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  for (let i = start; i <= end; i++) pages.push(i);

  return (
    <nav className="mt-10 flex items-center justify-center gap-2">
      <Link
        href={pageHref(currentPage - 1)}
        scroll={false}
        aria-disabled={currentPage <= 1}
        className={`flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 transition ${
          currentPage <= 1
            ? "pointer-events-none border-zinc-800/50 text-zinc-700"
            : "text-zinc-300 hover:border-red-600 hover:text-red-500"
        }`}
      >
        <ChevronLeft className="h-4 w-4" />
      </Link>

      {pages.map((page) => (
        <Link
          key={page}
          href={pageHref(page)}
          scroll={false}
          className={`flex h-10 w-10 items-center justify-center rounded-lg text-sm font-semibold transition ${
            page === currentPage
              ? "bg-red-600 text-white"
              : "border border-zinc-800 text-zinc-300 hover:border-red-600 hover:text-red-500"
          }`}
        >
          {page}
        </Link>
      ))}

      <Link
        href={pageHref(currentPage + 1)}
        scroll={false}
        aria-disabled={currentPage >= totalPages}
        className={`flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 transition ${
          currentPage >= totalPages
            ? "pointer-events-none border-zinc-800/50 text-zinc-700"
            : "text-zinc-300 hover:border-red-600 hover:text-red-500"
        }`}
      >
        <ChevronRight className="h-4 w-4" />
      </Link>
    </nav>
  );
}
