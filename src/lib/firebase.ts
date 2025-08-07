import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  projectId: "tolltaggo",
  appId: "1:795918914553:web:6cee6dcd5f093dcaef2328",
  storageBucket: "tolltaggo.firebasestorage.app",
  apiKey: "AIzaSyDlKJS3r2N_GfD45Inpla6LEaGvRO8MN2Q",
  authDomain: "tolltaggo.firebaseapp.com",
  messagingSenderId: "795918914553",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
