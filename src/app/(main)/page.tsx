import Hero from "@/components/post/Hero";
import AdBanner from "@/components/common/AdBanner";
import PostSection from "@/components/post/PostSection";
import { serverApi } from "@/lib/api/serverApi";

export default function HomePage() {
  serverApi("/");
  return (
    <div className='mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8'>
      <Hero />
      <AdBanner />
      <PostSection title='Latest Posts' params={{ sort: "newest" }} />
      <AdBanner />
      <PostSection title='Popular Posts' params={{ sort: "popular" }} />
    </div>
  );
}
