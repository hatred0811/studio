'use client';

import Image from 'next/image';
import Link from 'next/link';
import { format } from 'date-fns';
import type { Post } from '@/lib/types';
import { useMemo }from 'react';

type PostProps = {
  post: Post & { threadId?: string }; // threadId might not exist on sub-documents
  boardId: string;
  isOp: boolean;
};

const renderComment = (comment: string) => {
  const lines = comment.split('\n');
  return lines.map((line, index) => {
    if (line.startsWith('>>')) {
      const postId = line.substring(2).trim();
      if (!isNaN(parseInt(postId))) {
        return (
          <p key={index}>
            <a href={`#p${postId}`} className="text-primary hover:underline">
              {line}
            </a>
          </p>
        );
      }
    }
    if (line.startsWith('>')) {
      return (
        <p key={index} className="text-quote">
          {line}
        </p>
      );
    }
    return <p key={index}>{line}</p>;
  });
};

export function PostComponent({ post, boardId, isOp }: PostProps) {
  const postDate = useMemo(() => {
    if (!post.createdAt) return new Date(); // Or some placeholder
    // Firestore Timestamps need to be converted to JS Dates.
    return post.createdAt.toDate();
  }, [post.createdAt]);

  const threadId = post.threadId || post.topicId;

  return (
    <div
      id={`p${post.id}`}
      className="bg-card text-card-foreground rounded-lg border flex gap-4 p-2 md:p-4"
    >
      {post.imageUrl && (
        <div className="flex-shrink-0">
          <p className="text-xs text-muted-foreground mb-1 hidden md:block">
            File:{' '}
            <a
              href={post.imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline text-primary"
            >
              {post.imageName}
            </a>{' '}
            ({post.imageSize})
          </p>
          <a href={post.imageUrl} target="_blank" rel="noopener noreferrer">
            <Image
              src={post.imageUrl}
              alt={post.content.substring(0, 50)}
              width={isOp ? 250 : 125}
              height={isOp ? 200 : 125}
              className="rounded-md object-cover"
              data-ai-hint="random"
            />
          </a>
        </div>
      )}
      <div className="flex-grow min-w-0">
        <div className="text-xs text-muted-foreground flex items-center gap-2 mb-2 flex-wrap">
          {isOp && threadId && (
            <span className="font-bold text-foreground">{`Thread #${threadId.substring(0,6)}`}</span>
          )}
          <span className="font-bold text-foreground">{post.name || 'Anonymous'}</span>
          <span>{format(postDate, 'MM/dd/yy(EEE)HH:mm:ss')}</span>
          <Link href={`#p${post.id}`} className="hover:underline">
            No.{post.id.substring(0,6)}
          </Link>
          {threadId && (
            <Link
              href={`/boards/${boardId}/thread/${threadId}#reply`}
              className="hover:underline text-primary"
            >
              [Reply]
            </Link>
          )}
        </div>
        <div className="text-sm text-foreground break-words space-y-2">
          {renderComment(post.content)}
        </div>
      </div>
    </div>
  );
}
