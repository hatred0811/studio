import type { Timestamp } from 'firebase/firestore';

export interface Board {
  id: string;
  name: string;
  description: string;
}

export interface Post {
  id: string;
  topicId: string;
  content: string;
  imageUrl?: string;
  imageName?: string;
  imageSize?: string;
  createdAt: Timestamp;
  name?: string;
}

export interface Topic {
  id: string;
  boardId: string;
  title: string;
  createdAt: Timestamp;
  bumpedAt: Timestamp;
}

// This represents a Thread on the board page, with a limited number of posts.
export interface ThreadWithLimitedPosts extends Topic {
    posts: Post[];
    replyCount: number;
}

// This represents a full thread with all posts.
export interface ThreadWithAllPosts extends Topic {
    posts: Post[];
}
