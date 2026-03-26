import AdBanner from "@/components/common/AdBanner";
import PostHeader from "@/components/post/PostHeader";
import PostImage from "@/components/post/PostImage";
import PostContent from "@/components/post/PostContent";
import PostComment from "@/components/post/PostComment";
import { getPostById } from "@/lib/api/postData";
import { notFound } from "next/navigation";
import PostSection from "@/components/post/PostSection";

export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getPostById(id);
  if (!post) notFound();
  return (
    <div className='mx-auto max-w-4xl px-4 py-8'>
      {/* Post Header */}
      <PostHeader post={post} />

      {/* Featured Image */}
      <PostImage post={post} />

      {/* Content */}
      <PostContent content={post.content} />

      {/* Comments Section */}
      <PostComment initialComments={post.comments} postId={post._id} />

      {/* Ad & Related Posts */}
      <div className='mt-12 flex flex-col gap-8'>
        <AdBanner />
        <PostSection
          title='Related Posts'
          params={{
            category: post.category,
          }}
        />
      </div>
    </div>
  );
}
