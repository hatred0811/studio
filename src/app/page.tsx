import Link from 'next/link';
import { getBoards } from '@/lib/data';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';

export default function Home() {
  const boards = getBoards();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="p-4 pt-12 text-center">
        <h1 className="text-4xl font-bold font-headline">AnonImageBoard</h1>
        <p className="text-muted-foreground">An anonymous image board.</p>
      </header>
      <main className="container mx-auto max-w-4xl p-4">
        <Card>
          <CardHeader>
            <CardTitle>Boards</CardTitle>
            <CardDescription>Select a board to start browsing.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {boards.map((board, index) => (
                <li key={board.id}>
                  <Link href={`/boards/${board.id}`} className="block p-2 rounded-md hover:bg-accent">
                    <h2 className="text-lg font-semibold">/{board.id}/ - {board.name}</h2>
                    <p className="text-sm text-muted-foreground">{board.description}</p>
                  </Link>
                  {index < boards.length - 1 && <Separator />}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </main>
      <footer className="text-center p-4 mt-8 text-xs text-muted-foreground">
        <p>All trademarks and copyrights on this page are owned by their respective parties. Images and comments are the responsibility of the posters.</p>
      </footer>
    </div>
  );
}
