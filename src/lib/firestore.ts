'use server';

import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  writeBatch,
  setDoc,
} from 'firebase/firestore';
import { getSdks } from '@/firebase';
import type { Topic, Post } from '@/lib/types';

// This is a server action, so we can use the admin SDK if needed,
// but for simplicity we'll use the client SDK with root privileges.
// In a real app, you'd want to use the Admin SDK for this.
const { firestore } = getSdks();

export async function createThread(
  boardId: string,
  title: string,
  comment: string,
  imageUrl?: string,
  imageName?: string,
  imageSize?: string
) {
  const topicsCollection = collection(firestore, 'boards', boardId, 'topics');

  const newTopic: Omit<Topic, 'id'> = {
    boardId,
    title,
    createdAt: serverTimestamp() as any,
    bumpedAt: serverTimestamp() as any,
  };
  
  const topicRef = doc(topicsCollection);

  const newPost: Omit<Post, 'id' | 'topicId'> = {
    content: comment,
    createdAt: serverTimestamp() as any,
    ...(imageUrl && { imageUrl, imageName, imageSize }),
  };

  const postRef = doc(collection(topicRef, 'posts'));
  
  const batch = writeBatch(firestore);

  batch.set(topicRef, { ...newTopic, id: topicRef.id });
  batch.set(postRef, { ...newPost, id: postRef.id, topicId: topicRef.id });

  await batch.commit();

  return { topicId: topicRef.id };
}


export async function createPost(
    boardId: string,
    topicId: string,
    comment: string,
    imageUrl?: string,
    imageName?: string,
    imageSize?: string
) {
    const postsCollection = collection(firestore, 'boards', boardId, 'topics', topicId, 'posts');

    const newPost: Omit<Post, 'id' | 'topicId'> = {
        content: comment,
        createdAt: serverTimestamp() as any,
        ...(imageUrl && { imageUrl, imageName, imageSize }),
    };

    const postRef = await addDoc(postsCollection, newPost);
    
    // Also bump the thread
    const topicRef = doc(firestore, 'boards', boardId, 'topics', topicId);
    await setDoc(topicRef, { bumpedAt: serverTimestamp() }, { merge: true });

    return { postId: postRef.id };
}
