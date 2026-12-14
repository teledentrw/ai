
/* ==========================================
   TELEDENT DENTAL AI
   APPLICATION CONFIGURATION
========================================== */

const TELEDENT_CONFIG = Object.freeze({

    APP_NAME: "TELEDENT DENTAL AI",
    APP_VERSION: "1.0.0",

    API_BASE_URL:
        "https://teledent-dental-ai-api.sangoblaise51.workers.dev",

    API_PREFIX: "/api/v1",

    REQUEST_TIMEOUT: 30000,

    MAX_UPLOAD_SIZE: 10 * 1024 * 1024,

    SUPPORTED_IMAGE_TYPES: [
        "image/jpeg",
        "image/png",
        "image/webp"
    ],

    ENDPOINTS: {

        health: "/health",

        register: "/api/v1/auth/register",

        currentUser: "/api/v1/auth/me",

        patients: "/api/v1/patients",

        patientDetails: "/api/v1/patients",

        dentalProfile: "/api/v1/patients",

        visits: "/api/v1/visits",

        patientVisits: "/api/v1/patients",

        filesUpload: "/api/v1/files/upload",

        files: "/api/v1/files",

        assessments: "/api/v1/assessments",

        patientAssessments: "/api/v1/patients",

        assessmentReview: "/api/v1/assessments",

        knowledge: "/api/v1/knowledge",

        dentists: "/api/v1/dentists"

    }

});

// Keep compatibility with existing page scripts.
if (typeof window !== "undefined") {
    window.TELEDENT_CONFIG = TELEDENT_CONFIG;
}

export { TELEDENT_CONFIG };
