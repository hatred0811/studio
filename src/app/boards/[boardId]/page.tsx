'use client';

import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { BoardHeader } from '@/components/board-header';
import { NewThreadForm } from '@/components/new-thread-form';
import { PostComponent } from '@/components/post-component';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useDoc, useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, query, orderBy, limit, getDocs } from 'firebase/firestore';
import type { Board, Topic, Post, ThreadWithLimitedPosts } from '@/lib/types';
import { useEffect, useState } from 'react';
import { PlusCircle } from 'lucide-react';

export default function BoardPage() {
  const params = useParams();
  const boardId = params.boardId as string;
  const firestore = useFirestore();
  const [threads, setThreads] = useState<ThreadWithLimitedPosts[]>([]);
  const [threadsLoading, setThreadsLoading] = useState(true);
  const [isFormVisible, setIsFormVisible] = useState(false);

  const boardRef = useMemoFirebase(() => {
    if (!firestore || !boardId) return null;
    return doc(firestore, 'boards', boardId);
  }, [firestore, boardId]);

  const { data: board, isLoading: isBoardLoading } = useDoc<Board>(boardRef);

  const topicsQuery = useMemoFirebase(() => {
    if (!firestore || !boardId) return null;
    return query(
      collection(firestore, 'boards', boardId, 'topics'),
      orderBy('bumpedAt', 'desc')
    );
  }, [firestore, boardId]);

  const { data: topics, isLoading: areTopicsLoading } =
    useCollection<Topic>(topicsQuery);

  useEffect(() => {
    if (!topics || !firestore) return;

    const fetchPostsForTopics = async () => {
      setThreadsLoading(true);
      const threadsWithPosts = await Promise.all(
        topics.map(async (topic) => {
          const postsQuery = query(
            collection(
              firestore,
              'boards',
              boardId,
              'topics',
              topic.id,
              'posts'
            ),
            orderBy('createdAt', 'asc')
          );
          
          const postSnap = await getDocs(postsQuery);
          const posts = postSnap.docs.map(d => ({ ...d.data(), id: d.id } as Post));
          
          return {
            ...topic,
            posts: posts,
            replyCount: posts.length - 1,
          };
        })
      );
      setThreads(threadsWithPosts);
      setThreadsLoading(false);
    };

    fetchPostsForTopics();
  }, [topics, firestore, boardId]);


  if (isBoardLoading || areTopicsLoading || threadsLoading) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <BoardHeader />
        <main className="container mx-auto p-4">
          <p>Loading...</p>
        </main>
      </div>
    );
  }
  
  if (!board) {
    return notFound();
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <BoardHeader />
      <main className="container mx-auto p-2 md:p-4">
        <div className="text-center my-4">
          <h1 className="text-3xl font-bold font-headline">
            /{board.id}/ - {board.name}
          </h1>
          <p className="text-muted-foreground">{board.description}</p>
        </div>

        <div className="flex justify-center my-4">
          <Button onClick={() => setIsFormVisible(!isFormVisible)}>
            <PlusCircle className="mr-2 h-4 w-4" />
            {isFormVisible ? 'Fechar' : 'Criar Tópico'}
          </Button>
        </div>

        {isFormVisible && <NewThreadForm />}

        <Separator className="my-4" />

        <div className="space-y-4">
          {threads.map((thread) => (
            <div key={thread.id}>
              <PostComponent
                post={thread.posts[0]}
                boardId={board.id}
                isOp={true}
              />

              {thread.posts.length > 1 && (
                <div className="mt-2 space-y-2 pl-4 md:pl-8">
                  {thread.posts
                    .slice(1)
                    .slice(-3)
                    .map((reply) => (
                      <PostComponent
                        key={reply.id}
                        post={reply}
                        boardId={board.id}
                        isOp={false}
                      />
                    ))}
                </div>
              )}

              <div className="text-xs mt-2 ml-4 md:ml-8 flex items-center gap-2">
                {thread.replyCount > 3 && (
                  <span className="text-muted-foreground">
                    {thread.replyCount - 3} more replies.
                  </span>
                )}
                <Link href={`/boards/${board.id}/thread/${thread.id}`}>
                  <Button variant="link" className="p-0 h-auto text-sm">
                    View Full Thread
                  </Button>
                </Link>
              </div>
              <Separator className="mt-4" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
