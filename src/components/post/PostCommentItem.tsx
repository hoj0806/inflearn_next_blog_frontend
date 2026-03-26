import { CopyIcon } from "../ui/Icons";
import CustomImage from "../common/CustomImage";
import { format } from "date-fns";

export default function PostCommentItem({
  userId,
  comment,
  deletingId,
  handleDelete,
}: {
  userId: string;
  comment: Comments;
  deletingId: string | null;
  handleDelete: (commentId: string) => Promise<void>;
}) {
  return (
    <div className='flex gap-3 rounded-lg bg-secondary/50 p-4'>
      <div className='relative h-9 w-9 shrink-0 overflow-hidden rounded-full'>
        <CustomImage
          src={comment.author.profileImage}
          alt={comment.author.nickname}
          fill
          defaultImg=' placeholder-user.svg'
          className='object-cover'
        />
      </div>
      <div className='flex-1'>
        <div className='mb-1 flex items-center justify-between'>
          <span className='text-sm font-medium text-foreground'>
            {comment.author.nickname}
          </span>
          <span className='text-xs text-muted-foreground'>
            {format(comment.createdAt, "yyyy.MM.dd")}
          </span>
        </div>
        <p className='mb-2 text-sm leading-relaxed text-foreground/85'>
          {comment.content}
        </p>
        {userId === comment.author._id && (
          <button
            onClick={() => handleDelete(comment._id)}
            className='flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-destructive disabled:opacity-50'
            disabled={deletingId === comment._id}
          >
            <CopyIcon className='h-3 w-3' />
            삭제
          </button>
        )}
      </div>
    </div>
  );
}
