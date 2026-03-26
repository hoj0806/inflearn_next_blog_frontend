import { cacheLife, cacheTag } from "next/cache";
import { serverApi } from "./serverApi";

/**
 * 게시글 목록을 가져옵니다.
 * @param queryString - URL 쿼리 문자열 (에 : "sort=popular")
 * @returns
 */
export async function getPosts(queryString: string = ""): Promise<{
  posts: Post[];
  pagination: Pagination;
}> {
  "use cache";

  if (queryString === "sort=neweset") {
    cacheLife({
      stale: 0,
      revalidate: 0,
      expire: 0,
    });
  } else {
    cacheLife("minutes");
  }

  cacheTag("posts");
  const url = queryString ? `/posts?${queryString}` : "/posts";
  try {
    const res = await serverApi(url, {
      method: "GET",
      skipCookieType: true,
    });

    if (!res.ok) {
      console.error("Failed to fetching posts :", res.status);
      return {
        posts: [],
        pagination: getDefaultPagination(),
      };
    }

    const data = await res.json();
    return {
      posts: data?.posts ?? [],
      pagination: data?.pagination ?? getDefaultPagination(),
    };
  } catch (error) {
    console.error("Error, fetching posts :", error);
    return {
      posts: [],
      pagination: getDefaultPagination(),
    };
  }
}

export async function getPostById(id: string): Promise<Post | null> {
  "use cache";
  cacheLife("days");
  cacheTag(`post-${id}`);

  try {
    const res = await serverApi(`/posts/${id}`, {
      method: "GET",
      skipCookieType: true,
    });

    if (!res.ok) {
      if (res.status === 404) return null;
      console.error(`게시물 조회 실패 : ${id}`, res.status);
    }

    const post = await res.json();
    return post;
  } catch (e) {
    console.error(e);
    return null;
  }
}
/**
 * 기본 페이지네이션 값 반환
 * @returns
 */
function getDefaultPagination(): Pagination {
  return {
    totalCount: 0,
    currentPage: 0,
    perPage: 0,
    maxPage: 0,
  };
}
