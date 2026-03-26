import SearchContent from "@/components/search/SearchContent";
import { getPosts } from "@/lib/api/postData";
import { buildQuery } from "@/lib/utils";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string }>;
}) {
  const params = await searchParams;
  const sort = params.sort === "popular" ? "popular" : "newest";
  const category = (params.category ?? "").trim();
  const search = (params.search ?? "").trim();
  const page = Math.max(1, Number(params.page) || 1);
  const perPage = Math.max(1, Number(params.perPage) || 6);

  const query = buildQuery({ sort, category, search, page, perPage });
  const { posts, pagination } = await getPosts(query);

  return (
    <SearchContent
      posts={posts}
      pagination={pagination}
      sort={sort}
      category={category}
      search={search}
    />
  );
}
