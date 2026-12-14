
/* ==========================================
   TELEDENT DENTAL AI
   DENTIST PORTAL
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    const api = window.TELEDENT_API;
    const config = window.TELEDENT_CONFIG;

    if (!api || !config) return;

    const toggle = document.getElementById("sidebarToggle");
    const sidebar = document.getElementById("sidebar");

    if (toggle && sidebar) {
        toggle.addEventListener("click", () => {
            sidebar.classList.toggle("open");
        });
    }

    const reviewList =
        document.getElementById("dentistReviewList");

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    async function loadDentistProfile() {

        const profile =
            document.getElementById("dentistProfile");

        if (!profile) return;

        try {

            const user = window.TELEDENT_CURRENT_USER;

            if (!user) {
                profile.textContent =
                    "Professional profile information is not available.";
                return;
            }

            profile.textContent =
                "Account: " +
                (user.full_name || user.email || "Dentist") +
                ". Professional verification must be confirmed by the platform.";

        } catch (error) {

            profile.textContent = error.message;

        }

    }

    async function loadPendingReviews() {

        if (!reviewList) return;

        reviewList.textContent = "Loading review records...";

        try {

            // This list endpoint must enforce dentist permissions
            // and only return records the dentist is authorized to see.
            const result = await api.get(
                config.ENDPOINTS.assessments
            );

            const assessments =
                Array.isArray(result)
                    ? result
                    : result.assessments || result.data || [];

            const pending = assessments.filter(
                item => item.review_status === "pending"
            );

            if (!pending.length) {
                reviewList.textContent =
                    "There are currently no pending assessments.";
                return;
            }

            reviewList.innerHTML = pending.map(item => {

                const id = escapeHTML(item.id);
                const patient = escapeHTML(item.patient_id);
                const type = escapeHTML(item.assessment_type);

                return `
                    <article class="feature-card">
                        <h3>${type}</h3>
                        <p>Patient ID: ${patient}</p>
                        <p>Assessment ID: ${id}</p>
                        <span class="status-badge pending">Pending review</span>
                    </article>
                `;

            }).join("");

        } catch (error) {

            reviewList.textContent = error.message;

        }

    }

    loadDentistProfile();
    loadPendingReviews();

});
