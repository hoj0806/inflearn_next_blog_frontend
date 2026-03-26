import { cookies } from "next/headers";
import AuthClient from "./AuthClient";

export default async function Auth() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value ?? "";

  return (
    <>
      <AuthClient accessToken={accessToken} />
    </>
  );
}
