// Import the functions you need from the Firebase SDKs
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAokPCyq1RrYeIhT--bGBx0Orzf-1uCqnU",
  authDomain: "driver-chat-7574f.firebaseapp.com",
  projectId: "driver-chat-7574f",
  storageBucket: "driver-chat-7574f.appspot.com",
  messagingSenderId: "440489162926",
  appId: "1:440489162926:web:d9cc81d395aa8a0e8bd53f",
  measurementId: "G-8YWXZT37WX"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);



// Initialize Firestore
export const db = getFirestore(app);