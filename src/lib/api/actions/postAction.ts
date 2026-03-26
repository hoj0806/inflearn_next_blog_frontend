"use server";

import { revalidateTag, updateTag } from "next/cache";
import { serverApi } from "../serverApi";

/**
 * 게시글을 삭제합니다.
 * @param postId
 * @returns
 */
export async function deletePost(postId: string) {
  try {
    const res = await serverApi(`/posts/${postId}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      throw new Error(data?.error || "게시물 삭제에 실패했습니다.");
    }

    updateTag("posts");
    updateTag(`posts-${postId}`);

    return { success: true };
  } catch (e) {
    throw new Error(
      e instanceof Error ? e.message : "게시물 삭제 중 오류가 발생했습니다.",
    );
  }
}

/**
 * 게시글 댓글 작성
 * @param postId - 게시 ID
 * @param content - 댓글 내용
 * @returns
 */
export async function addComment(postId: string, content: string) {
  try {
    const res = await serverApi(`/posts/${postId}/comments`, {
      method: "POST",
      body: JSON.stringify({ content }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      throw new Error(data?.error || "댓글 추가중 오류가 발생했습니다.");
    }

    updateTag(`post-${postId}`);
    const data = await res.json();
    return data;
  } catch (e) {
    console.error(e);
    throw new Error(
      e instanceof Error ? e.message : "댓글 추가중 오류가 발생했습니다.",
    );
  }
}

export async function deleteComment(postId: string, commentId: string) {
  try {
    const res = await serverApi(`/posts/${postId}/comments/${commentId}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      throw new Error(data?.error || "댓글 삭제 중 오류가 발생했습니다.");
    }

    updateTag(`post-${postId}`);
  } catch (e) {
    throw new Error(
      e instanceof Error ? e.message : "댓글 삭제 중 오류가 발생했습니다.",
    );
  }
}
