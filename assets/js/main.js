/* Site behaviour: header state, mobile nav, scroll-spy, reveal-on-scroll,
   typed role rotation, toasts. Shared helpers live on window.NG. */
(function () {
    "use strict";

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- shared: toast ---------- */
    const toastEl = document.getElementById("toast");
    let toastTimer = null;

    window.NG = {
        toast(message, ms) {
            if (!toastEl) return;
            toastEl.textContent = message;
            toastEl.classList.add("show");
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => toastEl.classList.remove("show"), ms || 2600);
        }
    };

    /* ---------- footer year ---------- */
    const year = document.getElementById("year");
    if (year) year.textContent = String(new Date().getFullYear());

    /* ---------- header scrolled state ---------- */
    const header = document.getElementById("siteHeader");
    const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* ---------- mobile nav ---------- */
    const navToggle = document.getElementById("navToggle");
    const siteNav = document.getElementById("siteNav");

    function closeNav() {
        if (!navToggle || !siteNav) return;
        navToggle.setAttribute("aria-expanded", "false");
        siteNav.classList.remove("open");
    }

    if (navToggle && siteNav) {
        navToggle.addEventListener("click", () => {
            const expanded = navToggle.getAttribute("aria-expanded") === "true";
            navToggle.setAttribute("aria-expanded", String(!expanded));
            siteNav.classList.toggle("open", !expanded);
        });

        siteNav.addEventListener("click", (e) => {
            if (e.target.closest("a")) closeNav();
        });

        document.addEventListener("click", (e) => {
            if (siteNav.classList.contains("open") &&
                !e.target.closest("#siteNav") &&
                !e.target.closest("#navToggle")) {
                closeNav();
            }
        });

        window.addEventListener("keydown", (e) => {
            if (e.key === "Escape") closeNav();
        });
    }

    /* ---------- scroll-spy ---------- */
    const spyLinks = Array.from(document.querySelectorAll("[data-spy]"));
    const spySections = spyLinks
        .map((a) => document.querySelector(a.getAttribute("href")))
        .filter(Boolean);

    if (spySections.length && "IntersectionObserver" in window) {
        const spy = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const id = "#" + entry.target.id;
                    spyLinks.forEach((a) =>
                        a.classList.toggle("active", a.getAttribute("href") === id)
                    );
                });
            },
            { rootMargin: "-35% 0px -55% 0px" }
        );
        spySections.forEach((s) => spy.observe(s));
    }

    /* ---------- reveal on scroll ---------- */
    const revealEls = document.querySelectorAll(".reveal");
    if (revealEls.length && "IntersectionObserver" in window && !reducedMotion) {
        const revealer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("visible");
                        revealer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: "0px 0px -5% 0px" }
        );
        revealEls.forEach((el) => revealer.observe(el));
    } else {
        revealEls.forEach((el) => el.classList.add("visible"));
    }

    /* ---------- typed role rotation ---------- */
    const typedEl = document.getElementById("typedRole");
    const ROLES = [
        "Full-Stack Developer",
        "React · TypeScript · Python",
        "Security-Minded Engineer",
        "Builder of AI-enabled apps"
    ];

    if (typedEl && !reducedMotion) {
        let roleIdx = 0;
        let charIdx = ROLES[0].length;
        let deleting = false;

        (function tick() {
            const current = ROLES[roleIdx];

            if (!deleting && charIdx === current.length) {
                deleting = true;
                setTimeout(tick, 2400);
                return;
            }

            if (deleting && charIdx === 0) {
                deleting = false;
                roleIdx = (roleIdx + 1) % ROLES.length;
            }

            charIdx += deleting ? -1 : 1;
            typedEl.textContent = ROLES[roleIdx].slice(0, charIdx);
            setTimeout(tick, deleting ? 34 : 68);
        })();
    }

    /* ---------- post-submit thank-you toast ---------- */
    const params = new URLSearchParams(window.location.search);
    if (params.get("sent") === "1") {
        setTimeout(() => window.NG.toast("message sent — I'll get back to you soon ✓", 4200), 400);
        const clean = window.location.pathname + window.location.hash;
        window.history.replaceState(null, "", clean);
    }
})();
