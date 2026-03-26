import Link from "next/link";
import PostCard from "./PostCard";
import { buildQuery } from "@/lib/utils";
import { getPosts } from "@/lib/api/postData";
import { PostEmpty } from "./PostEmpty";

export default async function PostSection({
  title,
  params,
}: {
  title: string;
  params: { [key: string]: string };
}) {
  const query = buildQuery(params);
  const data = await getPosts(query);

  if (data.posts.length === 0) return <PostEmpty />;

  const posts = data?.posts;
  return (
    <section>
      <div className='mb-4 flex items-center justify-between'>
        <h2 className='text-lg font-bold text-foreground'>{title}</h2>
        {data.pagination.maxPage > 1 && (
          <Link
            href={`/blog?${query}`}
            className='text-sm text-primary transition-colors hover:underline'
          >
            View All Post
          </Link>
        )}
      </div>
      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
        {posts.map((post) => (
          <PostCard key={post._id} post={post} />
        ))}
      </div>
    </section>
  );
}
