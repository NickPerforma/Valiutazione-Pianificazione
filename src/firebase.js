import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut as fbSignOut, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyB_l21F6_wRYDX9SdQlthRghnIXXqs3AnA",
  authDomain: "valutazione-pianificazione.firebaseapp.com",
  projectId: "valutazione-pianificazione",
  storageBucket: "valutazione-pianificazione.firebasestorage.app",
  messagingSenderId: "514386269851",
  appId: "1:514386269851:web:39cdf6e1b02b7698fb583e"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

const googleProvider = new GoogleAuthProvider();

export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutUser() {
  await fbSignOut(auth);
}

export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}

// ─── Firestore helpers ───
export async function loadUserData(uid) {
  const snap = await getDoc(doc(db, "valutazioni", uid));
  if (snap.exists()) return snap.data().data;
  return null;
}

export async function saveUserData(uid, data) {
  await setDoc(doc(db, "valutazioni", uid), {
    data,
    updatedAt: serverTimestamp()
  }, { merge: true });
}
