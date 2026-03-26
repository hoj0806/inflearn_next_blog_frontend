import { serverApi } from "@/lib/api/serverApi";
import { revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

export async function PUT(
  request: NextRequest,
  {
    params,
  }: {
    params: Promise<{ id: string }>;
  },
) {
  try {
    const { id: postId } = await params;
    const formData = await request.formData();

    // 필드 추출
    const title = String(formData.get("title") ?? "").trim();
    const category = String(formData.get("category") ?? "").trim();
    const content = String(formData.get("content") ?? "").trim();
    const file = formData.get("file");
    const existingThumbnail = formData.get("thumbnail");

    if (!title || !category || !content) {
      return NextResponse.json(
        {
          error: "제목, 카테고리, 내용은 필수입니다.",
        },
        { status: 400 },
      );
    }

    let thumbnail = existingThumbnail ? String(existingThumbnail).trim() : "";

    if (file) {
      // Cloudinary 설정
      const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
      const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET;

      if (!cloudName || !uploadPreset) {
        return NextResponse.json(
          {
            error: "클라우디너리 설정에 오류가 발생하였습니다.",
          },
          { status: 400 },
        );
      }

      const cloudinaryFormData = new FormData();
      cloudinaryFormData.append("file", file);
      cloudinaryFormData.append("upload_preset", uploadPreset);

      const uploadRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
        {
          method: "POST",
          body: cloudinaryFormData,
        },
      );

      if (!uploadRes.ok) {
        const uploadData = await uploadRes.json().catch(() => null);

        return NextResponse.json(
          {
            error:
              uploadData?.error?.message ??
              "이미지 업로드 중 문제가 발생하였습니다.",
          },
          { status: uploadRes.status },
        );
      }

      const uploadData = await uploadRes.json().catch(() => null);
      thumbnail = uploadData?.secure_url;

      if (!thumbnail) {
        return NextResponse.json(
          {
            error:
              uploadData?.error?.message ?? "이미지 URL을 받지 못했습니다.",
          },
          { status: uploadRes.status },
        );
      }
    }

    if (!file) {
      return NextResponse.json(
        {
          error: "이미지 파일은 필수입니다.",
        },
        { status: 400 },
      );
    }

    // 백엔드 API 호출
    const res = await serverApi(`/posts/${postId}`, {
      method: "PUT",
      body: JSON.stringify({
        title,
        category,
        thumbnail,
        content,
      }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      return NextResponse.json(
        {
          error: data?.error || "게시글 수정에 문제가 발생하였습니다.",
        },
        {
          status: res.status,
        },
      );
    }

    const data = await res.json();

    // 캐시 무효화
    revalidateTag("posts", "max");
    revalidateTag(`post-${postId}`, "max");

    return NextResponse.json(data, { status: 200 });
  } catch (e) {
    console.error("게시글 수정 요청", e);
    return NextResponse.json(
      {
        error: "서버 오류가 발생하였습니다",
      },
      { status: 500 },
    );
  }
}
