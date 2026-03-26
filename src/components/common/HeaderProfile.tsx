"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { UserIcon, LogoutIcon } from "../ui/Icons";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/authStore";
import { ProfileSkeleton } from "../ui/Skeleton";
import clientApi from "@/lib/api/clientApi";

export default function HeaderProfile() {
  const router = useRouter();

  const isLoading = useAuthStore((state) => state.isLoading);
  const user = useAuthStore((state) => state.user);

  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (isLoading) return <ProfileSkeleton />;
  return (
    <>
      <div className='relative' ref={dropdownRef}>
        <button
          onClick={() => setShowDropdown(!showDropdown)}
          className='flex h-9 w-9 items-center justify-center overflow-hidden rounded-full border-2 border-border transition-colors hover:border-primary'
        >
          <Image
            src={user?.profileImage || "/placeholder-user.jpg"}
            alt={user?.nickname || "avatar"}
            className='h-full w-full object-cover'
            width={36}
            height={36}
          />
        </button>
        {showDropdown && (
          <div className='absolute right-0 top-full mt-2 w-48 overflow-hidden rounded-lg border border-border bg-card shadow-lg'>
            <div className='border-b border-border px-4 py-3'>
              <p className='text-sm font-medium text-foreground'>
                {user?.nickname}
              </p>
              <p className='text-xs text-muted-foreground'>{user?.email}</p>
            </div>
            <Link
              href='/mypage'
              onClick={() => setShowDropdown(false)}
              className='flex w-full items-center gap-2 px-4 py-2.5 text-sm text-foreground transition-colors hover:bg-secondary'
            >
              <UserIcon className='h-4 w-4' />
              My Page
            </Link>
            <button
              onClick={() => {
                setShowDropdown(false);
                clientApi("/auth/logout", {
                  method: "POST",
                }).then(() => {
                  router.refresh();
                });
              }}
              className='flex w-full items-center gap-2 px-4 py-3 text-sm text-foreground transition-colors hover:bg-secondary'
            >
              <LogoutIcon className='h-4 w-4' />
              Sign out
            </button>
          </div>
        )}
      </div>
    </>
  );
}
