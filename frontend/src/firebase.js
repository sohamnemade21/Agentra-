import { getAuth, GoogleAuthProvider } from "firebase/auth"
import { initializeApp } from "firebase/app";
const firebaseConfig = {
  apiKey: "import.meta.env.VITE_FIREBASE_API_KEY",
  authDomain: "vidtube-50641.firebaseapp.com",
  projectId: "vidtube-50641",
  storageBucket: "vidtube-50641.firebasestorage.app",
  messagingSenderId: "1001831891530",
  appId: "1:1001831891530:web:276e2e23e45a28d93e5cb3"
};


const app = initializeApp(firebaseConfig);

export const auth=getAuth(app)
export const googleProvider = new GoogleAuthProvider()