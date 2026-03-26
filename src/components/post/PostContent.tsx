export default function PostContent({ content }: { content: string }) {
  return (
    <article className='mb-8'>
      <div className='mb-4 text-sm leading-relaxed text-foreground/85'>
        {content}
      </div>
    </article>
  );
}
