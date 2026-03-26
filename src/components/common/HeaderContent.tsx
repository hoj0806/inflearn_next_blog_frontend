import Link from "next/link";
import { EditIcon, LoginIcon } from "../ui/Icons";
import HeaderProfile from "./HeaderProfile";
import { cookies } from "next/headers";

export default async function HeaderContent() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;

  return (
    <>
      {accessToken ? (
        <>
          <Link
            href='/write'
            className='flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground transition-opacity hover:opacity-80'
            aria-label='Write new post'
          >
            <EditIcon className='h-4 w-4' />
          </Link>
          <HeaderProfile />
        </>
      ) : (
        <>
          <Link
            href='/login'
            className='flex h-9 w-5 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground'
            aria-label='Sign in'
          >
            <LoginIcon className='h-5 w-5' />
          </Link>
        </>
      )}
    </>
  );
}
