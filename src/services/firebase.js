import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyArbXTTBvRZ_Xc7HHdgKZJrhi5_ScQ2_qo",
  authDomain: "lifeos-f08ba.firebaseapp.com",
  projectId: "lifeos-f08ba",
  storageBucket: "lifeos-f08ba.firebasestorage.app",
  messagingSenderId: "557325368924",
  appId: "1:557325368924:web:65953514af94447341f099",
  measurementId: "G-F14EZH4X90"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function firebaseSignOut() {
  await signOut(auth);
}

export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}

export { auth };
