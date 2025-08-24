import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDvVaBX1rhdwxS6qmMUKkmX-izX742zh0k",
  authDomain: "autograder-83b36.firebaseapp.com",
  projectId: "autograder-83b36",
  storageBucket: "autograder-83b36.firebasestorage.app",
  messagingSenderId: "823198919928",
  appId: "1:823198919928:web:05d67e973bcb01d0895f0d",
  measurementId: "G-E6QPFQDNGH"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Auth
const auth = getAuth(app);

// Initialize Firestore
const db = getFirestore(app);

// Initialize Firebase Storage
const storage = getStorage(app);

export { auth, db, storage };
export default app;
