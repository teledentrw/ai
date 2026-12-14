
/* ==========================================
   TELEDENT DENTAL AI
   FIREBASE INITIALIZATION
========================================== */

import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js";

import {
    getAuth
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

// Firebase web application configuration
const firebaseConfig = {

    apiKey: "AIzaSyA87OBicNNHvSEcHdraXiTI6Sfq1R5mxLc",

    authDomain: "teledent-dental-ai.firebaseapp.com",

    projectId: "teledent-dental-ai",

    storageBucket: "teledent-dental-ai.firebasestorage.app",

    messagingSenderId: "392690128242",

    appId: "1:392690128242:web:c590f8873b2da0960c39eb"

};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
const auth = getAuth(app);

// Export Firebase instances
export { app, auth };
