'use server';

import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  writeBatch,
  setDoc,
  getFirestore,
} from 'firebase/firestore';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { firebaseConfig } from '@/firebase/config';
import type { Board, Topic, Post } from '@/lib/types';

function getFirestoreInstance() {
  if (!getApps().length) {
    let firebaseApp;
    try {
      firebaseApp = initializeApp();
    } catch (e) {
      if (process.env.NODE_ENV === 'production') {
        console.warn(
          'Automatic initialization failed. Falling back to firebase config object.',
          e
        );
      }
      firebaseApp = initializeApp(firebaseConfig);
    }
    return getFirestore(firebaseApp);
  }
  return getFirestore(getApp());
}


export async function createBoard(
  id: string,
  name: string,
  description: string
) {
  const firestore = getFirestoreInstance();
  const boardRef = doc(firestore, 'boards', id);

  const newBoard: Omit<Board, 'id'> = {
    name,
    description,
  };

  await setDoc(boardRef, newBoard);

  return { boardId: id };
}

export async function createThread(
  boardId: string,
  title: string,
  comment: string,
  imageUrl?: string,
  imageName?: string,
  imageSize?: string,
  name?: string
) {
  const firestore = getFirestoreInstance();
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
    ...(name && { name }),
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
  imageSize?: string,
  name?: string,
) {
  const firestore = getFirestoreInstance();
  const postsCollection = collection(
    firestore,
    'boards',
    boardId,
    'topics',
    topicId,
    'posts'
  );

  const newPost: Omit<Post, 'id' | 'topicId'> = {
    content: comment,
    createdAt: serverTimestamp() as any,
    ...(imageUrl && { imageUrl, imageName, imageSize }),
    ...(name && { name }),
  };

  const postRef = await addDoc(postsCollection, newPost);

  // Also bump the thread
  const topicRef = doc(firestore, 'boards', boardId, 'topics', topicId);
  await setDoc(topicRef, { bumpedAt: serverTimestamp() }, { merge: true });

  return { postId: postRef.id };
}
