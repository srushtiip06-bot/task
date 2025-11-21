// // src/firebase-config.js
// import { initializeApp } from "firebase/app";
// import { getAuth } from 'firebase/auth';
// // import { getAnalytics } from "firebase/analytics";
// const firebaseConfig = {
//     apiKey: "AIzaSyCHaqKLs9Ik3XYxppNexqdi7dePIWxA2is",
//     authDomain: "civil-inventory-mgmt.firebaseapp.com",
//     projectId: "civil-inventory-mgmt",
//     storageBucket: "civil-inventory-mgmt.firebasestorage.app",
//     messagingSenderId: "910286662478",
//     appId: "1:910286662478:web:891ce15b682880555fcc1f",
//     measurementId: "G-TL49W7FYM8"
// };

// // Initialize Firebase
// const app = initializeApp(firebaseConfig);
// // const app = initializeApp(firebaseConfig);
// const auth = getAuth(app);

// export { auth };
// // const analytics = getAnalytics(app);
// export default app;

const {
  initializeApp,
  getApps
} = require("firebase/app")

const {
  getAuth
} = require("firebase/auth")

const {
  getDatabase
} = require("firebase/database")

const firebaseConfig = {
  apiKey: "AIzaSyCHaqKLs9Ik3XYxppNexqdi7dePIWxA2is",
  authDomain: "civil-inventory-mgmt.firebaseapp.com",
  projectId: "civil-inventory-mgmt",
  storageBucket: "civil-inventory-mgmt.appspot.com",
  messagingSenderId: "910286662478",
  appId: "1:910286662478:web:891ce15b682880555fcc1f",
  measurementId: "G-TL49W7FYM8"
};

// Initialize Firebase app if it hasn't been initialized already
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

// Initialize Auth and Realtime Database instances
const auth = getAuth(app);
const db = getDatabase(app);

module.exports = {
  auth,
  firebaseConfig,
  app,
  db
}