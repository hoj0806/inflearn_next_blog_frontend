import Link from "next/link";
import HeaderContent from "./HeaderContent";
import HeaderMode from "./HeaderMode";
import { Suspense } from "react";

export default function Header() {
  return (
    <header className='sticky top-0 z-50 border-b border-border bg-nav'>
      <div className='mx-auto flex max-w-6xl items-center justify-between px-4 py-3'>
        <Link href='/' className='flex items-center gap-2'>
          <div className='flex h-8 w-8 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground'>
            S
          </div>
          <span className='text-lg font-bold text-foreground'>SULOG</span>
        </Link>

        <div className='flex items-center gap-3'>
          <Link
            href='/blog'
            className='text-sm font-medium text-muted-foreground transition-colors hover:text-foreground'
          >
            Blog
          </Link>
          <HeaderMode />

          <Suspense fallback={null}>
            <HeaderContent />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
