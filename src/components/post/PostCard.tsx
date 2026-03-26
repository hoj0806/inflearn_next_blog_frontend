import Link from "next/link";
import { CalendarIcon } from "../ui/Icons";
import CustomImage from "../common/CustomImage";
import { format } from "date-fns";
export default function PostCard({ post }: { post: Post }) {
  return (
    <Link
      href={`/post/${post._id}`}
      className='group block overflow-hidden rounded-lg border border-border bg-card transition-transform hover:-translate-y-1'
    >
      <div className='relative aspect-video overflow-hidden'>
        {/* placeholder.svg */}
        <CustomImage
          sizes='(max-width:639px) 100vw, (max-width:1023px) 50vw, 370px'
          src={post.thumbnail}
          alt=' Hown AI Is Revolutionizing Content Creation in 2026'
          fill
          defaultImg='/placeholder.svg'
          className='object-cover transition-transform duration-300 group-hover:scale-105'
        />
        <span className='absolute left-3 top-3 rounded bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground'>
          {post.category}
        </span>
      </div>
      <div className='flex flex-col gap-2 p-4'>
        <h3 className='line-clamp-2 text-sm font-semibold leading-snug text-foreground'>
          {post.title}
        </h3>
        <div className='flex items-center gap-2'>
          {/* placeholder-user.svg */}
          <CustomImage
            src={post.author.profileImage}
            alt={post.author.nickname}
            width={24}
            defaultImg='/placeholder-user.jpg'
            height={24}
            className='rounded-full w-6 h-6'
          />
          <span className='text-xs text-muted-foreground'>
            {post.author.nickname}
          </span>
          <CalendarIcon className='ml-1 h-3 w-3 text-muted-foreground' />
          <span className='text-xs text-muted-foreground'>
            {format(post.createdAt, "yyyy.MM.dd")}
          </span>
        </div>
      </div>
    </Link>
  );
}
