'use client';

import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';
import type { Board } from '@/lib/types';
import { useContext, useState } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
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
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { createBoard } from '@/lib/firestore';
import { UserContext } from '@/context/user-context';

const newBoardFormSchema = z.object({
  id: z.string().min(1, 'ID is required').max(10, 'ID is too long'),
  name: z.string().min(1, 'Name is required').max(50),
  description: z.string().min(1, 'Description is required').max(200),
});

function NewBoardForm({ onFinish }: { onFinish: () => void }) {
  const { toast } = useToast();
  const form = useForm<z.infer<typeof newBoardFormSchema>>({
    resolver: zodResolver(newBoardFormSchema),
    defaultValues: { id: '', name: '', description: '' },
  });

  const handleSubmit = async (values: z.infer<typeof newBoardFormSchema>) => {
    try {
      await createBoard(values.id, values.name, values.description);
      toast({
        title: 'Board created!',
        description: `Board /${values.id}/ has been created.`,
      });
      form.reset();
      onFinish();
    } catch (e: any) {
      console.error(e);
      toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: e.message || 'Could not create board.',
      });
    }
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Create a new board</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ID (e.g. 'g', 'tech')</FormLabel>
                  <FormControl>
                    <Input placeholder="g" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Technology" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="All things technology."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Creating...' : 'Create Board'}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

function NameSelector() {
  const { username, setUsername } = useContext(UserContext);
  const [name, setName] = useState(username || '');

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setName(e.target.value);
  };

  const handleNameSave = () => {
    setUsername(name);
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Seu Nome</CardTitle>
        <CardDescription>
          Defina um nome de usuário para seus posts. Ele será salvo no seu navegador.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex gap-2">
        <Input
          placeholder="Anonymous"
          value={name}
          onChange={handleNameChange}
        />
        <Button onClick={handleNameSave}>Salvar</Button>
      </CardContent>
    </Card>
  );
}

export default function Home() {
  const firestore = useFirestore();
  const [isFormVisible, setIsFormVisible] = useState(false);

  const boardsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'boards'), orderBy('name'));
  }, [firestore]);

  const { data: boards, isLoading } = useCollection<Board>(boardsQuery);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="p-4 pt-12 text-center">
        <h1 className="text-6xl font-bold font-headline">7chan</h1>
        <p className="text-muted-foreground">Uma cópia barata do 4chan</p>
      </header>
      <main className="container mx-auto max-w-4xl p-4">
        <NameSelector />

        <Card>
          <CardHeader className='flex-row items-center justify-between'>
            <div>
              <CardTitle>Boards</CardTitle>
              <CardDescription>Select a board to start browsing.</CardDescription>
            </div>
            <Button size="sm" onClick={() => setIsFormVisible(!isFormVisible)}>
              <PlusCircle className="mr-2 h-4 w-4" />
              {isFormVisible ? 'Close' : 'Create Board'}
            </Button>
          </CardHeader>
          {isFormVisible && (
            <CardContent>
              <NewBoardForm onFinish={() => setIsFormVisible(false)} />
            </CardContent>
          )}
          <CardContent>
            {isLoading && <p>Loading boards...</p>}
            {boards && (
              <ul className="space-y-2">
                {boards.map((board, index) => (
                  <li key={board.id}>
                    <Link
                      href={`/boards/${board.id}`}
                      className="block p-2 rounded-md hover:bg-accent"
                    >
                      <h2 className="text-lg font-semibold">
                        /{board.id}/ - {board.name}
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        {board.description}
                      </p>
                    </Link>
                    {index < boards.length - 1 && <Separator />}
                  </li>
                ))}
              </ul>
            )}
            {boards?.length === 0 && !isLoading && <p>No boards yet. Create one to get started!</p>}
          </CardContent>
        </Card>
      </main>
      <footer className="text-center p-4 mt-8 text-xs text-muted-foreground">
        <p>
          All trademarks and copyrights on this page are owned by their
          respective parties. Images and comments are the responsibility of the
          posters.
        </p>
      </footer>
    </div>
  );
}
