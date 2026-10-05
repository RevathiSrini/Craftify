import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyAmkzLiukQGAhpnzMxMD2COg9sJzN4IYjU",
  authDomain: "gen-lang-client-0824512856.firebaseapp.com",
  projectId: "gen-lang-client-0824512856",
  storageBucket: "gen-lang-client-0824512856.firebasestorage.app",
  messagingSenderId: "41261694704",
  appId: "1:41261694704:web:aa00603d9f0564fa304c35"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Correctly initialize Firestore with our custom provisioned database ID
const db = getFirestore(app, "ai-studio-craftify-f2150d9e-803a-45aa-b9cc-cfd86a9ac4f6");

const auth = getAuth(app);

// Check connections
async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration or network.");
    }
  }
}
testConnection();

export { app, db, auth };
