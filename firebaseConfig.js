// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyB7GamUZWQJIv1N5Po90nRFg_eqKzoOJto",
  authDomain: "cfyde-63833.firebaseapp.com",
  databaseURL: "https://cfyde-63833-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "cfyde-63833",
  storageBucket: "cfyde-63833.firebasestorage.app",
  messagingSenderId: "887073459140",
  appId: "1:887073459140:web:ef5c326fa8c4167e5bb291",
  measurementId: "G-BJPDXF1KST"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);