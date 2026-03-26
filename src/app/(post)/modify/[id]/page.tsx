import PostWriteForm from "@/components/post/PostWriteForm";
import { serverApi } from "@/lib/api/serverApi";
import { redirect } from "next/navigation";

export default async function WritePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await serverApi(`/posts/${id}`);
  const post: Post = await data.json();

  if (!post) redirect("/");
  return (
    <div className='mx-auto max-w-3xl px-4 py-8'>
      <h1 className='mb-8 text-2xl font-bold text-foreground'>
        Modify New Post
      </h1>

      <PostWriteForm initialPost={post} />
    </div>
  );
}
