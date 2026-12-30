import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider} from 'firebase/auth'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "shifraai-5e7bb.firebaseapp.com",
  projectId: "shifraai-5e7bb",
  storageBucket: "shifraai-5e7bb.firebasestorage.app",
  messagingSenderId: "768875923547",
  appId: "1:768875923547:web:667a623f50b7a5535a177e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app)
const provider = new GoogleAuthProvider()

export {auth , provider}