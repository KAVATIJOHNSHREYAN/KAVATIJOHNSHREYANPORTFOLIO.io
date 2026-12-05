/**
 * Realistic Interactive Fireworks (Separate Module)
 * Phase 1: 15 staggered multicolor realistic bursts
 * Phase 2: Simple, clean bursts wherever you touch or click (without blocking page interaction)
 */
(function () {
    "use strict";

    const PALETTE = ["#FF5A1F", "#FF9D5C", "#3B82F6", "#10B981", "#A855F7", "#FACC15", "#EC4899", "#22D3EE"];
    let canvas = null;
    let ctx = null;
    let particles = [];
    let active = false;
    let rafId = null;

    function spawnBurst(x, y, count = 46, multicolor = true) {
        const baseColor = PALETTE[Math.floor(Math.random() * PALETTE.length)];
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25;
            const speed = 1.8 + Math.random() * 5.2;
            particles.push({
                x,
                y,
                px: x,
                py: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                alpha: 1,
                decay: 0.013 + Math.random() * 0.012,
                color: multicolor ? PALETTE[Math.floor(Math.random() * PALETTE.length)] : baseColor,
                size: 1.6 + Math.random() * 2
            });
        }
    }

    function loop() {
        if (!active || !ctx) return;
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.globalCompositeOperation = "lighter";
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.px = p.x;
            p.py = p.y;
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.055; // realistic gravity
            p.vx *= 0.985; // air drag
            p.alpha -= p.decay;

            if (p.alpha <= 0) {
                particles.splice(i, 1);
                continue;
            }

            ctx.globalAlpha = p.alpha;
            ctx.strokeStyle = p.color;
            ctx.lineWidth = p.size;
            ctx.beginPath();
            ctx.moveTo(p.px, p.py);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
        rafId = requestAnimationFrame(loop);
    }

    function onPointer(e) {
        if (!active) return;
        const x = e.touches ? e.touches[0].clientX : e.clientX;
        const y = e.touches ? e.touches[0].clientY : e.clientY;
        // Simple, normal single-color burst where touched/clicked
        spawnBurst(x, y, 28, false);
    }

    function stopFireworks() {
        active = false;
        if (rafId) cancelAnimationFrame(rafId);
        document.removeEventListener("pointerdown", onPointer);
        if (canvas) {
            canvas.remove();
            canvas = null;
            ctx = null;
        }
        particles = [];
    }

    function startFireworks() {
        if (active) {
            stopFireworks();
            return;
        }
        active = true;
        canvas = document.createElement("canvas");
        canvas.id = "aether-fireworks-canvas";
        canvas.style.cssText = "position:fixed;inset:0;z-index:10200;pointer-events:none;";
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        document.body.appendChild(canvas);
        ctx = canvas.getContext("2d");

        window.addEventListener("resize", () => {
            if (canvas) {
                canvas.width = window.innerWidth;
                canvas.height = window.innerHeight;
            }
        });

        // Phase 1: 15 staggered multicolor blasts
        for (let i = 0; i < 15; i++) {
            setTimeout(() => {
                if (!active || !canvas) return;
                spawnBurst(
                    canvas.width * (0.15 + Math.random() * 0.7),
                    canvas.height * (0.15 + Math.random() * 0.5),
                    52,
                    true
                );
            }, i * 240);
        }

        // Phase 2: Simple normal bursts wherever you touch/click
        document.addEventListener("pointerdown", onPointer, { passive: true });
        loop();
    }

    window.triggerAetherFireworks = startFireworks;

    // Konami Code trigger
    const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
    let pos = 0;
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && active) {
            stopFireworks();
            return;
        }
        const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        if (key === konami[pos]) {
            pos++;
            if (pos === konami.length) {
                pos = 0;
                startFireworks();
            }
        } else {
            pos = 0;
        }
    });
})();
