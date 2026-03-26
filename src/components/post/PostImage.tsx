import CustomImage from "../common/CustomImage";

export default function PostImage(post: { post: Post }) {
  return (
    <div className='relative mb-8 aspect-video overflow-hidden rounded-lg'>
      <CustomImage
        src={post.post.thumbnail}
        alt={post.post.title}
        fill
        className='object-cover'
        defaultImg='/placeholder.svg'
      />
    </div>
  );
}
