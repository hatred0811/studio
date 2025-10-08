'use client';

import Link from 'next/link';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Board } from '@/lib/types';

export function BoardHeader() {
  const firestore = useFirestore();
  const boardsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'boards');
  }, [firestore]);

  const { data: boards } = useCollection<Board>(boardsQuery);

  return (
    <header className="bg-card border-b sticky top-0 z-10">
      <nav className="container mx-auto px-4 py-2 flex justify-between items-center">
        <Link
          href="/"
          className="font-bold text-lg hover:text-primary"
        >
          AnonImageBoard
        </Link>
        {boards && (
          <div className="flex items-center gap-1 text-sm font-medium">
            [
            {boards.map((board, index) => (
              <span key={board.id}>
                <Link
                  href={`/boards/${board.id}`}
                  className="hover:text-primary hover:underline px-1"
                >
                  {board.id}
                </Link>
                {index < boards.length - 1 && <span className="">/</span>}
              </span>
            ))}
            ]
          </div>
        )}
      </nav>
    </header>
  );
}
