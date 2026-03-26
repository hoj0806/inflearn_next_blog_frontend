import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function buildQuery(params: {
  sort?: "popular" | "newest";
  category?: string;
  search?: string;
  page?: number;
  perPage?: number;
}): string {
  const searchParams = new URLSearchParams();

  if (params.sort) searchParams.append("sort", params.sort);
  if (params.category) searchParams.append("category", params.category);
  if (params.search) searchParams.append("search", params.search);
  if (params.page) searchParams.append("page", params.page.toString());
  if (params.perPage) searchParams.append("perPage", params.perPage.toString());

  return searchParams.toString();
}
