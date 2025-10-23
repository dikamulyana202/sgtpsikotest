import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAGjXFn2HINddiPlXDH8nuaMg7F6CQgJ4s",
  authDomain: "sgt-test-8a3f3.firebaseapp.com",
  projectId: "sgt-test-8a3f3",
  storageBucket: "sgt-test-8a3f3.firebasestorage.app",
  messagingSenderId: "317574625119",
  appId: "1:317574625119:web:50fd970cb7d329445028ea",
  measurementId: "G-9WWYNQGY3T",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
