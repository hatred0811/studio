import Link from 'next/link';
import { getBoard, getThreadsForBoard } from '@/lib/data';
import { notFound } from 'next/navigation';
import { BoardHeader } from '@/components/board-header';
import { NewThreadForm } from '@/components/new-thread-form';
import { PostComponent } from '@/components/post-component';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';

type BoardPageProps = {
  params: {
    boardId: string;
  };
};

export async function generateMetadata({ params }: BoardPageProps) {
  const board = getBoard(params.boardId);
  if (!board) {
    return { title: 'Not Found' };
  }
  return {
    title: `/${board.id}/ - ${board.name}`,
    description: board.description,
  };
}


export default function BoardPage({ params }: BoardPageProps) {
  const board = getBoard(params.boardId);
  if (!board) {
    notFound();
  }

  const threads = getThreadsForBoard(params.boardId);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <BoardHeader />
      <main className="container mx-auto p-2 md:p-4">
        <div className="text-center my-4">
          <h1 className="text-3xl font-bold font-headline">/{board.id}/ - {board.name}</h1>
          <p className="text-muted-foreground">{board.description}</p>
        </div>

        <NewThreadForm />

        <Separator className="my-4" />

        <div className="space-y-4">
          {threads.map(thread => (
            <div key={thread.id}>
              <PostComponent post={thread.posts[0]} boardId={board.id} isOp={true} />
              
              {thread.posts.length > 1 && (
                <div className="mt-2 space-y-2 pl-4 md:pl-8">
                  {thread.posts.slice(1).slice(-3).map(reply => (
                    <PostComponent key={reply.id} post={reply} boardId={board.id} isOp={false} />
                  ))}
                </div>
              )}
              
              <div className="text-xs mt-2 ml-4 md:ml-8 flex items-center gap-2">
                {thread.replyCount > 3 && <span className="text-muted-foreground">{thread.replyCount - 3} more replies.</span>}
                <Link href={`/boards/${board.id}/thread/${thread.id}`}>
                  <Button variant="link" className="p-0 h-auto text-sm">View Full Thread</Button>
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
