/* Interactive terminal — the hero's centerpiece.
   Real command parsing, history (↑/↓), tab-completion and a few easter eggs.
   All content is first-party data; only user keystrokes are escaped. */
(function () {
    "use strict";

    const root = document.getElementById("terminal");
    const body = document.getElementById("termBody");
    const input = document.getElementById("termInput");
    if (!root || !body || !input) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const PROMPT =
        '<span class="t-user">najam@portfolio</span><span class="t-sym">:</span>' +
        '<span class="t-path">~</span><span class="t-sym">$</span> ';

    const history = [];
    let histIdx = -1;
    let busy = false; // true while the intro auto-types
    let activeLine = null;

    /* ---------- rendering helpers ---------- */

    const esc = (s) =>
        s.replace(/[&<>"']/g, (c) => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        }[c]));

    const link = (url, label) =>
        '<a class="t-link" href="' + url + '" target="_blank" rel="noopener">' + (label || url) + "</a>";

    function line(html, cls) {
        const el = document.createElement("div");
        el.className = "t-line" + (cls ? " " + cls : "");
        el.innerHTML = html;
        body.appendChild(el);
        return el;
    }

    function out(html) { return line(html, "t-out"); }
    function blank() { return line("&nbsp;"); }

    function scrollDown() {
        body.scrollTop = body.scrollHeight;
    }

    function newActiveLine() {
        activeLine = line(PROMPT + '<span class="t-cmd" data-typed></span><span class="t-caret"></span>');
        scrollDown();
    }

    function setTyped(text) {
        if (!activeLine) return;
        activeLine.querySelector("[data-typed]").innerHTML = esc(text);
        scrollDown();
    }

    function freezeActiveLine(text) {
        if (!activeLine) return;
        activeLine.innerHTML = PROMPT + '<span class="t-cmd">' + esc(text) + "</span>";
        activeLine = null;
    }

    const pad = (s, n) => s + " ".repeat(Math.max(0, n - s.length));

    /* ---------- content ---------- */

    const FILES = {
        "resume.txt": () => {
            out('<span class="t-head">NAJAM GUL — Full-Stack Developer</span>');
            out("Computer Engineering (Cybersecurity) · Pillai College of Engineering, class of 2026");
            out("8 months building production platforms at Tohund Guide Business Consultants.");
            out("React · TypeScript · Python · Flask · Node · MongoDB · Firebase · Supabase");
            blank();
            out('Full PDF on request → ' + link("mailto:najamgul02@gmail.com", "najamgul02@gmail.com"));
        },
        "skills.txt": () => commands.skills.run(),
        "contact.txt": () => commands.contact.run(),
        ".hire-me": () => {
            out('<span class="t-warn">hidden file found.</span> run: <span class="t-ok">sudo hire-me</span>');
        }
    };

    const commands = {
        help: {
            desc: "list available commands",
            run() {
                out('<span class="t-dim">— najam.sh · available commands —</span>');
                const rows = [
                    ["whoami", "who is this guy"],
                    ["projects", "things I've built"],
                    ["skills", "tools I think in"],
                    ["experience", "where I've shipped"],
                    ["education", "degrees & scores"],
                    ["certs", "certifications"],
                    ["contact", "how to reach me"],
                    ["neofetch", "system info, dev edition"],
                    ["clear", "wipe the screen"]
                ];
                rows.forEach(([c, d]) =>
                    out('  <span class="t-ok">' + pad(c, 12) + "</span>" + '<span class="t-dim">' + d + "</span>")
                );
                out('<span class="t-dim">tab completes · ↑/↓ recall history · try `ls -a` if you\'re curious</span>');
            }
        },

        whoami: {
            desc: "who is this guy",
            run() {
                out('<span class="t-head">Najam Gul</span> — Full-Stack Developer');
                out('React · TypeScript · Python · Flask · <span class="t-cyan">security-specialized</span>');
                out("8 months shipping production platforms @ Tohund Guide");
                out("India · open to remote & relocation");
            }
        },

        projects: {
            desc: "things I've built",
            run() {
                out('<span class="t-purp">[1]</span> <span class="t-head">threat-intel-platform</span>  Flask + React + MongoDB + RandomForest');
                out('    <span class="t-dim">5 OSINT APIs fused · ML threat scoring · deployed on Render</span>');
                out("    live → " + link("https://web-scraper-wimh.onrender.com/", "web-scraper-wimh.onrender.com"));
                out("    src  → " + link("https://github.com/najamgul/Web-Scraper", "github.com/najamgul/Web-Scraper"));
                out('<span class="t-purp">[2]</span> <span class="t-head">gulf-business-platforms</span>  React/TS/Vite + Google GenAI');
                out('    <span class="t-dim">client work · in production for UAE/Gulf markets</span>');
                out('<span class="t-purp">[3]</span> <span class="t-head">merit-list-system</span>  PHP + MySQL — cut manual processing ~80%');
                out("    src  → " + link("https://github.com/najamgul/MERIT_LIST_GENERATION_SYSTEM", "github.com/najamgul/MERIT_LIST…"));
                out('<span class="t-purp">[4]</span> <span class="t-head">ecommerce-qa-security</span>  JMeter + Burp Suite case study');
            }
        },

        skills: {
            desc: "tools I think in",
            run() {
                const rows = [
                    ["languages", "Python · TypeScript · JavaScript · Java · C/C++ · PHP · SQL"],
                    ["frontend", "React · React Router · Vite · HTML5 · CSS3 · Bootstrap"],
                    ["backend", "Node.js · Flask · REST APIs · Firebase · Supabase"],
                    ["data/ai", "MongoDB · MySQL · SQLite · Google GenAI · Random Forest"],
                    ["security", "Threat Intel · IOC Analysis · Burp Suite · Web Sec Testing"],
                    ["cloud/qa", "AWS EC2 · GCP · OCI · Render · Linux · JMeter · Selenium"]
                ];
                rows.forEach(([k, v]) =>
                    out('<span class="t-ok">' + pad(k, 10) + "</span>" + '<span class="t-out">' + v + "</span>")
                );
            }
        },

        experience: {
            desc: "where I've shipped",
            run() {
                out('<span class="t-head">Full-Stack Developer</span> @ <span class="t-cyan">Tohund Guide Business Consultants</span> <span class="t-dim">(8-month tenure)</span>');
                out('  <span class="t-dim">▸ production platforms for Indian & UAE/Gulf markets — React/TS + Vite</span>');
                out('  <span class="t-dim">▸ AI consultation workflows (Google GenAI) · REST APIs · Firebase/Supabase</span>');
                out('  <span class="t-dim">▸ owned features requirement → deploy, plus the production fixes after</span>');
                blank();
                out('<span class="t-head">Graphic Designer</span> @ <span class="t-cyan">CSI, Pillai College of Engineering</span> <span class="t-dim">(2024–2025)</span>');
                out('  <span class="t-dim">▸ visual identity for 20+ technical events · 500+ participants</span>');
            }
        },

        education: {
            desc: "degrees & scores",
            run() {
                out('<span class="t-head">B.Tech Computer Engineering — Cybersecurity</span>');
                out('  <span class="t-dim">Pillai College of Engineering, Navi Mumbai · 2023–2026 · CGPA 7.77</span>');
                out('<span class="t-head">Diploma, Computer Engineering</span>');
                out('  <span class="t-dim">Kashmir Govt. Polytechnic, Srinagar · 2020–2023 · 80.91%</span>');
            }
        },

        certs: {
            desc: "certifications",
            run() {
                [
                    ["OCI Foundations Associate", "Oracle · 2025"],
                    ["Cybersecurity Certificate", "Google Cloud · 2025"],
                    ["Java: Mastering the Fundamentals", "Scaler · 2025"],
                    ["Basics of Java (90%)", "Udemy · 2023"],
                    ["Responsive Web Design (90%)", "freeCodeCamp · 2021"]
                ].forEach(([name, meta]) =>
                    out('<span class="t-ok">✓</span> ' + name + ' <span class="t-dim">— ' + meta + "</span>")
                );
            }
        },

        contact: {
            desc: "how to reach me",
            run() {
                out('<span class="t-ok">' + pad("email", 10) + "</span>" + link("mailto:najamgul02@gmail.com", "najamgul02@gmail.com"));
                out('<span class="t-ok">' + pad("phone", 10) + "</span>" + '<span class="t-out">+91 70066 94099</span>');
                out('<span class="t-ok">' + pad("github", 10) + "</span>" + link("https://github.com/najamgul", "github.com/najamgul"));
                out('<span class="t-ok">' + pad("linkedin", 10) + "</span>" + link("https://www.linkedin.com/in/najam-gul-", "in/najam-gul-"));
            }
        },

        neofetch: {
            desc: "system info, dev edition",
            run() {
                const art = [
                    " ███╗   ██╗ ██████╗ ",
                    " ████╗  ██║██╔════╝ ",
                    " ██╔██╗ ██║██║  ███╗",
                    " ██║╚██╗██║██║   ██║",
                    " ██║ ╚████║╚██████╔╝",
                    " ╚═╝  ╚═══╝ ╚═════╝ "
                ];
                const info = [
                    '<span class="t-ok">najam</span>@<span class="t-ok">portfolio</span>',
                    '<span class="t-dim">─────────────────</span>',
                    '<span class="t-cyan">Role</span>: Full-Stack Developer',
                    '<span class="t-cyan">Stack</span>: React · Flask · Node',
                    '<span class="t-cyan">Security</span>: Burp · Threat Intel',
                    '<span class="t-cyan">Editor</span>: VS Code',
                    '<span class="t-cyan">Shell</span>: najam.sh 2.0',
                    '<span class="t-cyan">Uptime</span>: coding since 2020'
                ];
                for (let i = 0; i < Math.max(art.length, info.length); i++) {
                    out('<span class="t-ok">' + (art[i] || pad("", 20)) + "</span>  " + (info[i] || ""));
                }
            }
        },

        ls: {
            desc: "list files",
            run(args) {
                const all = args.trim() === "-a";
                let files = '<span class="t-cyan">projects/</span>  resume.txt  skills.txt  contact.txt';
                if (all) files = '<span class="t-cyan">.</span>  <span class="t-cyan">..</span>  <span class="t-warn">.hire-me</span>  ' + files;
                out(files);
            }
        },

        cat: {
            desc: "print a file",
            run(args) {
                const name = args.trim();
                if (!name) return out('<span class="t-err">usage:</span> cat &lt;file&gt; — try `cat resume.txt`');
                if (name === "projects" || name === "projects/") return out('<span class="t-err">cat: projects/: is a directory</span> — try `projects`');
                const file = FILES[name];
                if (file) return file();
                out('<span class="t-err">cat: ' + esc(name) + ': no such file</span>');
            }
        },

        sudo: {
            desc: "with great power…",
            run(args) {
                if (args.trim() === "hire-me") {
                    out('<span class="t-dim">[sudo] password for visitor: ********</span>');
                    out('<span class="t-ok">access granted.</span>');
                    out("opening secure channel → " + link("mailto:najamgul02@gmail.com", "najamgul02@gmail.com"));
                    setTimeout(() => { window.location.href = "mailto:najamgul02@gmail.com?subject=Let's%20work%20together"; }, 900);
                } else {
                    out('<span class="t-err">visitor is not in the sudoers file. This incident will be reported.</span>');
                }
            }
        },

        clear: {
            desc: "wipe the screen",
            run() {
                body.innerHTML = "";
            }
        },

        echo: { desc: "echo", run(args) { out(esc(args) || "&nbsp;"); } },
        pwd: { desc: "print working dir", run() { out("/home/najam/portfolio"); } },
        date: { desc: "current date", run() { out(new Date().toString()); } },
        history: {
            desc: "command history",
            run() {
                history.forEach((h, i) => out('<span class="t-dim">' + pad(String(i + 1), 5) + "</span>" + esc(h)));
            }
        },

        banner: {
            desc: "print the welcome banner",
            run() { printBanner(); }
        },

        vim: { desc: "?", run() { out('<span class="t-warn">you are now trapped in vim.</span> type <span class="t-ok">:q</span> to escape.'); } },
        ":q": { desc: "?", run() { out('<span class="t-ok">escaped vim.</span> that was close.'); } },
        exit: { desc: "?", run() { out('<span class="t-dim">logout… just kidding. There\'s no escape — try `projects` instead.</span>'); } }
    };

    // aliases
    commands.work = { desc: "", run: commands.experience.run, hidden: true };
    commands.edu = { desc: "", run: commands.education.run, hidden: true };
    commands.socials = { desc: "", run: commands.contact.run, hidden: true };
    commands.man = { desc: "", run: commands.help.run, hidden: true };
    commands.nano = commands.emacs = { desc: "", run() { out('<span class="t-dim">real ones use vim. (try it)</span>'); }, hidden: true };

    /* ---------- execution ---------- */

    function execute(raw) {
        const text = raw.trim();
        freezeActiveLine(raw);

        if (text) {
            history.push(text);
            histIdx = history.length;

            if (/^rm(\s|$)/.test(text)) {
                out('<span class="t-err">rm: permission denied</span> — nice try though.');
            } else {
                const space = text.indexOf(" ");
                const name = space === -1 ? text : text.slice(0, space);
                const args = space === -1 ? "" : text.slice(space + 1);
                const cmd = commands[name];
                if (cmd) {
                    cmd.run(args);
                } else {
                    out('<span class="t-err">command not found:</span> ' + esc(name) + ' <span class="t-dim">— type `help`</span>');
                }
            }
        }

        newActiveLine();
        input.value = "";
    }

    /* ---------- completion ---------- */

    function complete() {
        const value = input.value;
        const catMatch = value.match(/^cat\s+(\S*)$/);
        const pool = catMatch
            ? Object.keys(FILES).concat("projects/")
            : Object.keys(commands).filter((c) => !commands[c].hidden);
        const frag = catMatch ? catMatch[1] : value.trim();
        if (!frag) return;

        const hits = pool.filter((c) => c.startsWith(frag));
        if (hits.length === 1) {
            input.value = catMatch ? "cat " + hits[0] : hits[0];
            setTyped(input.value);
        } else if (hits.length > 1) {
            freezeActiveLine(value);
            out('<span class="t-dim">' + hits.join("   ") + "</span>");
            newActiveLine();
            setTyped(value);
        }
    }

    /* ---------- input wiring ---------- */

    input.addEventListener("keydown", (e) => {
        if (busy) { e.preventDefault(); return; }

        if (e.key === "Enter") {
            e.preventDefault();
            execute(input.value);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            if (histIdx > 0) {
                histIdx--;
                input.value = history[histIdx] || "";
                setTyped(input.value);
            }
        } else if (e.key === "ArrowDown") {
            e.preventDefault();
            if (histIdx < history.length) {
                histIdx++;
                input.value = history[histIdx] || "";
                setTyped(input.value);
            }
        } else if (e.key === "Tab") {
            e.preventDefault();
            complete();
        }
    });

    input.addEventListener("input", () => setTyped(input.value));

    root.addEventListener("mousedown", (e) => {
        // let link clicks and text selection behave normally
        if (e.target.closest("a")) return;
        requestAnimationFrame(() => {
            if (!window.getSelection().toString()) input.focus({ preventScroll: true });
        });
    });

    body.addEventListener("focus", () => input.focus({ preventScroll: true }));

    /* ---------- intro ---------- */

    function printBanner() {
        out('<span class="t-ok">najam.sh</span> <span class="t-dim">v2.0.0 — portfolio shell</span>');
        out('<span class="t-dim">full-stack developer · security-minded · open to work</span>');
        out('type <span class="t-ok">help</span> to explore, or just scroll like a normal person.');
        blank();
    }

    function autotype(text, done) {
        let i = 0;
        (function tick() {
            if (i <= text.length) {
                setTyped(text.slice(0, i));
                i++;
                setTimeout(tick, 38 + Math.random() * 42);
            } else {
                done();
            }
        })();
    }

    function intro() {
        printBanner();
        newActiveLine();

        if (reducedMotion) {
            freezeActiveLine("whoami");
            commands.whoami.run();
            newActiveLine();
            return;
        }

        busy = true;
        setTimeout(() => {
            autotype("whoami", () => {
                freezeActiveLine("whoami");
                commands.whoami.run();
                newActiveLine();
                busy = false;
            });
        }, 700);
    }

    intro();
})();
