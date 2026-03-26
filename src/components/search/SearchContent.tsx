"use client";

import { categories } from "@/lib/data";
import { CalendarIcon, SearchIcon } from "../ui/Icons";
import Link from "next/link";
import Pagination from "../common/Pagination";
import CustomImage from "../common/CustomImage";
import { format } from "date-fns";
import { buildQuery } from "@/lib/utils";
import { useRouter } from "next/navigation";
import React, { useState, useTransition } from "react";
import { SearchSkeleton } from "../ui/Skeleton";

export default function SearchContent({
  posts,
  pagination,
  sort,
  category,
  search,
}: {
  posts: Post[];
  pagination: Pagination;
  sort: "popular" | "newest";
  category: string;
  search: string;
}) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [isPending, startTransition] = useTransition();

  const pushQuery = (next: { [key: string]: string }) => {
    const finalSort = (next.sort ?? sort) as "popular" | "newest";
    const finalCategory = next.category ?? category;
    const finalSearch = next.search ?? search;
    const finalPage = Math.max(
      1,
      Number(next.page ?? pagination.currentPage) || 1,
    );
    const finalPerPage = Math.max(
      1,
      Number(next.perPage ?? pagination.perPage) || 6,
    );

    const query = buildQuery({
      sort: finalSort,
      category: finalCategory,
      search: finalSearch,
      page: finalPage,
      perPage: finalPerPage,
    });

    startTransition(() => {
      router.push(`/blog?${query}`);
    });
  };

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    pushQuery({ search: searchTerm, page: "1" });
  };

  return (
    <div className='mx-auto max-w-4xl px-4 py-8'>
      {/* Search Bar */}
      <form className='relative mb-6' onSubmit={handleSubmit}>
        <SearchIcon className='absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground' />
        <input
          disabled={isPending}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          type='text'
          placeholder='Search posts...'
          className='h-12 w-full rounded-lg border border-border bg-card pl-12 pr-4 text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-primary disabled:opacity-50'
        />
      </form>

      {/* Category Filters */}
      <div className='mb-8 flex flex-wrap gap-2'>
        {/* 카테고리 선택: bg-primary text-primary-foreground */}
        {/* 카테고리 미선택:  bg-secondary text-secondary-foreground hover:bg-secondary/80*/}
        {["All", ...categories].map((cat) => (
          <button
            disabled={isPending}
            onClick={() => {
              pushQuery({
                category: cat === "All" ? "" : cat,
                page: String(1),
              });
            }}
            key={cat}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              (cat === "All" && !category) || cat === category
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80 cursor-pointer disabled:opacity-50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Results count + Sort */}
      <div className='mb-4 flex items-center justify-between'>
        <p className='text-sm text-muted-foreground'>
          {pagination.totalCount} result (page {pagination.currentPage})
        </p>
        <div className='flex items-center gap-4'>
          {/* 선택됨: text-foreground underline underline-offset-4 */}
          {/* 선택안됨: text-muted-foreground hover:text-foreground*/}
          <button
            disabled={isPending}
            onClick={() => {
              pushQuery({
                sort: "newest",
                page: String(1),
              });
            }}
            className={`disabled:opacity-50 text-sm font-medium transition-colors cursor-pointer ${
              sort === "newest"
                ? "text-foreground underline underline-offset-4"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Latest
          </button>
          <button
            disabled={isPending}
            onClick={() => {
              pushQuery({
                sort: "popular",
                page: String(1),
              });
            }}
            className={`disabled:opacity-50 text-sm font-medium transition-colors cursor-pointer ${
              sort === "popular"
                ? "text-foreground underline underline-offset-4"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Popular
          </button>
        </div>
      </div>

      {/* 로딩 */}
      {isPending && <SearchSkeleton />}
      {/* 게시글 없으면 */}
      {!isPending && posts.length === 0 && (
        <div className='flex flex-col items-center justify-center py-20'>
          <p className='text-lg font-medium text-muted-foreground'>
            No posts found
          </p>
          <p className='mt-1 text-sm text-muted-foreground'>
            Try a different search term or category
          </p>
        </div>
      )}

      {/* 게시글 있으면 */}
      {!isPending && posts.length > 0 && (
        <div className='flex flex-col gap-4'>
          {posts.map((post) => (
            <Link
              key={post._id}
              href={`/post/${post._id}`}
              className='group flex flex-col gap-4 overflow-hidden rounded-lg border border-border bg-card p-4 transition-colors hover:bg-secondary/30 sm:flex-row'
            >
              <div className='relative aspect-video w-full shrink-0 overflow-hidden rounded-lg sm:aspect-auto sm:h-32 sm:w-48'>
                {/* placeholder.svg */}
                <CustomImage
                  src={post.thumbnail}
                  alt='Hown AI Is Revolutionizing Content Creation in 2026'
                  fill
                  className='object-cover transition-transform duration-300 group-hover:scale-105'
                  defaultImg='/placeholder.svg'
                  sizes='(max-width: 639px) 100vw, 192px'
                  preload={
                    pagination.currentPage === 1 && posts.indexOf(post) < 3
                  }
                />
                <span className='absolute left-2 top-2 rounded bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground'>
                  {post.category}
                </span>
              </div>
              <div className='flex flex-1 flex-col justify-between'>
                <div>
                  <h3 className='mb-1 text-base font-semibold text-foreground group-hover:text-primary'>
                    {post.title}
                  </h3>
                  <p className='line-clamp-2 text-sm text-muted-foreground'>
                    {post.content}
                  </p>
                </div>
                <div className='mt-3 flex items-center gap-2'>
                  <CustomImage
                    src={post.author.profileImage}
                    alt={post.author.nickname}
                    width={24}
                    height={24}
                    className='rounded-full'
                    defaultImg='/placeholder-use.jpg'
                    sizes='24px'
                  />
                  <span className='text-xs text-muted-foreground'>
                    {post.author.nickname}
                  </span>
                  <CalendarIcon className='ml-1 h-3 w-3 text-muted-foreground' />
                  <span className='text-xs text-muted-foreground'>
                    {format(post.createdAt, "yyyy-MM-dd")}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
      <Pagination
        pageRange={5}
        currentPage={pagination.currentPage}
        maxPage={pagination.maxPage}
        disabled={isPending}
        onPageChange={(nextPage) => {
          pushQuery({ page: String(nextPage) });
        }}
      />
    </div>
  );
}
