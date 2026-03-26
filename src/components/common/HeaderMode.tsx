"use client";

import useIsMounted from "@/hooks/useIsMounted";
import { useTheme } from "next-themes";
import { MoonIcon, SunIcon } from "../ui/Icons";

export default function HeaderMode() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useIsMounted();
  return (
    <>
      <button
        onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        className='cursor-pointer flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground'
        aria-label='Toggle theme'
      >
        {mounted &&
          (resolvedTheme === "dark" ? (
            <MoonIcon className='h-5 w-5' />
          ) : (
            <SunIcon className='h-5 w-5' />
          ))}
      </button>
    </>
  );
}
