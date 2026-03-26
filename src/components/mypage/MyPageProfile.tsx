"use client";

import { useAuthStore } from "@/stores/authStore";
import { MypageProfileSkeleton } from "../ui/Skeleton";
import CustomImage from "../common/CustomImage";

export default function MyPageProfile() {
  const isLoading = useAuthStore((state) => state.isLoading);
  const user = useAuthStore((state) => state.user);

  if (isLoading || !user) return <MypageProfileSkeleton />;

  return (
    <>
      <section className='mb-10 rounded-lg border border-border bg-card p-6'>
        <div className='mb-5 flex items-center justify-between'>
          <h2 className='text-lg font-bold text-foreground'>Profile</h2>
        </div>

        <div className='flex flex-col items-center gap-6 sm:flex-row sm:items-start'>
          {/* Avatar */}
          <div className='relative shrink-0'>
            <div className='relative h-20 w-20 overflow-hidden rounded-full border-2 border-border'>
              <CustomImage
                src={user.profileImage}
                alt={user.nickname}
                fill
                defaultImg='/placeholder-user.jpg'
                sizes='80px'
                className='object-cover w-20 h-20 rounded-full'
              />
            </div>
          </div>

          {/* Info */}
          <div className='flex flex-1 flex-col gap-4 text-center sm:text-left'>
            <div>
              <h3 className='text-base font-semibold text-foreground'>
                {user.nickname}
              </h3>
              <p className='text-sm text-muted-foreground'>{user.email}</p>
            </div>
            <p className='text-xs text-muted-foreground'>ID: {user.id}</p>
          </div>
        </div>
      </section>
    </>
  );
}
