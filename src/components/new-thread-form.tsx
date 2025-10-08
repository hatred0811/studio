'use client';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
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
import { createThread } from '@/lib/firestore';
import { useParams, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useContext, useEffect } from 'react';
import { UserContext } from '@/context/user-context';

const formSchema = z.object({
  name: z.string().max(50).optional(),
  subject: z.string().max(100).optional(),
  comment: z.string().min(1, 'A comment is required.').max(2000),
  image: z.any().optional(),
});

export function NewThreadForm() {
  const params = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const boardId = params.boardId as string;
  const { username } = useContext(UserContext);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: username || '',
      subject: '',
      comment: '',
    },
  });

  useEffect(() => {
    form.setValue('name', username || '');
  }, [username, form]);


  const handleSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      const { topicId } = await createThread(
        boardId,
        values.subject || '',
        values.comment,
        undefined,
        undefined,
        undefined,
        values.name
      );
      toast({
        title: 'Thread created!',
        description: 'Your new thread has been posted.',
      });
      form.reset();
      router.push(`/boards/${boardId}/thread/${topicId}`);
    } catch (e: any) {
      console.error(e);
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: e.message || 'Could not create thread.',
      });
    }
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Create a new thread</CardTitle>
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
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Subject</FormLabel>
                  <FormControl>
                    <Input placeholder="Thread Subject" {...field} />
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
              {form.formState.isSubmitting ? 'Posting...' : 'Post'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
