"use client";

import Image from "next/image";
import { SendIcon } from "../ui/Icons";
import PostCommentItem from "./PostCommentItem";
import { useState } from "react";
import { useAuthStore } from "@/stores/authStore";
import CustomImage from "../common/CustomImage";
import { addComment, deleteComment } from "@/lib/api/actions/postAction";

export default function PostComment({
  initialComments,
  postId,
}: {
  initialComments: Comments[];
  postId: string;
}) {
  const user = useAuthStore((state) => state.user);
  const [comments, setComments] = useState<Comments[]>(initialComments);
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const handleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting || !user) return;

    setError("");

    const trimmed = content.trim();

    if (!trimmed) {
      setError("댓글 내용을 입력해주세요.");
      return;
    }

    // 낙관적 업데이트
    const tempId = `temp-${Date.now()}`;
    const optimisticComment: Comments = {
      _id: tempId,
      content: trimmed,
      createdAt: new Date(),
      author: {
        _id: user.id,
        nickname: user.nickname,
        profileImage: user.profileImage,
      },
    };
    setComments((comment) => [...comment, optimisticComment]);
    setContent("");
    setIsSubmitting(true);

    try {
      // 댓글 추가
      const newComment = await addComment(postId, content);

      // 실제 댓글로 교체
      setComments((comment) =>
        comment.map((c) => (c._id === tempId ? newComment : c)),
      );
    } catch (e) {
      console.error(e);

      // 낙관적 롤백
      setComments((comment) => comment.filter((c) => c._id !== tempId));
      setContent(trimmed);
      setError(e instanceof Error ? e.message : "댓글 작성에 실패하였습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    if (deletingId) return;

    setError("");

    // 낙관적 업데이트
    const prevComment = comments;
    setComments((comment) => comment.filter((c) => c._id !== commentId));
    setDeletingId(commentId);

    try {
      await deleteComment(postId, commentId);
    } catch (e) {
      console.error(e);

      // 낙관적 업데이트 롤백
      setComments(prevComment);
      setError(e instanceof Error ? e.message : "댓글 삭제에 실패하였습니다.");
    } finally {
      setDeletingId(null);
    }
  };
  return (
    <>
      <section className='border-t border-border pt-8'>
        <h2 className='mb-6 text-lg font-bold text-foreground'>Comments</h2>

        <form className='mb-6' onSubmit={handleSubmit}>
          <div className='flex gap-3'>
            <div className='relative h-9 w-9 shrink-0 overflow-hidden rounded-full'>
              {user ? (
                <CustomImage
                  src={user.profileImage}
                  alt={user.nickname}
                  fill
                  className='object-cover'
                  sizes='36px'
                  defaultImg='/placeholder-user.jpg'
                />
              ) : (
                <Image
                  src='/placeholder-user.jpg'
                  alt='Your avatar'
                  fill
                  className='object-cover'
                  sizes='36px'
                />
              )}
            </div>
            <div className='flex-1'>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  user
                    ? "댓글을 등록해주세요"
                    : "로그인 후 댓글을 작성할 수 있습니다."
                }
                rows={3}
                disabled={!user}
                className='w-full resize-none rounded-lg border-none bg-secondary p-3 text-sm text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-primary disabled:opacity-50'
              />
              {error && <p className='mb-2 text-sm text-rose-500'>{error}</p>}
              <div className='mt-2 flex justify-end'>
                <button
                  disabled={!user}
                  type='submit'
                  className='flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50'
                >
                  <SendIcon className='h-3.5 w-3.5' />
                  Comment
                </button>
              </div>
            </div>
          </div>
        </form>

        <div className='flex flex-col gap-4'>
          {comments.map((comment) => (
            <PostCommentItem
              key={comment._id}
              comment={comment}
              userId={user?.id || ""}
              deletingId={deletingId}
              handleDelete={handleDelete}
            />
          ))}
        </div>
      </section>
    </>
  );
}
