
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getFunctions } from 'firebase/functions';

// Updated with provided Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyAom22z3gdZWU1wZE8v3n-qhS4sipxmic0",
  authDomain: "bit-saas-3198f.firebaseapp.com",
  projectId: "bit-saas-3198f",
  storageBucket: "bit-saas-3198f.firebasestorage.app",
  messagingSenderId: "1055134295250",
  appId: "1:1055134295250:web:ba239ee74143e54f8eb90b"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const functions = getFunctions(app);
