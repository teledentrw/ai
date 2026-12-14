
/* ==========================================
   TELEDENT DENTAL AI
   DENTAL PHOTOGRAPH UPLOAD
========================================== */

document.addEventListener("DOMContentLoaded", function () {

    const api = window.TELEDENT_API;
    const config = window.TELEDENT_CONFIG;

    if (!api || !config) return;

    const form = document.getElementById("dentalImageForm");
    const fileInput = document.getElementById("dentalImage");
    const preview = document.getElementById("dentalImagePreview");
    const resultBox = document.getElementById("dentalAnalysisResult");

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

        if (!file) {
            preview.innerHTML =
                "<span>＋</span><p>Select a dental photograph to preview it.</p>";
            return;
        }

        if (!config.SUPPORTED_IMAGE_TYPES.includes(file.type)) {
            fileInput.value = "";
            showResult("Please select a JPEG, PNG or WEBP image.", "error");
            return;
        }

        if (file.size > config.MAX_UPLOAD_SIZE) {
            fileInput.value = "";
            showResult("The image exceeds the 10 MB upload limit.", "error");
            return;
        }

        previewURL = URL.createObjectURL(file);

        preview.replaceChildren();

        const image = document.createElement("img");
        image.src = previewURL;
        image.alt = "Selected dental photograph";

        preview.appendChild(image);

    });

    form.addEventListener("submit", async function (event) {

        event.preventDefault();

        const button = form.querySelector('button[type="submit"]');

        const patientId =
            document.getElementById("imagePatientId").value.trim();

        const visitId =
            document.getElementById("imageVisitId").value.trim();

        const file = fileInput.files[0];

        if (!patientId || !file) {
            showResult("Enter a patient ID and select an image.", "error");
            return;
        }

        if (!config.SUPPORTED_IMAGE_TYPES.includes(file.type)) {
            showResult("Unsupported image format.", "error");
            return;
        }

        if (file.size > config.MAX_UPLOAD_SIZE) {
            showResult("The image exceeds the 10 MB limit.", "error");
            return;
        }

        button.disabled = true;
        button.textContent = "Uploading...";

        try {

            const formData = new FormData();

            formData.append("file", file);
            formData.append("patient_id", patientId);
            formData.append("file_category", "dental_photo");

            if (visitId) {
                formData.append("dental_visit_id", visitId);
            }

            const uploaded = await api.upload(
                config.ENDPOINTS.filesUpload,
                formData
            );

            const fileRecord = uploaded.file || {};

            showResult(
                "Image uploaded successfully. Clinical file ID: " +
                (fileRecord.id || "Returned by server") +
                ". Image processing and clinical interpretation are separate steps.",
                "success"
            );

        } catch (error) {

            showResult(error.message, "error");

        } finally {

            button.disabled = false;
            button.textContent = "Process and Upload Image →";

        }

    });

    window.addEventListener("beforeunload", function () {
        if (previewURL) URL.revokeObjectURL(previewURL);
    });

});
