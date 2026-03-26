import Link from "next/link";
import { CalendarIcon } from "../ui/Icons";
import { getPosts } from "@/lib/api/postData";
import PostEmptyHero from "./PostEmptyHero";
import { format } from "date-fns";
import CustomImage from "../common/CustomImage";

export default async function Hero() {
  const data = await getPosts("sort=popular");
  if (data.posts.length === 0) return <PostEmptyHero />;

  const heroData = data.posts[0];

  return (
    <Link
      href={`/post/${heroData._id}`}
      className='group relative block overflow-hidden rounded-lg'
    >
      <div className='relative aspect-2.5/1 w-full'>
        {/* placeholder.svg */}
        <CustomImage
          src={heroData.thumbnail}
          alt={heroData.title}
          fill
          defaultImg='/placeholder.svg'
          preload
          className='object-cover transition-transform duration-500 group-hover:scale-105'
        />
        <div className='absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent' />
        <div className='absolute bottom-0 left-0 right-0 p-6 md:p-8'>
          <span className='mb-3 inline-block rounded bg-primary px-3 py-1 text-xs font-medium text-primary-foreground'>
            {heroData.category}
          </span>
          <h1 className='mb-3 text-xl font-bold leading-tight text-white md:text-2xl lg:text-3xl text-balance'>
            {heroData.title}
          </h1>
          <div className='flex items-center gap-3'>
            {/* placeholder-user.svg */}
            <CustomImage
              src={heroData.author.profileImage}
              alt={heroData.author.nickname}
              width={28}
              height={28}
              defaultImg='/placeholder-user.jpg'
              className='rounded-full w-7 h-7'
            />
            <div className='flex items-center gap-2 text-sm text-white/80'>
              <CalendarIcon className='h-3.5 w-3.5' />
              <span>{format(heroData.createdAt, "yyyy.MM.dd")}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
