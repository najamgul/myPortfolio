(function () {
    const navToggle = document.getElementById("navToggle");
    const siteNav = document.getElementById("siteNav");
    const yearSlot = document.getElementById("year");

    if (yearSlot) {
        yearSlot.textContent = new Date().getFullYear().toString();
    }

    if (navToggle && siteNav) {
        navToggle.addEventListener("click", () => {
            const expanded = navToggle.getAttribute("aria-expanded") === "true";
            navToggle.setAttribute("aria-expanded", String(!expanded));
            siteNav.classList.toggle("open");
        });

        siteNav.querySelectorAll("a").forEach((link) => {
            link.addEventListener("click", () => {
                navToggle.setAttribute("aria-expanded", "false");
                siteNav.classList.remove("open");
            });
        });
    }

    const navLinks = siteNav ? Array.from(siteNav.querySelectorAll("a")) : [];
    const sections = navLinks
        .map((link) => document.querySelector(link.getAttribute("href")))
        .filter((section) => section instanceof HTMLElement);

    if (sections.length && "IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const id = "#" + entry.target.id;
                        navLinks.forEach((anchor) => {
                            anchor.classList.toggle("active", anchor.getAttribute("href") === id);
                        });
                    }
                });
            },
            {
                rootMargin: "-45% 0px -45% 0px",
                threshold: 0
            }
        );
        sections.forEach((section) => observer.observe(section));
    }
})();
