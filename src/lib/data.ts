import { PlaceHolderImages } from '@/lib/placeholder-images';

export interface Board {
  id: string;
  name: string;
  description: string;
}

export interface Post {
  id: number;
  threadId: number;
  comment: string;
  createdAt: string;
  imageUrl?: string;
  imageName?: string;
  imageSize?: string;
}

export interface Thread {
  id: number;
  boardId: string;
  subject?: string;
  createdAt: string;
  lastBumpedAt: string;
  posts: Post[];
  replyCount: number;
  imageCount: number;
}

const boards: Board[] = [
  { id: 'g', name: 'Technology', description: 'Discussions about technology' },
  { id: 'b', name: 'Random', description: 'Anything goes' },
  { id: 'a', name: 'Anime & Manga', description: 'For weebs' },
];

const threads: Thread[] = [
  {
    id: 1,
    boardId: 'g',
    subject: 'What are you programming?',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    lastBumpedAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
    posts: [
      {
        id: 1,
        threadId: 1,
        comment: `A personal project in Next.js, of course.\nIt's an image board, how original.\n> haha funny`,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        imageUrl: PlaceHolderImages[0].imageUrl,
        imageName: 'dev.png',
        imageSize: '120KB',
      },
      {
        id: 2,
        threadId: 1,
        comment: `>>1\nNice. I'm building a ray tracer in Rust. It's slow but fun.`,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 1).toISOString(),
      },
      {
        id: 3,
        threadId: 1,
        comment: `Just finished my CS homework. I hate Java.`,
        createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
        imageUrl: PlaceHolderImages[1].imageUrl,
        imageName: 'java_sucks.jpg',
        imageSize: '88KB',
      },
    ],
    replyCount: 2,
    imageCount: 2
  },
  {
    id: 2,
    boardId: 'g',
    subject: 'New M4 MacBook Pro is out',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    lastBumpedAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    posts: [
      {
        id: 4,
        threadId: 2,
        comment: `Thoughts? Seems overpriced as usual. But that screen...`,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        imageUrl: PlaceHolderImages[2].imageUrl,
        imageName: 'm4_pro.jpg',
        imageSize: '210KB',
      },
      {
        id: 5,
        threadId: 2,
        comment: `Waiting for reviews. The AI features look like a gimmick.`,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
      },
    ],
    replyCount: 1,
    imageCount: 1
  },
  {
    id: 3,
    boardId: 'b',
    subject: 'Post pics of your pets',
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    lastBumpedAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    posts: [
        {
            id: 6,
            threadId: 3,
            comment: `Here's my doggo.`,
            createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
            imageUrl: PlaceHolderImages[3].imageUrl,
            imageName: 'dog.jpg',
            imageSize: '300KB',
        },
        {
            id: 7,
            threadId: 3,
            comment: `>>6\nCute!`,
            createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
        }
    ],
    replyCount: 1,
    imageCount: 1
  }
];

export const getBoards = (): Board[] => boards;

export const getBoard = (id: string): Board | undefined => boards.find(b => b.id === id);

export const getThreadsForBoard = (boardId: string): Thread[] => {
  return threads
    .filter(t => t.boardId === boardId)
    .sort((a, b) => new Date(b.lastBumpedAt).getTime() - new Date(a.lastBumpedAt).getTime());
};

export const getThreadById = (threadId: number): Thread | undefined => {
  return threads.find(t => t.id === threadId);
};
