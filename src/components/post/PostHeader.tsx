"use client";
import { CalendarIcon, EditIcon, TrashIcon, ViewIcon } from "../ui/Icons";
import { useState, useTransition } from "react";
import DeleteModal from "../common/DeleteModal";
import CustomImage from "../common/CustomImage";
import { format } from "date-fns";
import { useAuthStore } from "@/stores/authStore";
import { deletePost } from "@/lib/api/actions/postAction";
import { useRouter } from "next/navigation";

export default function PostHeader({ post }: { post: Post }) {
  const router = useRouter();
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const user = useAuthStore((state) => state.user);

  function handleDeleteConfirm() {
    if (deleteTarget !== null) {
      startTransition(async () => {
        try {
          await deletePost(deleteTarget);
          router.replace("/");
        } catch (e) {
          alert(e instanceof Error ? e.message : "게시물 삭제에 실패했습니다.");
        }
      });
      setDeleteTarget(null);
    }
  }

  return (
    <>
      <div className='mb-6'>
        <div className='mb-4 flex items-center justify-between'>
          <span className='rounded bg-primary px-3 py-1 text-xs font-medium text-primary-foreground'>
            {post.category}
          </span>
          {user && post.author._id === user?.id && (
            <>
              <div className='flex items-center gap-2'>
                <button
                  onClick={() => router.push(`/modify/${post._id}`)}
                  className='flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90'
                  disabled={isPending}
                >
                  <EditIcon className='h-3.5 w-3.5' />
                  Edit
                </button>
                <button
                  disabled={isPending}
                  className='flex items-center gap-1.5 rounded-lg bg-destructive px-3 py-1.5 text-xs font-medium text-destructive-foreground transition-opacity hover:opacity-90'
                  onClick={() => setDeleteTarget(post._id)}
                >
                  <TrashIcon className='h-3.5 w-3.5' />
                  {isPending ? "Deleting..." : "Delete"}
                </button>
              </div>
            </>
          )}
        </div>

        <h1 className='mb-4 text-2xl font-bold leading-tight text-foreground text-balance md:text-3xl'>
          {post.title}
        </h1>

        <div className='flex items-center gap-3'>
          <div className='relative h-9 w-9 shrink-0 overflow-hidden rounded-full'>
            {/* /placeholder-user.svg */}
            <CustomImage
              src={post.author.profileImage}
              alt={post.author.nickname}
              width={32}
              defaultImg='/placeholder-user.jpg'
              height={32}
              className='object-cover w-8 h-8 rounded-full'
            />
          </div>
          <div className='flex items-center gap-3 text-sm text-muted-foreground'>
            <span className='font-medium text-foreground'>
              {post.author.nickname}
            </span>
            <span className='flex items-center gap-1'>
              <CalendarIcon className='h-3.5 w-3.5' />
              {format(post.createdAt, "yyyy.MM.dd")}
            </span>
            <span className='flex items-center gap-1'>
              <ViewIcon className='h-3.5 w-3.5' />
              {post.viewCount.toLocaleString("ko-KR")}
            </span>
          </div>
        </div>
      </div>
      {/* Delete Confirmation Modal */}
      {deleteTarget !== null && (
        <DeleteModal
          handleDeleteConfirm={handleDeleteConfirm}
          setDeleteTarget={setDeleteTarget}
        />
      )}
    </>
  );
}
