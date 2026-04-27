import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
// (We will replace this with real credentials once the project is created)
const firebaseConfig = {
  apiKey: "AIzaSyAtT11--BqLUtP5aO1nDsf0fc0KVQM4klw",
  authDomain: "habitual-3a654.firebaseapp.com",
  projectId: "habitual-3a654",
  storageBucket: "habitual-3a654.firebasestorage.app",
  messagingSenderId: "488682443871",
  appId: "G-MY9S1WVC52"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
