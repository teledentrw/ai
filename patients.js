
/* ==========================================
   TELEDENT DENTAL AI
   PATIENT MANAGEMENT
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    const api = window.TELEDENT_API;
    const config = window.TELEDENT_CONFIG;

    if (!api || !config) return;

    const sidebar = document.getElementById("sidebar");
    const sidebarToggle = document.getElementById("sidebarToggle");

    if (sidebarToggle && sidebar) {
        sidebarToggle.addEventListener("click", () => {
            sidebar.classList.toggle("open");
        });
    }

    const dialog = document.getElementById("patientDialog");
    const addButton = document.getElementById("addPatientButton");
    const closeButton = document.getElementById("closePatientDialog");
    const form = document.getElementById("patientForm");

    if (addButton && dialog) {
        addButton.addEventListener("click", () => dialog.showModal());
    }

    if (closeButton && dialog) {
        closeButton.addEventListener("click", () => dialog.close());
    }

    function showMessage(message, type = "error") {
        const element = document.getElementById("patientFormMessage");
        if (!element) return;

        element.textContent = message;
        element.className = "form-message " + type;
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    async function loadPatients() {

        const tableBody =
            document.getElementById("patientTableBody");

        if (!tableBody) return;

        tableBody.innerHTML =
            '<tr><td colspan="5">Loading patient records...</td></tr>';

        try {

            // The patient collection endpoint must be enabled
            // in the Worker before this page can list all patients.
            const result = await api.get(
                config.ENDPOINTS.patients
            );

            const patients =
                Array.isArray(result)
                    ? result
                    : result.patients || result.data || [];

            if (!patients.length) {
                tableBody.innerHTML =
                    '<tr><td colspan="5">No patient records found.</td></tr>';
                return;
            }

            tableBody.innerHTML = patients.map(patient => {

                const id = escapeHTML(patient.id);
                const number = escapeHTML(patient.patient_number || "—");
                const name = escapeHTML(
                    patient.full_name || patient.name || "Patient"
                );
                const email = escapeHTML(patient.email || "—");
                const phone = escapeHTML(patient.phone || "—");

                return `
                    <tr>
                        <td>${number}</td>
                        <td>${name}</td>
                        <td>${email}</td>
                        <td>${phone}</td>
                        <td>
                            <a class="btn btn-outline"
                               href="patient-details.html?id=${encodeURIComponent(id)}">
                               View
                            </a>
                        </td>
                    </tr>
                `;

            }).join("");

        } catch (error) {

            tableBody.innerHTML =
                `<tr><td colspan="5">${escapeHTML(error.message)}</td></tr>`;

        }

    }

    if (form) {

        form.addEventListener("submit", async function (event) {

            event.preventDefault();

            const button =
                form.querySelector('button[type="submit"]');

            const originalText = button.textContent;
            button.disabled = true;
            button.textContent = "Saving...";

            const payload = {
                full_name:
                    document.getElementById("patientName").value.trim(),

                date_of_birth:
                    document.getElementById("patientDob").value || null,

                sex:
                    document.getElementById("patientSex").value || null,

                phone:
                    document.getElementById("patientPhone").value.trim() || null,

                email:
                    document.getElementById("patientEmail").value.trim() || null
            };

            try {

                const result = await api.post(
                    config.ENDPOINTS.patients,
                    payload
                );

                showMessage(
                    result.message || "Patient record created.",
                    "success"
                );

                form.reset();

                await loadPatients();

                setTimeout(() => {
                    if (dialog) dialog.close();
                }, 900);

            } catch (error) {

                showMessage(error.message);

            } finally {

                button.disabled = false;
                button.textContent = originalText;

            }

        });

    }

    const search = document.getElementById("patientSearch");

    if (search) {

        search.addEventListener("input", function () {

            const query = search.value.toLowerCase();

            document.querySelectorAll(
                "#patientTableBody tr"
            ).forEach(row => {

                row.style.display =
                    row.textContent.toLowerCase().includes(query)
                        ? ""
                        : "none";

            });

        });

    }

    // Patient detail page
    async function loadPatientDetails() {

        const params = new URLSearchParams(location.search);
        const patientId = params.get("id");

        if (!patientId) return;

        try {

            const result = await api.get(
                config.ENDPOINTS.patientDetails +
                "/" + encodeURIComponent(patientId)
            );

            const patient = result.patient || result.data || result;

            const nameElement =
                document.getElementById("detailPatientName");

            if (nameElement) {
                nameElement.textContent =
                    patient.full_name || patient.name || "Patient";
            }

            const numberElement =
                document.getElementById("detailPatientNumber");

            if (numberElement) {
                numberElement.textContent =
                    "Patient number: " +
                    (patient.patient_number || "Not available");
            }

            const personal =
                document.getElementById("personalInformation");

            if (personal) {
                personal.textContent = [
                    "Email: " + (patient.email || "Not available"),
                    "Phone: " + (patient.phone || "Not available"),
                    "Date of birth: " + (patient.date_of_birth || "Not available"),
                    "Sex: " + (patient.sex || "Not available")
                ].join(" | ");
            }

        } catch (error) {

            const personal =
                document.getElementById("personalInformation");

            if (personal) {
                personal.textContent = error.message;
            }

        }

    }

    if (document.getElementById("patientTableBody")) {
        loadPatients();
    }

    if (document.getElementById("detailPatientName")) {
        loadPatientDetails();
    }

});
