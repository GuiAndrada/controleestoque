import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyDuDyKeu05Kh8wJ8JPWV3nCSLGpdD-kFhM",
  authDomain: "vue-firebase-1fafa.firebaseapp.com",
  projectId: "vue-firebase-1fafa",
  storageBucket: "vue-firebase-1fafa.firebasestorage.app",
  messagingSenderId: "869159475721",
  appId: "1:869159475721:web:4d245b0cc69385a1c8f6d8",
  measurementId: "G-GZLFLDENGG"
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)