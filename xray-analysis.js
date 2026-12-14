
/* ==========================================
   TELEDENT DENTAL AI
   DENTAL X-RAY UPLOAD
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    const api = window.TELEDENT_API;
    const config = window.TELEDENT_CONFIG;

    if (!api || !config) return;

    const form = document.getElementById("xrayForm");
    const fileInput = document.getElementById("xrayFile");
    const preview = document.getElementById("xrayPreview");
    const resultBox = document.getElementById("xrayResult");

    if (!form || !fileInput) return;

    let previewURL = null;

    function showResult(message, type = "info") {

        resultBox.textContent = message;
        resultBox.className = "form-message " + type;

    }

    fileInput.addEventListener("change", function () {

        const file = fileInput.files[0];

        if (previewURL) {
            URL.revokeObjectURL(previewURL);
            previewURL = null;
        }

        if (!file) return;

        if (!config.SUPPORTED_IMAGE_TYPES.includes(file.type)) {
            fileInput.value = "";
            showResult("Select a JPEG, PNG or WEBP X-ray image.", "error");
            return;
        }

        if (file.size > config.MAX_UPLOAD_SIZE) {
            fileInput.value = "";
            showResult("The selected file exceeds 10 MB.", "error");
            return;
        }

        previewURL = URL.createObjectURL(file);

        preview.replaceChildren();

        const image = document.createElement("img");
        image.src = previewURL;
        image.alt = "Selected dental X-ray";

        preview.appendChild(image);

    });

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        const button = form.querySelector('button[type="submit"]');

        const patientId =
            document.getElementById("xrayPatientId").value.trim();

        const visitId =
            document.getElementById("xrayVisitId").value.trim();

        const file = fileInput.files[0];

        if (!patientId || !file) {
            showResult("Enter a patient ID and select an X-ray.", "error");
            return;
        }

        button.disabled = true;
        button.textContent = "Uploading...";

        try {

            const formData = new FormData();

            formData.append("file", file);
            formData.append("patient_id", patientId);
            formData.append("file_category", "dental_xray");

            if (visitId) {
                formData.append("dental_visit_id", visitId);
            }

            const uploaded = await api.upload(
                config.ENDPOINTS.filesUpload,
                formData
            );

            const fileRecord = uploaded.file || {};

            showResult(
                "X-ray uploaded successfully. Clinical file ID: " +
                (fileRecord.id || "Returned by server") +
                ". Diagnostic interpretation has not been performed.",
                "success"
            );

        } catch (error) {

            showResult(error.message, "error");

        } finally {

            button.disabled = false;
            button.textContent = "Process and Upload X-ray →";

        }

    });

    window.addEventListener("beforeunload", function () {
        if (previewURL) URL.revokeObjectURL(previewURL);
    });

});
