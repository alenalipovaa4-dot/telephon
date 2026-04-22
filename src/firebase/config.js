import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// ЗАМЕНИ НА СВОЙ КОНФИГ ИЗ КОНСОЛИ FIREBASE!
const firebaseConfig = {
   apiKey: "AIzaSyBeEwp_jLb6KFlcHaMNBdgGwO0gRd48XX4",
  authDomain: "phone-service-app-90b67.firebaseapp.com",
  projectId: "phone-service-app-90b67",
  storageBucket: "phone-service-app-90b67.firebasestorage.app",
  messagingSenderId: "649023999581",
  appId: "1:649023999581:web:07bc50bf7f23703c7e47b4"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);


