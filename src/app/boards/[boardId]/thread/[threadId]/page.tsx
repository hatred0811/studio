'use client';

import { notFound, useParams } from 'next/navigation';
import { BoardHeader } from '@/components/board-header';
import { PostComponent } from '@/components/post-component';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import { useMemo, useContext, useEffect } from 'react';
import type { ThreadWithAllPosts, Board, Post } from '@/lib/types';
import {
  useDoc,
  useCollection,
  useFirestore,
  useMemoFirebase,
} from '@/firebase';
import {
  doc,
  collection,
  query,
  orderBy,
} from 'firebase/firestore';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { createPost } from '@/lib/firestore';
import { UserContext } from '@/context/user-context';

const replyFormSchema = z.object({
  name: z.string().max(50).optional(),
  comment: z.string().min(1, 'A comment is required.').max(2000),
  image: z.any().optional(),
});

function ReplyForm({ boardId, threadId }: { boardId: string; threadId: string }) {
  const { toast } = useToast();
  const { username } = useContext(UserContext);

  const form = useForm<z.infer<typeof replyFormSchema>>({
    resolver: zodResolver(replyFormSchema),
    defaultValues: { name: username || '', comment: '' },
  });

  useEffect(() => {
    form.setValue('name', username || '');
  }, [username, form]);


  const handleSubmit = async (values: z.infer<typeof replyFormSchema>) => {
    try {
      await createPost(
        boardId,
        threadId,
        values.comment,
        undefined,
        undefined,
        undefined,
        values.name
      );
      toast({
        title: 'Reply posted!',
      });
      form.reset({ name: username || '', comment: '' });
    } catch (e: any) {
      console.error(e);
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: e.message || 'Could not post reply.',
      });
    }
  };

  return (
    <Card id="reply" className="my-8">
      <CardHeader>
        <CardTitle>Reply to Thread</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Anonymous" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="comment"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Comment</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Your comment here." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="image"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Image</FormLabel>
                  <FormControl>
                    <Input type="file" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Posting...' : 'Post Reply'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

export default function ThreadPage() {
  const params = useParams();
  const firestore = useFirestore();

  const boardId = params.boardId as string;
  const threadId = params.threadId as string;

  const boardRef = useMemoFirebase(() => {
    if (!firestore || !boardId) return null;
    return doc(firestore, 'boards', boardId);
  }, [firestore, boardId]);
  const { data: board, isLoading: isBoardLoading } = useDoc<Board>(boardRef);

  const threadRef = useMemoFirebase(() => {
    if (!firestore || !boardId || !threadId) return null;
    return doc(firestore, 'boards', boardId, 'topics', threadId);
  }, [firestore, boardId, threadId]);
  const { data: thread, isLoading: isThreadLoading } =
    useDoc<ThreadWithAllPosts>(threadRef);

  const postsQuery = useMemoFirebase(() => {
    if (!firestore || !boardId || !threadId) return null;
    return query(
      collection(firestore, 'boards', boardId, 'topics', threadId, 'posts'),
      orderBy('createdAt', 'asc')
    );
  }, [firestore, boardId, threadId]);
  const { data: posts, isLoading: arePostsLoading } = useCollection<Post>(postsQuery);

  if (isBoardLoading || isThreadLoading || arePostsLoading) {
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
          <Link
            href={`/boards/${board.id}`}
            className="hover:underline text-primary"
          >
            Return to /{board.id}/
          </Link>
          {thread.title && (
            <h1 className="text-xl font-semibold text-foreground mt-2">
              {thread.title}
            </h1>
          )}
        </div>

        <div className="space-y-2">
          {posts?.map((post, index) => (
            <PostComponent
              key={post.id}
              post={post}
              boardId={board.id}
              isOp={index === 0}
            />
          ))}
        </div>

        <ReplyForm boardId={board.id} threadId={thread.id} />
      </main>
    </div>
  );
}
