"use client";

import Link from "next/link";
import { CalendarIcon, TrashIcon, EditIcon } from "../ui/Icons";
import { use, useState, useTransition } from "react";
import DeleteModal from "../common/DeleteModal";
import MyPageEmptyPost from "./MyPageEmptyPost";
import CustomImage from "../common/CustomImage";
import { format } from "date-fns";
import { deletePost } from "@/lib/api/actions/postAction";
import { useRouter } from "next/navigation";
import Pagination from "../common/Pagination";
import { MypagePostSkeleton } from "../ui/Skeleton";

export default function MyPageSection({
  postMePromise,
}: {
  postMePromise: Promise<{ posts: Post[]; pagination: Pagination }>;
}) {
  const router = useRouter();

  const { posts, pagination } = use(postMePromise);
  const [isPending, startTransition] = useTransition();
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  function handleDeleteConfirm() {
    if (deleteTarget !== null) {
      startTransition(async () => {
        try {
          await deletePost(deleteTarget);
          router.refresh();
        } catch (e) {
          alert(e instanceof Error ? e.message : "게시물 삭제에 실패했습니다.");
        }
      });
      setDeleteTarget(null);
    }
  }
  const pushQuery = (page: number) => {
    startTransition(() => {
      router.push(`/mypage?page=${page}`);
    });
  };

  return (
    <>
      <section>
        <div className='mb-5 flex items-center justify-between'>
          <h2 className='text-lg font-bold text-foreground'>
            My Posts{" "}
            <span className='text-sm font-normal text-muted-foreground'>
              ({pagination.totalCount})
            </span>
          </h2>
        </div>

        {isPending && <MypagePostSkeleton />}
        {!isPending && posts.length == 0 && <MyPageEmptyPost />}

        {!isPending && posts.length > 0 && (
          <div className='flex flex-col gap-3'>
            {posts.map((post) => (
              <div
                key={post._id}
                className='group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary/30 sm:flex-row'
              >
                {/* Thumbnail */}
                <Link
                  href={`/post/${post._id}`}
                  className='relative aspect-video w-full shrink-0 sm:aspect-auto sm:h-auto sm:w-36 p-4'
                >
                  <CustomImage
                    src={post.thumbnail}
                    alt={post.title}
                    fill
                    defaultImg='/placeholder.svg'
                    sizes='(max-width: 640px) 100vw, 144px'
                    className='object-cover transition-transform duration-300 group-hover:scale-105'
                  />
                </Link>

                {/* Content */}
                <div className='flex flex-1 flex-col justify-between gap-3 p-4'>
                  <div>
                    <span className='mb-1 inline-block rounded bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary'>
                      {post.category}
                    </span>
                    <Link href={`/post/${post._id}`}>
                      <h3 className='line-clamp-2 text-sm font-semibold text-foreground transition-colors hover:text-primary sm:line-clamp-1'>
                        {post.title}
                      </h3>
                    </Link>
                  </div>
                  <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-1 text-xs text-muted-foreground'>
                      <CalendarIcon className='h-3 w-3' />
                      {format(post.createdAt, "yyyy-MM-dd")}
                    </div>
                    <div className='flex items-center gap-1'>
                      <Link
                        href={`/modify/${post._id}`}
                        className='flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground'
                        aria-label='Edit post'
                      >
                        <EditIcon className='h-3.5 w-3.5' />
                      </Link>
                      <button
                        disabled={isPending}
                        onClick={() => setDeleteTarget(post._id)}
                        className='flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive'
                        aria-label='Delete post'
                      >
                        <TrashIcon className='h-3.5 w-3.5' />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
      <Pagination
        pageRange={5}
        currentPage={pagination.currentPage}
        maxPage={pagination.maxPage}
        disabled={isPending}
        onPageChange={(nextPage) => {
          pushQuery(nextPage);
        }}
      />
      {deleteTarget !== null && (
        <DeleteModal
          handleDeleteConfirm={handleDeleteConfirm}
          setDeleteTarget={setDeleteTarget}
        />
      )}
    </>
  );
}
