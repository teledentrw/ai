
/* ==========================================
   TELEDENT DENTAL AI
   KNOWLEDGE BASE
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

    const results =
        document.getElementById("knowledgeResults");

    const search =
        document.getElementById("knowledgeSearch");

    const category =
        document.getElementById("knowledgeCategory");

    if (!results) return;

    let resources = [];

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    function renderResources() {

        const query =
            (search?.value || "").toLowerCase();

        const selectedCategory =
            category?.value || "all";

        const filtered = resources.filter(item => {

            const text = [
                item.title,
                item.category,
                item.content
            ].join(" ").toLowerCase();

            const matchesText = text.includes(query);

            const matchesCategory =
                selectedCategory === "all" ||
                item.category === selectedCategory;

            return matchesText && matchesCategory;

        });

        if (!filtered.length) {
            results.textContent =
                "No matching knowledge resources found.";
            return;
        }

        results.innerHTML = filtered.map(item => {

            return `
                <article class="feature-card">
                    <div class="feature-icon">▣</div>
                    <h3>${escapeHTML(item.title)}</h3>
                    <p>${escapeHTML(item.content || "Open resource to read more.")}</p>
                    <p>Category: ${escapeHTML(item.category || "Other")}</p>
                    <p>Verification: ${escapeHTML(item.verification_status || "Unverified")}</p>
                </article>
            `;

        }).join("");

    }

    async function loadKnowledge() {

        results.textContent = "Loading knowledge resources...";

        try {

            const response = await api.get(
                config.ENDPOINTS.knowledge
            );

            resources = Array.isArray(response)
                ? response
                : response.resources || response.knowledge || response.data || [];

            renderResources();

        } catch (error) {

            results.textContent =
                "Knowledge resources could not be loaded: " +
                error.message;

        }

    }

    if (search) {
        search.addEventListener("input", renderResources);
    }

    if (category) {
        category.addEventListener("change", renderResources);
    }

    loadKnowledge();

});
