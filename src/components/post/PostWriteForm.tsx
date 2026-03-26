"use client";
import { categories } from "@/lib/data";
import { ChevronDownIcon, ImagePlusIcon } from "../ui/Icons";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import CustomImage from "../common/CustomImage";
import { demand } from "@/lib/api/actions/demand";

export default function PostWriteForm({
  initialPost,
}: {
  initialPost: Post | null;
}) {
  const router = useRouter();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(initialPost?.title ?? "");
  const [category, setCategory] = useState(
    initialPost?.category ?? categories[0],
  );
  const [content, setContent] = useState(initialPost?.content ?? "");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [error, setError] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEditMode = Boolean(initialPost);
  const previewUrl = useMemo(() => {
    if (imageFile) {
      return URL.createObjectURL(imageFile);
    }

    return initialPost?.thumbnail ?? null;
  }, [imageFile, initialPost?.thumbnail]);

  const [hydrated, setHydrated] = useState(false);
  const canShowPreview = hydrated && !!previewUrl;
  const validateForm = () => {
    if (!title.trim()) {
      return "제목을 입력해주세요";
    }

    if (title.trim().length < 2) {
      return "제목은 최소 2자 이상이어야 합니다.";
    }

    if (!category) {
      return "카테고리를 선택해주세요.";
    }

    if (!content.trim()) {
      return "내용을 입력해주세요.";
    }

    if (imageFile && !previewUrl) {
      return "대표 이미지를 선택해주세요.";
    }

    return null;
  };

  const hadleSubmit = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("category", category);
      formData.append("content", content);

      if (imageFile) {
        formData.append("file", imageFile);
      }

      if (isEditMode && initialPost?.thumbnail) {
        formData.append("thumbnail", initialPost?.thumbnail);
      }

      const requestPath = isEditMode
        ? `/api/post/${initialPost?._id}/`
        : "/api/post/";

      const requestMethod = isEditMode ? "PUT" : "POST";

      const response = await fetch(requestPath, {
        method: requestMethod,
        body: formData,
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(
          data?.error ||
            `게시글 ${isEditMode ? "수정" : "생성"}에 실패하였습니다.`,
        );
      }

      const data = await response.json();
      const postId = data?._id;

      if (!postId) {
        throw new Error("게시물 ID를 받아오는 데 실패하였습니다.");
      }

      await demand();
      router.replace(`/post/${postId}`);
      router.refresh();
    } catch (e) {
      console.error(e);
      setError(
        e instanceof Error
          ? e.message
          : `게시물 ${isEditMode ? "수정" : "작성"} 중 오류가 발생하였습니다.`,
      );
      setIsSubmitting(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    if (!file) return;

    const MAX_FILE_SIZE = 10 * 1024 * 1024;

    // 파일 크기 검증(10MB)
    if (file?.size > MAX_FILE_SIZE) {
      setError("이미지 파일은 10MB 이하여야 합니다.");
      return;
    }

    // 파일 타입 검증
    if (!file.type.startsWith("image/")) {
      setError("이미지 파일만 업로드 가능합니다.");
      return;
    }

    setImageFile(file);
  };

  const handleCancel = async () => {
    router.back();
  };

  const handlePickImage = () => {
    fileInputRef?.current?.click();
  };

  useEffect(() => {
    if (!initialPost) {
      setTitle("");
      setCategory(categories[0]);
      setContent("");
      setError("");
      setImageFile(null);
    }
    setIsSubmitting(false);
  }, [initialPost]);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (imageFile && previewUrl && previewUrl.startsWith("blob:")) {
      return () => {
        URL.revokeObjectURL(previewUrl);
      };
    }
  }, [imageFile, previewUrl]);

  return (
    <>
      <form className='flex flex-col gap-6' onSubmit={hadleSubmit}>
        {/* Title */}

        <div className='flex flex-col gap-2'>
          <label
            htmlFor='title'
            className='text-sm font-medium text-foreground'
          >
            Title
          </label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            id='title'
            type='text'
            placeholder='Enter post title'
            className='h-11 w-full rounded-lg border-none bg-secondary px-4 text-sm text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-primary'
          />
        </div>

        {/* Category */}
        <div className='flex flex-col gap-2'>
          <label
            htmlFor='category'
            className='text-sm font-medium text-foreground'
          >
            Category
          </label>
          <div className='relative'>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              id='category'
              className='h-11 w-full appearance-none rounded-lg border border-border bg-secondary px-4 pr-10 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary'
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <ChevronDownIcon className='pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground' />
          </div>
        </div>

        {/* Featured Image */}
        <div className='flex flex-col gap-2'>
          <label className='text-sm font-medium text-foreground'>
            Featured Image
          </label>
          <input
            ref={fileInputRef}
            onChange={handleImageChange}
            type='file'
            accept='image/png,image/jpeg'
            className='hidden'
          />
          {/* 이미지 미리보기 */}
          {canShowPreview && (
            <div
              className='relative aspect-video cursor-pointer overflow-hidden rounded-lg border-2 border-dashed border-border'
              role='button'
              tabIndex={0}
              onClick={handlePickImage}
            >
              <CustomImage
                src={previewUrl}
                alt='Preview'
                fill
                className='object-cover'
                defaultImg='/placeholder.svg'
              />
            </div>
          )}

          {/* 이미지 업로드  */}
          {!canShowPreview && (
            <div
              className='flex aspect-video cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border transition-colors hover:border-muted-foreground'
              role='button'
              tabIndex={0}
              onClick={handlePickImage}
            >
              <ImagePlusIcon className='h-12 w-12 text-muted-foreground' />
              <p className='text-sm text-muted-foreground'>
                Click to upload image
              </p>
              <p className='text-xs text-muted-foreground'>
                PNG, JPG up to 10MB
              </p>
            </div>
          )}
        </div>

        {/* Content */}
        <div className='flex flex-col gap-2'>
          <label
            htmlFor='content'
            className='text-sm font-medium text-foreground'
          >
            Content
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            id='content'
            placeholder='Write your post content here...'
            rows={12}
            className='w-full resize-y rounded-lg border-none bg-secondary p-4 text-sm leading-relaxed text-foreground placeholder-muted-foreground outline-none focus:ring-2 focus:ring-primary'
          />
        </div>
        {error && (
          <div
            className='
        rounded-lg border border-rose-500 bg-rose-500/10 px-4 
        mb-2 text-sm text-rose-500 py-3'
          >
            {error}
          </div>
        )}
        {/* Actions */}
        <div className='flex items-center gap-3'>
          <button
            disabled={isSubmitting}
            type='submit'
            className='rounded-lg bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50'
          >
            {isSubmitting
              ? isEditMode
                ? "Updateing"
                : "Publishing..."
              : isEditMode
                ? "Update Post"
                : "Publish Post"}
          </button>
          <button
            disabled={isSubmitting}
            type='button'
            onClick={handleCancel}
            className='rounded-lg bg-secondary px-6 py-2.5 text-sm font-medium text-secondary-foreground transition-colors hover:opacity-90 disabled:opacity-50'
          >
            Cancel
          </button>
        </div>
      </form>
    </>
  );
}
