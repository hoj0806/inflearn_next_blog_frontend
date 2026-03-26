import Link from "next/link";

export default function MyPageEmptyPost() {
  return (
    <>
      <div className='flex flex-col items-center justify-center rounded-lg border border-border bg-card py-16'>
        <p className='text-sm text-muted-foreground'>
          No posts yet. Start writing your first post!
        </p>
        <Link
          href='/write'
          className='mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-80'
        >
          Write a Post
        </Link>
      </div>
    </>
  );
}
