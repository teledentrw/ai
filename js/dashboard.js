
/* ==========================================
   TELEDENT DENTAL AI
   DASHBOARD
   FIREBASE + CLOUDFLARE INTEGRATION
========================================== */

import { api } from "./api.js";
import { TELEDENT_CONFIG } from "./config.js";

document.addEventListener("DOMContentLoaded", function () {

    "use strict";

    const config = TELEDENT_CONFIG;

    // --------------------------------------
    // MOBILE SIDEBAR
    // --------------------------------------

    const toggle = document.getElementById("sidebarToggle");
    const sidebar = document.getElementById("sidebar");

    if (toggle && sidebar) {

        toggle.addEventListener("click", function () {

            sidebar.classList.toggle("open");

        });

    }

    // --------------------------------------
    // DASHBOARD CONNECTION STATUS
    // --------------------------------------

    async function loadDashboard() {

        const status =
            document.getElementById("platformStatus");

        if (status) {
            status.textContent =
                "Connecting to Cloudflare...";
        }

        try {

            const health = await api.get(
                config.ENDPOINTS.health
            );

            if (status) {

                status.textContent =
                    health.success === true
                        ? "Cloudflare API connection successful."
                        : "API responded. Check its health status.";

            }

        } catch (error) {

            console.error(
                "Dashboard API connection error:",
                error
            );

            if (status) {

                status.textContent =
                    "Connection unavailable: " +
                    error.message;

            }

        }

    }

    // --------------------------------------
    // INITIALIZE DASHBOARD
    // --------------------------------------

    loadDashboard();

});

