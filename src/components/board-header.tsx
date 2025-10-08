import Link from 'next/link';
import { getBoards } from '@/lib/data';

export function BoardHeader() {
  const boards = getBoards();
  return (
    <header className="bg-card border-b sticky top-0 z-10">
      <nav className="container mx-auto px-4 py-2 flex justify-between items-center">
        <Link href="/" className="font-bold text-lg hover:text-primary">AnonImageBoard</Link>
        <div className="flex items-center gap-1 text-sm font-medium">
          [
          {boards.map((board, index) => (
            <span key={board.id}>
              <Link href={`/boards/${board.id}`} className="hover:text-primary hover:underline px-1">
                {board.id}
              </Link>
              {index < boards.length - 1 && <span className="">/</span>}
            </span>
          ))}
          ]
        </div>
      </nav>
    </header>
  );
}
