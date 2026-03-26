import { serverApi } from "@/lib/api/serverApi";
import MyPageProfile from "./MyPageProfile";
import MyPageSection from "./MyPageSection";

async function getPostMe(query: string): Promise<{
  posts: Post[];
  pagination: Pagination;
}> {
  const res = await serverApi(`/posts/me?${query}`);

  return await res.json();
}
export default function MyPageContent({ query }: { query: string }) {
  const postMePromise = getPostMe(query);

  return (
    <div className='mx-auto max-w-3xl px-4 py-8'>
      {/* Profile Section */}
      <MyPageProfile />

      {/* My Posts Section */}
      <MyPageSection postMePromise={postMePromise} />

      {/* Delete Confirmation Modal */}
    </div>
  );
}
