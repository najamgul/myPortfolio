/* Ctrl/⌘+K command palette — fuzzy search over navigation, links and actions. */
(function () {
    "use strict";

    const overlay = document.getElementById("cmdk");
    const input = document.getElementById("cmdkInput");
    const list = document.getElementById("cmdkList");
    const trigger = document.getElementById("paletteBtn");
    if (!overlay || !input || !list) return;

    const ACTIONS = [
        { group: "navigate", label: "Go to About", hint: "#about", keywords: "about me bio", run: () => goto("#about") },
        { group: "navigate", label: "Go to Experience", hint: "#experience", keywords: "work job tohund", run: () => goto("#experience") },
        { group: "navigate", label: "Go to Projects", hint: "#projects", keywords: "portfolio work built threat intel", run: () => goto("#projects") },
        { group: "navigate", label: "Go to Skills", hint: "#skills", keywords: "stack tools tech", run: () => goto("#skills") },
        { group: "navigate", label: "Go to Education", hint: "#education", keywords: "degree certs college", run: () => goto("#education") },
        { group: "navigate", label: "Go to Contact", hint: "#contact", keywords: "email hire reach", run: () => goto("#contact") },
        { group: "navigate", label: "Back to top", hint: "#top", keywords: "home hero start", run: () => goto("#top") },

        { group: "links", label: "Open GitHub profile", hint: "↗", keywords: "github code repos", run: () => open("https://github.com/najamgul") },
        { group: "links", label: "Open LinkedIn", hint: "↗", keywords: "linkedin social", run: () => open("https://www.linkedin.com/in/najam-gul-") },
        { group: "links", label: "Open threat-intel live demo", hint: "↗", keywords: "demo project scraper osint", run: () => open("https://web-scraper-wimh.onrender.com/") },
        { group: "links", label: "View source of this site", hint: "↗", keywords: "repo source code portfolio", run: () => open("https://github.com/najamgul/myPortfolio") },

        { group: "actions", label: "Copy email address", hint: "⌘", keywords: "email copy clipboard najamgul02", run: copyEmail },
        { group: "actions", label: "Send me an email", hint: "@", keywords: "email mail contact hire", run: () => { window.location.href = "mailto:najamgul02@gmail.com"; } },
        { group: "actions", label: "Focus the terminal", hint: ">_", keywords: "terminal shell console play", run: focusTerminal }
    ];

    let visible = [];
    let selected = 0;
    let lastFocus = null;

    function goto(hash) {
        close();
        const target = document.querySelector(hash);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function open(url) {
        close();
        window.open(url, "_blank", "noopener");
    }

    function copyEmail() {
        close();
        const email = "najamgul02@gmail.com";
        const done = () => window.NG && window.NG.toast("najamgul02@gmail.com copied ✓");
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(email).then(done, done);
        } else {
            done();
        }
    }

    function focusTerminal() {
        close();
        const hero = document.getElementById("top");
        if (hero) hero.scrollIntoView({ behavior: "smooth" });
        setTimeout(() => {
            const termInput = document.getElementById("termInput");
            if (termInput) termInput.focus({ preventScroll: true });
        }, 450);
    }

    /* ---------- matching ---------- */

    function score(action, q) {
        if (!q) return 1;
        const label = action.label.toLowerCase();
        const hay = label + " " + action.keywords;
        if (label.startsWith(q)) return 4;
        if (label.split(/\s+/).some((w) => w.startsWith(q))) return 3;
        if (hay.includes(q)) return 2;
        // subsequence match: "gpr" → "Go to PRojects"
        let i = 0;
        for (const ch of hay) {
            if (ch === q[i]) i++;
            if (i === q.length) return 1;
        }
        return 0;
    }

    function render(query) {
        const q = query.trim().toLowerCase();
        visible = ACTIONS
            .map((a, idx) => ({ a, idx, s: score(a, q) }))
            .filter((x) => x.s > 0)
            .sort((x, y) => y.s - x.s || x.idx - y.idx)
            .map((x) => x.a);

        selected = 0;
        list.innerHTML = "";

        if (!visible.length) {
            const empty = document.createElement("li");
            empty.className = "cmdk-empty";
            empty.textContent = "no matches — try “projects” or “email”";
            list.appendChild(empty);
            return;
        }

        let lastGroup = null;
        visible.forEach((action, i) => {
            if (!q && action.group !== lastGroup) {
                lastGroup = action.group;
                const label = document.createElement("li");
                label.className = "cmdk-group-label";
                label.setAttribute("aria-hidden", "true");
                label.textContent = action.group;
                list.appendChild(label);
            }
            const li = document.createElement("li");
            li.className = "cmdk-item";
            li.id = "cmdk-item-" + i;
            li.setAttribute("role", "option");
            li.innerHTML =
                "<span>" + action.label + "</span>" +
                '<span class="cmdk-item-hint">' + action.hint + "</span>";
            li.addEventListener("mouseenter", () => select(i));
            li.addEventListener("click", () => action.run());
            list.appendChild(li);
        });

        select(0);
    }

    function select(i) {
        selected = i;
        list.querySelectorAll(".cmdk-item").forEach((el, idx) => {
            el.classList.toggle("selected", idx === selected);
            el.setAttribute("aria-selected", idx === selected ? "true" : "false");
        });
        const el = document.getElementById("cmdk-item-" + i);
        if (el) el.scrollIntoView({ block: "nearest" });
        input.setAttribute("aria-activedescendant", "cmdk-item-" + i);
    }

    /* ---------- open / close ---------- */

    function openPalette() {
        lastFocus = document.activeElement;
        overlay.hidden = false;
        input.value = "";
        render("");
        input.focus();
    }

    function close() {
        overlay.hidden = true;
        if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus({ preventScroll: true });
    }

    function toggle() {
        overlay.hidden ? openPalette() : close();
    }

    /* ---------- wiring ---------- */

    window.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            toggle();
        } else if (e.key === "Escape" && !overlay.hidden) {
            close();
        }
    });

    input.addEventListener("input", () => render(input.value));

    input.addEventListener("keydown", (e) => {
        if (e.key === "ArrowDown" || (e.key === "Tab" && !e.shiftKey)) {
            e.preventDefault();
            if (visible.length) select((selected + 1) % visible.length);
        } else if (e.key === "ArrowUp" || (e.key === "Tab" && e.shiftKey)) {
            e.preventDefault();
            if (visible.length) select((selected - 1 + visible.length) % visible.length);
        } else if (e.key === "Enter") {
            e.preventDefault();
            if (visible[selected]) visible[selected].run();
        }
    });

    overlay.addEventListener("mousedown", (e) => {
        if (e.target.hasAttribute("data-cmdk-close")) close();
    });

    if (trigger) trigger.addEventListener("click", openPalette);
})();
