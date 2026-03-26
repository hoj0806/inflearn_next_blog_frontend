import MyPageContent from "@/components/mypage/MyPageContent";
import { buildQuery } from "@/lib/utils";

export default async function MyPage({
  searchParams,
}: {
  searchParams: Promise<{ page: string }>;
}) {
  const { page } = await searchParams;
  const query = buildQuery({ page: Number(page) });

  return <MyPageContent query={query} />;
}
