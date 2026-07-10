import {
  collection,
  doc,
  setDoc,
  addDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  getDocs,
  serverTimestamp,
  type QueryConstraint,
  type DocumentData
} from "firebase/firestore";
import { db } from "./firebase";

/**
 * Add a document with optional custom ID (useful for matching auth UID)
 */
export async function addDocument<T extends DocumentData>(
  collectionName: string,
  data: T,
  customId?: string
) {
  try {
    const colRef = collection(db, collectionName);
    const now = serverTimestamp();
    const docData = {
      ...data,
      createdAt: now,
      updatedAt: now,
    };

    if (customId) {
      const docRef = doc(db, collectionName, customId);
      await setDoc(docRef, { ...docData, id: customId });
      return { id: customId, error: null };
    } else {
      const docRef = await addDoc(colRef, docData);
      // Update with generated ID to ensure consistency
      await updateDoc(docRef, { id: docRef.id });
      return { id: docRef.id, error: null };
    }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Failed to add document.";
    return { id: null, error: errorMsg };
  }
}

/**
 * Update an existing document
 */
export async function updateDocument<T extends DocumentData>(
  collectionName: string,
  docId: string,
  data: Partial<T>
) {
  try {
    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
    return { error: null };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Failed to update document.";
    return { error: errorMsg };
  }
}

/**
 * Fetch a single document by ID
 */
export async function getDocument(collectionName: string, docId: string) {
  try {
    const docRef = doc(db, collectionName, docId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { data: docSnap.data(), error: null };
    }
    return { data: null, error: "Document does not exist." };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Failed to fetch document.";
    return { data: null, error: errorMsg };
  }
}

/**
 * Delete a document by ID
 */
export async function deleteDocument(collectionName: string, docId: string) {
  try {
    const docRef = doc(db, collectionName, docId);
    await deleteDoc(docRef);
    return { error: null };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Failed to delete document.";
    return { error: errorMsg };
  }
}

/**
 * Query documents in a collection
 */
export async function queryDocuments(
  collectionName: string,
  ...constraints: QueryConstraint[]
) {
  try {
    const colRef = collection(db, collectionName);
    const q = query(colRef, ...constraints);
    const querySnapshot = await getDocs(q);
    const results: DocumentData[] = [];
    querySnapshot.forEach((docSnap) => {
      results.push(docSnap.data());
    });
    return { data: results, error: null };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Query failed.";
    return { data: null, error: errorMsg };
  }
}

/**
 * Query documents specific to a user
 */
export async function getUserDocuments(collectionName: string, userId: string) {
  return queryDocuments(collectionName, where("userId", "==", userId));
}
