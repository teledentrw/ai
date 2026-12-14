
/* ==========================================
   TELEDENT DENTAL AI
   ASSESSMENT HISTORY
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

    const tableBody =
        document.getElementById("assessmentTableBody");

    if (!tableBody) return;

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    async function loadAssessments() {

        tableBody.innerHTML =
            '<tr><td colspan="6">Loading assessments...</td></tr>';

        try {

            // This collection endpoint must be implemented
            // with appropriate user and dentist permissions.
            const result = await api.get(
                config.ENDPOINTS.assessments
            );

            const assessments =
                Array.isArray(result)
                    ? result
                    : result.assessments || result.data || [];

            if (!assessments.length) {
                tableBody.innerHTML =
                    '<tr><td colspan="6">No assessments found.</td></tr>';
                return;
            }

            tableBody.innerHTML = assessments.map(item => {

                const id = escapeHTML(item.id);
                const patientId = escapeHTML(item.patient_id);
                const type = escapeHTML(item.assessment_type);
                const status = escapeHTML(item.review_status);
                const date = escapeHTML(item.created_at || "—");

                return `
                    <tr>
                        <td>${id}</td>
                        <td>${patientId}</td>
                        <td>${type}</td>
                        <td><span class="status-badge">${status}</span></td>
                        <td>${date}</td>
                        <td>
                            <button class="btn btn-outline"
                                type="button"
                                data-assessment-id="${id}">
                                View
                            </button>
                        </td>
                    </tr>
                `;

            }).join("");

        } catch (error) {

            tableBody.innerHTML =
                `<tr><td colspan="6">${escapeHTML(error.message)}</td></tr>`;

        }

    }

    const search = document.getElementById("assessmentSearch");

    if (search) {
        search.addEventListener("input", function () {

            const query = search.value.toLowerCase();

            tableBody.querySelectorAll("tr").forEach(row => {
                row.style.display =
                    row.textContent.toLowerCase().includes(query)
                        ? ""
                        : "none";
            });

        });
    }

    const filter = document.getElementById("assessmentFilter");

    if (filter) {
        filter.addEventListener("change", function () {

            const selected = filter.value;

            tableBody.querySelectorAll("tr").forEach(row => {

                const text = row.textContent.toLowerCase();

                row.style.display =
                    selected === "all" || text.includes(selected)
                        ? ""
                        : "none";

            });

        });
    }

    loadAssessments();

});
