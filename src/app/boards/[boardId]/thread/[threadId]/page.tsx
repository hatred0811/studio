"use client"

import { getBoard, getThreadById } from '@/lib/data';
import { notFound, useParams } from 'next/navigation';
import { BoardHeader } from '@/components/board-header';
import { PostComponent } from '@/components/post-component';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import type { Thread, Board } from '@/lib/data';


function ReplyForm() {
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        alert("This form is for demonstration purposes and does not post a real reply.");
    };

    return (
        <Card id="reply" className="my-8">
            <CardHeader>
                <CardTitle>Reply to Thread</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid w-full gap-1.5">
                        <Label htmlFor="comment">Comment</Label>
                        <Textarea placeholder="Your comment here." id="comment" required />
                    </div>
                    <div className="grid w-full max-w-sm items-center gap-1.5">
                        <Label htmlFor="picture">Image</Label>
                        <Input id="picture" type="file" />
                    </div>
                    <Button type="submit">Post Reply</Button>
                </form>
            </CardContent>
        </Card>
    )
}

export default function ThreadPage() {
    const params = useParams();
    const [thread, setThread] = useState<Thread | null>(null);
    const [board, setBoard] = useState<Board | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    const boardId = Array.isArray(params.boardId) ? params.boardId[0] : params.boardId;
    const threadIdStr = Array.isArray(params.threadId) ? params.threadId[0] : params.threadId;

    useEffect(() => {
        if (boardId && threadIdStr) {
            const threadId = parseInt(threadIdStr, 10);
            const foundBoard = getBoard(boardId);
            const foundThread = getThreadById(threadId);

            if (!foundBoard || !foundThread || foundThread.boardId !== foundBoard.id) {
                // In a real app, this would redirect to a 404 page.
                // For client component, we just handle the state.
            } else {
                setBoard(foundBoard);
                setThread(foundThread);
            }
            setIsLoading(false);
        }
    }, [boardId, threadIdStr]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background text-foreground">
                <BoardHeader />
                <main className="container mx-auto p-4">
                    <p>Loading...</p>
                </main>
            </div>
        );
    }
    
    if (!board || !thread) {
        return notFound();
    }

    return (
        <div className="min-h-screen bg-background text-foreground">
            <BoardHeader />
            <main className="container mx-auto p-2 md:p-4">
                <div className="text-sm text-muted-foreground mb-4">
                    <Link href={`/boards/${board.id}`} className="hover:underline text-primary">Return to /{board.id}/</Link>
                    {thread.subject && <h1 className="text-xl font-semibold text-foreground mt-2">{thread.subject}</h1>}
                </div>

                <div className="space-y-2">
                    {thread.posts.map((post, index) => (
                        <PostComponent key={post.id} post={post} boardId={board.id} isOp={index === 0} />
                    ))}
                </div>
                
                <ReplyForm />
            </main>
        </div>
    );
}
