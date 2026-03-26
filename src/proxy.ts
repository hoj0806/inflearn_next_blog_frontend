import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { serverApi } from "./lib/api/serverApi";

/**
 * JWT 토큰의 남은 시간(초)을 계산합니다.
 * @param token - JWT 토큰
 * @returns 남은 시간(초) 또는 null (유효하지 않은 토큰)
 */
function getJwtRemainingSeconds(
  token: string | null | undefined,
): number | null {
  if (!token) return null;

  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const payloadBase64 = parts[1];
    if (!payloadBase64) return null;

    // base64url → base64 변환
    const base64 = payloadBase64.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");

    const payloadJson = decodeURIComponent(
      atob(padded)
        .split("")
        .map((c) => "%" + c.charCodeAt(0).toString(16).padStart(2, "0"))
        .join(""),
    );

    const payload = JSON.parse(payloadJson);
    if (typeof payload.exp !== "number") return null;

    const nowSec = Math.floor(Date.now() / 1000);
    return payload.exp - nowSec; // 남은 초(음수면 만료)
  } catch (error) {
    console.error("JWT 파싱 실패:", error);
    return null;
  }
}

/**
 * 지정된 경로로 리다이렉트합니다.
 * @param request - NextRequest
 * @param path - 리다이렉트할 경로
 */
function redirectToPath(
  request: NextRequest,
  path: string = "/",
): NextResponse {
  return NextResponse.redirect(new URL(path, request.url));
}

/**
 * 로그인 페이지로 리다이렉트하고 인증 쿠키를 삭제합니다.
 * @param request - NextRequest
 */
function redirectToLogin(request: NextRequest): NextResponse {
  const response = NextResponse.redirect(new URL("/login", request.url));

  // 쿠키 삭제
  response.cookies.set("access_token", "", {
    maxAge: 0,
    path: "/",
    httpOnly: true,
  });
  response.cookies.set("refresh_token", "", {
    maxAge: 0,
    path: "/",
    httpOnly: true,
  });

  return response;
}

/**
 * 새로운 토큰으로 쿠키를 설정합니다.
 * @param response - NextResponse
 * @param accessToken - 새 액세스 토큰
 * @param refreshToken - 새 리프레시 토큰
 */
function setAuthCookies(
  response: NextResponse,
  accessToken: string,
  refreshToken: string,
): void {
  const cookieOptions = {
    path: "/",
    httpOnly: true,
    sameSite: (process.env.NODE_ENV === "production" ? "none" : "lax") as
      | "none"
      | "lax",
    secure: process.env.NODE_ENV === "production",
  };

  response.cookies.set("access_token", accessToken, cookieOptions);
  response.cookies.set("refresh_token", refreshToken, cookieOptions);
}

/**
 * 보호된 경로인지 확인합니다.
 * @param pathname - 확인할 경로
 */
function isProtectedPath(pathname: string): boolean {
  const protectedPaths = ["/write"];
  return protectedPaths.some((p) => pathname.startsWith(p));
}

/**
 * 게스트 전용 경로인지 확인합니다.
 * @param pathname - 확인할 경로
 */
function isGuestOnlyPath(pathname: string): boolean {
  const guestPaths = ["/login", "/signup"];
  return guestPaths.some((p) => pathname.startsWith(p));
}

/**
 * 토큰을 갱신합니다.
 * @param request - NextRequest
 */
async function refreshTokens(): Promise<NextResponse | null> {
  try {
    const refreshResponse = await serverApi("/auth/refresh", {
      method: "POST",
    });

    if (!refreshResponse.ok) {
      console.error("토큰 갱신 실패:", refreshResponse.status);
      return null;
    }

    const refreshData = await refreshResponse.json();

    if (!refreshData.accessToken || !refreshData.refreshToken) {
      console.error("토큰 갱신 응답에 토큰이 없음");
      return null;
    }

    const response = NextResponse.next();
    setAuthCookies(response, refreshData.accessToken, refreshData.refreshToken);

    return response;
  } catch (error) {
    console.error("토큰 갱신 중 오류 발생:", error);
    return null;
  }
}

export async function proxy(request: NextRequest) {
  // RSC 요청은 무시
  if (request.nextUrl.searchParams.has("_rsc")) {
    return NextResponse.next();
  }

  // 토큰 추출
  const accessToken = request.cookies.get("access_token")?.value || null;
  const refreshToken = request.cookies.get("refresh_token")?.value || null;

  // 토큰 만료 시간 계산
  const accessTokenReminingSec = getJwtRemainingSeconds(accessToken);
  const refreshTokenReminingSec = getJwtRemainingSeconds(refreshToken);

  const pathname = request.nextUrl.pathname;

  // 1. 보호된 경로 체크(로그인 필요)
  if (isProtectedPath(pathname)) {
    if (
      !accessToken ||
      (accessTokenReminingSec !== null && accessTokenReminingSec <= 0)
    ) {
      console.log("보호된 경로 접근 실패: 인증 필요");
      return redirectToLogin(request);
    }
  }

  // 2. 게스트 전용 경로 체크 (비로그인)
  if (isGuestOnlyPath(pathname)) {
    if (
      accessToken &&
      accessTokenReminingSec !== null &&
      accessTokenReminingSec > 0
    ) {
      console.log("게스트 전용 경로 : 홈으로 리다이렉트");
      return redirectToPath(request, "/");
    }
  }

  // 3. 억세스 토큰 자동 갱신 (30초 이하 남았을때)
  const TOKEN_REFRESH_TIME = 30;

  if (
    accessToken &&
    accessTokenReminingSec !== null &&
    accessTokenReminingSec <= TOKEN_REFRESH_TIME
  ) {
    console.log(`토큰 갱신 시도 (남은 시간 : ${accessTokenReminingSec})`);

    // 리프레쉬 토큰 유효성 확인
    if (
      !refreshToken ||
      refreshTokenReminingSec === null ||
      refreshTokenReminingSec <= 0
    ) {
      console.log("리프레시 토큰이 없음(유효하지 않음");
      return redirectToLogin(request);
    }

    // 토큰 갱신 시도
    const refreshedResponse = await refreshTokens();

    if (refreshedResponse) {
      console.log("토근 갱신 성공");
      return refreshedResponse;
    }

    console.log("토큰 갱신 실패");
    return redirectToLogin(request);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
      - /_next, /favicon, /images 같은 정적 리소스 제외
      - API 제외
    */
    "/((?!_next|favicon.ico|images|api).*)",
  ],
};
