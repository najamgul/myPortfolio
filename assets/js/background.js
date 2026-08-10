/* Ambient particle network — hand-rolled, zero dependencies.
   Density scales with viewport, pauses when the tab is hidden,
   renders a single static frame under prefers-reduced-motion. */
(function () {
    "use strict";

    const canvas = document.getElementById("bg-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const LINK_DIST = 150;
    const MOUSE_DIST = 200;
    const BASE_ALPHA = 0.55;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let particles = [];
    let rafId = null;
    const mouse = { x: null, y: null };

    function particleCount() {
        // one particle per ~16k px², capped so low-end devices stay smooth
        return Math.min(110, Math.floor((width * height) / 16000));
    }

    function makeParticle() {
        const speed = 0.12 + Math.random() * 0.18;
        const angle = Math.random() * Math.PI * 2;
        return {
            x: Math.random() * width,
            y: Math.random() * height,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            r: 0.8 + Math.random() * 1.4,
            // mostly mint, occasionally sky blue
            hue: Math.random() < 0.78 ? "78, 225, 160" : "88, 196, 255"
        };
    }

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const target = particleCount();
        while (particles.length < target) particles.push(makeParticle());
        particles.length = target;
    }

    function step(p) {
        p.x += p.vx;
        p.y += p.vy;

        // gentle attraction toward the pointer
        if (mouse.x !== null) {
            const dx = mouse.x - p.x;
            const dy = mouse.y - p.y;
            const dist = Math.hypot(dx, dy);
            if (dist < MOUSE_DIST && dist > 0.001) {
                const pull = (1 - dist / MOUSE_DIST) * 0.012;
                p.vx += (dx / dist) * pull;
                p.vy += (dy / dist) * pull;
            }
        }

        // clamp speed so pulled particles settle back down
        const speed = Math.hypot(p.vx, p.vy);
        if (speed > 0.6) {
            p.vx = (p.vx / speed) * 0.6;
            p.vy = (p.vy / speed) * 0.6;
        }

        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;
        if (p.y < -20) p.y = height + 20;
        if (p.y > height + 20) p.y = -20;
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
            const a = particles[i];
            for (let j = i + 1; j < particles.length; j++) {
                const b = particles[j];
                const dx = a.x - b.x;
                const dy = a.y - b.y;
                if (Math.abs(dx) > LINK_DIST || Math.abs(dy) > LINK_DIST) continue;
                const dist = Math.hypot(dx, dy);
                if (dist < LINK_DIST) {
                    const alpha = (1 - dist / LINK_DIST) * 0.10;
                    ctx.strokeStyle = "rgba(120, 190, 220, " + alpha.toFixed(3) + ")";
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                }
            }
        }

        for (const p of particles) {
            ctx.fillStyle = "rgba(" + p.hue + ", " + (BASE_ALPHA * 0.5).toFixed(3) + ")";
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    function loop() {
        for (const p of particles) step(p);
        draw();
        rafId = requestAnimationFrame(loop);
    }

    function start() {
        if (rafId === null && !reducedMotion) rafId = requestAnimationFrame(loop);
    }

    function stop() {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    window.addEventListener("resize", () => {
        resize();
        if (reducedMotion) draw();
    });

    window.addEventListener("pointermove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener("pointerleave", () => {
        mouse.x = null;
        mouse.y = null;
    });

    document.addEventListener("visibilitychange", () => {
        document.hidden ? stop() : start();
    });

    resize();
    if (reducedMotion) {
        draw(); // static constellation, no animation
    } else {
        start();
    }
})();
