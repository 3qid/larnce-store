"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronDown } from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface FiltersProps {
  categories: Category[];
}

export default function Filters({ categories }: FiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") || "";
  const inStock = searchParams.get("inStock") === "true";
  const sort = searchParams.get("sort") || "newest";

  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");

  function withParams(update: (params: URLSearchParams) => void): string {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("page");
    update(params);
    return `/products?${params.toString()}`;
  }

  function toggleInStock() {
    router.push(
      withParams((params) => {
        if (inStock) params.delete("inStock");
        else params.set("inStock", "true");
      }),
      { scroll: false }
    );
  }

  function applyPrice() {
    router.push(
      withParams((params) => {
        if (minPrice.trim()) params.set("minPrice", minPrice.trim());
        else params.delete("minPrice");
        if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());
        else params.delete("maxPrice");
      }),
      { scroll: false }
    );
  }

  function changeSort(next: string) {
    router.push(
      withParams((params) => {
        if (next === "newest") params.delete("sort");
        else params.set("sort", next);
      }),
      { scroll: false }
    );
  }

  const sortOptions = [
    { value: "newest", label: "Newest" },
    { value: "price_asc", label: "Price: Low to High" },
    { value: "price_desc", label: "Price: High to Low" },
  ];

  return (
    <aside className="w-full shrink-0 space-y-6 lg:w-64">
      {/* Category Filter */}
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">
          Category
        </h3>
        <div className="flex flex-wrap gap-2 lg:flex-col lg:items-start">
          <Link
            href={withParams((params) => params.delete("category"))}
            scroll={false}
            className={`rounded-lg px-3 py-2 text-sm transition ${
              !activeCategory
                ? "bg-red-600 text-white"
                : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white"
            }`}
          >
            All Products
          </Link>
          {categories.map((category) => (
            <Link
              key={category.id}
              href={withParams((params) => params.set("category", category.slug))}
              scroll={false}
              className={`rounded-lg px-3 py-2 text-sm transition ${
                activeCategory === category.slug
                  ? "bg-red-600 text-white"
                  : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white"
              }`}
            >
              {category.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Price Filter */}
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">
          Price
        </h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-red-600"
          />
          <span className="text-zinc-500">-</span>
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max"
            className="w-full rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-red-600"
          />
        </div>
        <button
          type="button"
          onClick={applyPrice}
          className="mt-3 w-full rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-200 transition hover:border-red-600 hover:text-red-500"
        >
          Apply Price
        </button>
      </div>

      {/* Stock Filter */}
      <div>
        <button
          type="button"
          onClick={toggleInStock}
          className="flex w-full items-center justify-between rounded-lg border border-zinc-800 bg-zinc-900/60 px-4 py-3 text-sm text-zinc-200 transition hover:border-zinc-700"
        >
          <span>In Stock Only</span>
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-md border transition ${
              inStock
                ? "border-red-600 bg-red-600 text-white"
                : "border-zinc-600 text-transparent"
            }`}
          >
            <Check className="h-3.5 w-3.5" />
          </span>
        </button>
      </div>

      {/* Sort */}
      <div>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-zinc-400">
          Sort By
        </h3>
        <div className="relative">
          <select
            value={sort}
            onChange={(e) => changeSort(e.target.value)}
            className="w-full appearance-none rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2.5 pr-10 text-sm text-zinc-100 outline-none transition focus:border-red-600"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
        </div>
      </div>
    </aside>
  );
}
