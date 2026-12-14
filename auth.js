
/* ==========================================
   TELEDENT DENTAL AI
   FIREBASE AUTHENTICATION
========================================== */

import { auth } from "./firebase.js";

import { api } from "./api.js";

import { TELEDENT_CONFIG } from "./config.js";

import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendEmailVerification,
    sendPasswordResetEmail,
    updateProfile,
    signOut,
    onAuthStateChanged,
    reload,
    setPersistence,
    browserLocalPersistence,
    browserSessionPersistence
} from "https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js";

const config = TELEDENT_CONFIG;

const PENDING_REGISTRATION_KEY =
    "teledent_pending_registration";

let registrationInProgress = false;

// ------------------------------------------
// MESSAGE DISPLAY
// ------------------------------------------

function showMessage(elementId, message, type = "error") {

    const element = document.getElementById(elementId);

    if (!element) {
        console.log(message);
        return;
    }

    element.textContent = message;

    element.className = `form-message ${type}`;

}

// ------------------------------------------
// BUTTON LOADING
// ------------------------------------------

function setLoading(button, loading, originalText) {

    if (!button) return;

    button.disabled = loading;

    button.textContent = loading
        ? "Please wait..."
        : originalText;

}

// ------------------------------------------
// SAFE REDIRECT
// ------------------------------------------

function getSafeDestination() {

    const params = new URLSearchParams(location.search);

    const next = params.get("next");

    const allowedPages = [
        "dashboard.html",
        "assessments.html",
        "dental-analysis.html",
        "xray-analysis.html",
        "dentist-portal.html",
        "knowledge-base.html",
        "patient-details.html",
        "settings.html"
    ];

    if (next && allowedPages.includes(next)) {
        return next;
    }

    return "dashboard.html";

}

// ------------------------------------------
// PENDING REGISTRATION
// ------------------------------------------

function savePendingRegistration(data) {

    localStorage.setItem(
        PENDING_REGISTRATION_KEY,
        JSON.stringify(data)
    );

}

function getPendingRegistration() {

    try {

        const stored = localStorage.getItem(
            PENDING_REGISTRATION_KEY
        );

        return stored ? JSON.parse(stored) : null;

    } catch (error) {

        console.error(
            "Unable to read pending registration:",
            error
        );

        return null;

    }

}

function clearPendingRegistration() {

    localStorage.removeItem(
        PENDING_REGISTRATION_KEY
    );

}

// ------------------------------------------
// COMPLETE CLOUDFLARE REGISTRATION
// ------------------------------------------

async function completePendingRegistration(user) {

    if (!user || !user.emailVerified) {
        return false;
    }

    const pending = getPendingRegistration();

    if (!pending) {
        return false;
    }

    if (
        pending.email?.toLowerCase() !==
        user.email?.toLowerCase()
    ) {

        return false;

    }

    if (registrationInProgress) {
        return false;
    }

    registrationInProgress = true;

    try {

        // Force refresh to obtain a current Firebase ID token.
        await user.getIdToken(true);

        const result = await api.post(
            config.ENDPOINTS.register,
            {
                full_name: pending.full_name,
                role: pending.role
            }
        );

        if (result.success === false) {
            throw new Error(
                result.message || "Registration could not be completed."
            );
        }

        clearPendingRegistration();

        console.log(
            "TELEDENT account registration completed."
        );

        return true;

    } finally {

        registrationInProgress = false;

    }

}

// ------------------------------------------
// LOGIN
// ------------------------------------------

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const button = loginForm.querySelector(
            'button[type="submit"]'
        );

        const originalText = button?.textContent || "Log In";

        const email = document.getElementById("email")
            ?.value.trim();

        const password = document.getElementById("password")
            ?.value;

        const remember = document.getElementById("remember")
            ?.checked ?? true;

        if (!email || !password) {

            showMessage(
                "loginMessage",
                "Please enter your email and password."
            );

            return;

        }

        setLoading(button, true, originalText);

        try {

            await setPersistence(
                auth,
                remember
                    ? browserLocalPersistence
                    : browserSessionPersistence
            );

            const credential =
                await signInWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

            const user = credential.user;

            await reload(user);

            if (!user.emailVerified) {

                showMessage(
                    "loginMessage",
                    "Your email is not verified. Please open the verification email sent by TELEDENT before continuing."
                );

                return;

            }

            const completed =
                await completePendingRegistration(user);

            if (completed) {

                showMessage(
                    "loginMessage",
                    "Email verified and registration completed. Opening your workspace...",
                    "success"
                );

            } else {

                showMessage(
                    "loginMessage",
                    "Login successful. Opening your workspace...",
                    "success"
                );

            }

            window.location.href = getSafeDestination();

        } catch (error) {

            showMessage(
                "loginMessage",
                error.message
            );

        } finally {

            setLoading(button, false, originalText);

        }

    });

}

// ------------------------------------------
// REGISTRATION
// ------------------------------------------

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const button = registerForm.querySelector(
            'button[type="submit"]'
        );

        const originalText =
            button?.textContent || "Create Account";

        const fullName = document.getElementById("fullName")
            ?.value.trim();

        const email = document.getElementById("registerEmail")
            ?.value.trim();

        const role = document.getElementById("role")
            ?.value;

        const password = document.getElementById("registerPassword")
            ?.value;

        const confirmPassword =
            document.getElementById("confirmPassword")
                ?.value;

        const terms = document.getElementById("terms")
            ?.checked;

        if (!fullName || !email || !password) {

            showMessage(
                "registerMessage",
                "Please complete all required fields."
            );

            return;

        }

        if (password.length < 12) {

            showMessage(
                "registerMessage",
                "Your password must contain at least 12 characters."
            );

            return;

        }

        if (password !== confirmPassword) {

            showMessage(
                "registerMessage",
                "Your passwords do not match."
            );

            return;

        }

        if (!terms) {

            showMessage(
                "registerMessage",
                "Please accept the terms and privacy policy."
            );

            return;

        }

        if (!["patient", "dentist"].includes(role)) {

            showMessage(
                "registerMessage",
                "Please select a valid account type."
            );

            return;

        }

        setLoading(button, true, originalText);

        try {

            const credential =
                await createUserWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

            const user = credential.user;

            await updateProfile(user, {
                displayName: fullName
            });

            // Store profile information only.
            // Never store the password.
            savePendingRegistration({
                full_name: fullName,
                email: user.email.toLowerCase(),
                role: role
            });

            await sendEmailVerification(user);

            showMessage(
                "registerMessage",
                "Your Firebase account has been created. Please verify your email using the link we sent you. After verification, return to this website and log in to complete your TELEDENT registration.",
                "success"
            );

            registerForm.reset();

        } catch (error) {

            showMessage(
                "registerMessage",
                error.message
            );

        } finally {

            setLoading(button, false, originalText);

        }

    });

}

// ------------------------------------------
// PASSWORD RESET
// ------------------------------------------

const forgotPassword =
    document.getElementById("forgotPassword");

if (forgotPassword) {

    forgotPassword.addEventListener("click", async function (event) {

        event.preventDefault();

        const email = document.getElementById("email")
            ?.value.trim();

        if (!email) {

            showMessage(
                "loginMessage",
                "Enter your email address first to reset your password."
            );

            return;

        }

        try {

            await sendPasswordResetEmail(auth, email);

            showMessage(
                "loginMessage",
                "If an account exists for this address, Firebase will send password reset instructions.",
                "success"
            );

        } catch (error) {

            showMessage(
                "loginMessage",
                error.message
            );

        }

    });

}

// ------------------------------------------
// LOGOUT
// ------------------------------------------

document.addEventListener("click", async function (event) {

    const logoutLink = event.target.closest("#logoutLink");

    if (!logoutLink) return;

    event.preventDefault();

    try {

        await signOut(auth);

        window.location.href = "login.html";

    } catch (error) {

        console.error(
            "Logout failed:",
            error
        );

        showMessage(
            "loginMessage",
            "Unable to sign out. Please try again."
        );

    }

});

// ------------------------------------------
// PROTECTED PAGE CHECK
// ------------------------------------------

const protectedPage =
    document.body.classList.contains("app-page");

// ------------------------------------------
// AUTHENTICATION STATE
// ------------------------------------------

onAuthStateChanged(auth, async function (user) {

    if (!user) {

        if (protectedPage) {

            const currentPage =
                location.pathname.split("/").pop();

            window.location.replace(
                "login.html?next=" +
                encodeURIComponent(
                    currentPage || "dashboard.html"
                )
            );

        }

        return;

    }

    try {

        await reload(user);

        const currentUser = auth.currentUser || user;

        // If the user has a pending registration,
        // complete it after email verification.
        if (currentUser.emailVerified) {

            await completePendingRegistration(currentUser);

        }

        if (!protectedPage) {
            return;
        }

        if (!currentUser.emailVerified) {

            window.location.replace("login.html");

            return;

        }

        // Load authenticated account from Cloudflare.
        const result = await api.get(
            config.ENDPOINTS.currentUser
        );

        const account =
            result.user ||
            result.data ||
            result;

        const name =
            account.full_name ||
            account.name ||
            currentUser.displayName ||
            currentUser.email ||
            "Account";

        const nameElement =
            document.getElementById("currentUserName");

        if (nameElement) {
            nameElement.textContent = name;
        }

        window.TELEDENT_CURRENT_USER = account;

    } catch (error) {

        console.error(
            "Authentication or account loading failed:",
            error
        );

        if (protectedPage) {

            showMessage(
                "loginMessage",
                error.message
            );

        }

    }

});
