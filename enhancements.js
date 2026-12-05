/**
 * Portfolio Enhancements:
 * 1. Command Palette (Ctrl+K / Cmd+K)
 * 2. Interactive Recruiter Mode Toggle (30-Second Summary View)
 * 3. Scroll Progress Halo around Ask Aether AI trigger
 */
(function () {
    "use strict";

    function injectStyles() {
        const style = document.createElement("style");
        style.id = "portfolio-enhancements-css";
        style.textContent = `
            /* Navbar Pills */
            .btn-nav-pill {
                display: inline-flex;
                align-items: center;
                gap: 6px;
                padding: 6px 12px;
                border-radius: 8px;
                font-size: 0.78rem;
                font-weight: 600;
                cursor: pointer;
                border: 1px solid rgba(255, 255, 255, 0.14);
                background: rgba(255, 255, 255, 0.05);
                color: var(--text-primary, #f8fafc);
                transition: all 0.2s ease;
                white-space: nowrap;
            }
            .btn-nav-pill:hover {
                border-color: #ff5a1f;
                background: rgba(255, 90, 31, 0.12);
                color: #ff7a45;
            }
            .btn-nav-pill.active {
                background: linear-gradient(135deg, #ff5a1f, #ff7a45);
                color: #fff;
                border-color: transparent;
                box-shadow: 0 0 14px rgba(255, 90, 31, 0.4);
            }
            .kbd-hint {
                font-family: monospace;
                font-size: 0.7rem;
                padding: 1px 5px;
                border-radius: 4px;
                background: rgba(255, 255, 255, 0.1);
                border: 1px solid rgba(255, 255, 255, 0.15);
            }

            /* Command Palette */
            #cmd-palette-overlay {
                position: fixed;
                inset: 0;
                background: rgba(5, 10, 15, 0.72);
                backdrop-filter: blur(8px);
                z-index: 10050;
                display: flex;
                align-items: flex-start;
                justify-content: center;
                padding-top: 12vh;
                opacity: 0;
                pointer-events: none;
                transition: opacity 0.18s ease;
            }
            #cmd-palette-overlay.open {
                opacity: 1;
                pointer-events: auto;
            }
            .cmd-palette-box {
                width: min(620px, 92vw);
                background: rgba(13, 23, 31, 0.96);
                border: 1px solid rgba(255, 90, 31, 0.35);
                border-radius: 16px;
                box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6);
                overflow: hidden;
                color: #f8fafc;
            }
            .cmd-input-wrap {
                display: flex;
                align-items: center;
                gap: 12px;
                padding: 14px 18px;
                border-bottom: 1px solid rgba(255, 255, 255, 0.08);
            }
            .cmd-input-wrap i { color: #ff5a1f; font-size: 1rem; }
            #cmd-palette-input {
                flex: 1;
                background: transparent;
                border: none;
                outline: none;
                color: #f8fafc;
                font-size: 0.98rem;
            }
            .cmd-results {
                max-height: 360px;
                overflow-y: auto;
                padding: 8px;
            }
            .cmd-item {
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 10px 12px;
                border-radius: 10px;
                cursor: pointer;
                font-size: 0.9rem;
                transition: background 0.15s ease;
            }
            .cmd-item:hover, .cmd-item.selected {
                background: rgba(255, 90, 31, 0.16);
            }
            .cmd-item-left {
                display: flex;
                align-items: center;
                gap: 10px;
            }
            .cmd-item-left i { color: #ff7a45; width: 18px; text-align: center; }
            .cmd-item-cat {
                font-size: 0.72rem;
                opacity: 0.6;
                text-transform: uppercase;
                letter-spacing: 0.05em;
            }

            /* Recruiter Mode */
            body.recruiter-mode #services,
            body.recruiter-mode #github-activity,
            body.recruiter-mode #interests {
                display: none !important;
            }
            #recruiter-banner {
                position: fixed;
                top: 76px;
                left: 50%;
                transform: translateX(-50%);
                z-index: 9900;
                background: rgba(13, 23, 31, 0.92);
                backdrop-filter: blur(10px);
                border: 1px solid rgba(255, 90, 31, 0.45);
                color: #f8fafc;
                padding: 8px 16px;
                border-radius: 999px;
                display: none;
                align-items: center;
                gap: 12px;
                font-size: 0.82rem;
                box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
            }
            body.recruiter-mode #recruiter-banner {
                display: flex;
            }
            #recruiter-banner a, #recruiter-banner button {
                font-size: 0.78rem;
                font-weight: 600;
                color: #ff7a45;
                background: none;
                border: none;
                cursor: pointer;
                text-decoration: none;
            }

            /* Scroll Progress Halo on Ask Aether AI */
            #ai-chat-trigger {
                --scroll-progress: 0deg;
                background-image: conic-gradient(#ff5a1f var(--scroll-progress), rgba(255, 255, 255, 0.12) 0deg) !important;
                padding: 2px !important;
            }

            /* Live Now Building Status Pill */
            .now-building-pill {
                display: inline-flex;
                align-items: center;
                gap: 8px;
                padding: 6px 14px;
                border-radius: 999px;
                background: rgba(16, 185, 129, 0.08);
                border: 1px solid rgba(16, 185, 129, 0.3);
                color: #a7f3d0;
                font-size: 0.78rem;
                font-weight: 600;
                margin-bottom: 14px;
                backdrop-filter: blur(8px);
            }
            .now-building-dot {
                width: 8px;
                height: 8px;
                border-radius: 50%;
                background: #10b981;
                box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7);
                animation: nowPulse 2s infinite;
            }
            @keyframes nowPulse {
                0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
                70% { box-shadow: 0 0 0 8px rgba(16, 185, 129, 0); }
                100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
            }

            /* Custom Developer Context Menu */
            #dev-context-menu {
                position: fixed;
                z-index: 10100;
                min-width: 210px;
                background: rgba(13, 23, 31, 0.96);
                backdrop-filter: blur(12px);
                border: 1px solid rgba(255, 90, 31, 0.35);
                border-radius: 12px;
                padding: 6px;
                box-shadow: 0 18px 40px rgba(0, 0, 0, 0.55);
                display: none;
                color: #f8fafc;
            }
            #dev-context-menu.open { display: block; }
            .ctx-item {
                display: flex;
                align-items: center;
                gap: 10px;
                width: 100%;
                padding: 9px 12px;
                border: none;
                background: transparent;
                color: #f8fafc;
                font-size: 0.85rem;
                border-radius: 8px;
                cursor: pointer;
                text-align: left;
                transition: background 0.15s ease;
            }
            .ctx-item:hover {
                background: rgba(255, 90, 31, 0.18);
                color: #ff9d5c;
            }
            .ctx-item i { width: 16px; color: #ff5a1f; text-align: center; }

            @media (max-width: 900px) {
                .btn-nav-pill .kbd-hint { display: none; }
            }
        `;
        document.head.appendChild(style);
    }

    function initNavbarControls() {
        const navActions = document.querySelector(".nav-actions");
        if (!navActions) return;

        // Command Palette Button
        const cmdBtn = document.createElement("button");
        cmdBtn.className = "btn-nav-pill";
        cmdBtn.id = "cmd-palette-btn";
        cmdBtn.setAttribute("aria-label", "Open Command Palette");
        cmdBtn.innerHTML = `<i class="fa-solid fa-magnifying-glass"></i> <span class="kbd-hint">Ctrl K</span>`;
        navActions.insertBefore(cmdBtn, navActions.firstChild);

        // Recruiter Mode Toggle
        const recBtn = document.createElement("button");
        recBtn.className = "btn-nav-pill";
        recBtn.id = "recruiter-mode-btn";
        recBtn.setAttribute("aria-label", "Toggle 30-Second Recruiter View");
        recBtn.innerHTML = `<i class="fa-solid fa-briefcase"></i> Recruiter`;
        navActions.insertBefore(recBtn, navActions.firstChild);

        // Recruiter Banner
        const banner = document.createElement("div");
        banner.id = "recruiter-banner";
        banner.innerHTML = `
            <span><i class="fa-solid fa-bolt" style="color:#ff5a1f;"></i> <strong>Recruiter Mode:</strong> Condensed 30-second view</span>
            <a href="resume.html" target="_blank">View Resume</a>
            <button id="exit-recruiter-btn">Exit</button>
        `;
        document.body.appendChild(banner);

        const toggleRecruiter = () => {
            const active = document.body.classList.toggle("recruiter-mode");
            recBtn.classList.toggle("active", active);
        };

        recBtn.addEventListener("click", toggleRecruiter);
        document.getElementById("exit-recruiter-btn").addEventListener("click", toggleRecruiter);
    }

    function initCommandPalette() {
        const overlay = document.createElement("div");
        overlay.id = "cmd-palette-overlay";
        overlay.innerHTML = `
            <div class="cmd-palette-box" role="dialog" aria-label="Command Palette">
                <div class="cmd-input-wrap">
                    <i class="fa-solid fa-terminal"></i>
                    <input id="cmd-palette-input" type="text" placeholder="Type a command or search (projects, resume, AWS, GitHub)..." autocomplete="off" />
                    <span class="kbd-hint">ESC</span>
                </div>
                <div class="cmd-results" id="cmd-results"></div>
            </div>
        `;
        document.body.appendChild(overlay);

        const input = document.getElementById("cmd-palette-input");
        const resultsEl = document.getElementById("cmd-results");

        const COMMANDS = [
            { label: "Jump to Featured Projects", cat: "Section", icon: "fa-rocket", action: () => scrollToSection("#projects") },
            { label: "Jump to Certifications (AWS, Azure, SIH, Siemens)", cat: "Section", icon: "fa-certificate", action: () => scrollToSection("#certifications") },
            { label: "Jump to Hackathons", cat: "Section", icon: "fa-trophy", action: () => scrollToSection("#hackathons") },
            { label: "Jump to Experience & Skills", cat: "Section", icon: "fa-code", action: () => scrollToSection("#experience") },
            { label: "Jump to Contact", cat: "Section", icon: "fa-envelope", action: () => scrollToSection("#contact") },
            { label: "Open AetherMind Architecture & Specs", cat: "Specs", icon: "fa-diagram-project", action: () => openArch("aethermind") },
            { label: "Open AetherCV AI Architecture & Specs", cat: "Specs", icon: "fa-diagram-project", action: () => openArch("aethercv") },
            { label: "Open AetherMind Genesis Architecture & Specs", cat: "Specs", icon: "fa-diagram-project", action: () => openArch("genesis") },
            { label: "Open Interactive Resume", cat: "Resume", icon: "fa-file-lines", action: () => window.open("resume.html", "_blank") },
            { label: "Download Resume PDF", cat: "Resume", icon: "fa-download", action: () => window.open("assets/resume.pdf", "_blank") },
            { label: "Toggle Recruiter Mode (30s View)", cat: "View", icon: "fa-briefcase", action: () => document.getElementById("recruiter-mode-btn")?.click() },
            { label: "Toggle Dark / Light Theme", cat: "View", icon: "fa-circle-half-stroke", action: () => document.getElementById("theme-toggle")?.click() },
            { label: "Ask Aether AI Assistant", cat: "AI", icon: "fa-brain", action: () => document.getElementById("ai-chat-trigger")?.click() },
            { label: "Open GitHub Profile", cat: "Link", icon: "fa-brands fa-github", action: () => window.open("https://github.com/KAVATIJOHNSHREYAN", "_blank") },
            { label: "Trigger Colorful Fireworks (Easter Egg)", cat: "Fun", icon: "fa-solid fa-wand-sparkles", action: () => window.triggerAetherFireworks?.() }
        ];

        let selectedIdx = 0;
        let filtered = [...COMMANDS];

        function scrollToSection(sel) {
            document.querySelector(sel)?.scrollIntoView({ behavior: "smooth" });
        }

        function openArch(key) {
            document.querySelector(`.btn-arch-modal[data-project="${key}"]`)?.click();
        }

        function render() {
            resultsEl.innerHTML = filtered.map((c, i) => `
                <div class="cmd-item ${i === selectedIdx ? "selected" : ""}" data-idx="${i}">
                    <div class="cmd-item-left">
                        <i class="fa-solid ${c.icon}"></i>
                        <span>${c.label}</span>
                    </div>
                    <span class="cmd-item-cat">${c.cat}</span>
                </div>
            `).join("") || `<div style="padding:16px;opacity:0.6;text-align:center;">No matching commands</div>`;
        }

        function open() {
            overlay.classList.add("open");
            input.value = "";
            filtered = [...COMMANDS];
            selectedIdx = 0;
            render();
            setTimeout(() => input.focus(), 50);
        }

        function close() {
            overlay.classList.remove("open");
        }

        input.addEventListener("input", () => {
            const q = input.value.toLowerCase().trim();
            filtered = COMMANDS.filter(c => c.label.toLowerCase().includes(q) || c.cat.toLowerCase().includes(q));
            selectedIdx = 0;
            render();
        });

        input.addEventListener("keydown", (e) => {
            if (e.key === "ArrowDown") {
                e.preventDefault();
                selectedIdx = (selectedIdx + 1) % Math.max(filtered.length, 1);
                render();
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                selectedIdx = (selectedIdx - 1 + Math.max(filtered.length, 1)) % Math.max(filtered.length, 1);
                render();
            } else if (e.key === "Enter" && filtered[selectedIdx]) {
                e.preventDefault();
                close();
                filtered[selectedIdx].action();
            } else if (e.key === "Escape") {
                close();
            }
        });

        resultsEl.addEventListener("click", (e) => {
            const item = e.target.closest(".cmd-item");
            if (item) {
                const idx = Number(item.getAttribute("data-idx"));
                close();
                filtered[idx]?.action();
            }
        });

        overlay.addEventListener("click", (e) => {
            if (e.target === overlay) close();
        });

        document.getElementById("cmd-palette-btn")?.addEventListener("click", open);

        document.addEventListener("keydown", (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                overlay.classList.contains("open") ? close() : open();
            }
        });
    }

    function initScrollHalo() {
        let ticking = false;
        const update = () => {
            const trigger = document.getElementById("ai-chat-trigger");
            if (trigger) {
                const docH = document.documentElement.scrollHeight - window.innerHeight;
                const pct = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
                trigger.style.setProperty("--scroll-progress", `${Math.round(pct * 360)}deg`);
            }
            ticking = false;
        };
        window.addEventListener("scroll", () => {
            if (!ticking) {
                requestAnimationFrame(update);
                ticking = true;
            }
        }, { passive: true });
        update();
    }

    function initNowBuildingPill() {
        const heroContent = document.querySelector("#home .hero-content, .hero-section .hero-content");
        if (!heroContent) return;
        const pill = document.createElement("div");
        pill.className = "now-building-pill";
        pill.innerHTML = `<span class="now-building-dot"></span><span>Currently building: <strong>AetherMind Ecosystem</strong> • Open to AI/Full-Stack Internships</span>`;
        heroContent.insertBefore(pill, heroContent.firstChild);
    }

    function initContextMenu() {
        const menu = document.createElement("div");
        menu.id = "dev-context-menu";
        menu.innerHTML = `
            <button class="ctx-item" data-act="copy-email"><i class="fa-solid fa-copy"></i> Copy Email</button>
            <button class="ctx-item" data-act="cmd"><i class="fa-solid fa-terminal"></i> Open Command Palette</button>
            <button class="ctx-item" data-act="resume"><i class="fa-solid fa-file-lines"></i> View Resume</button>
            <button class="ctx-item" data-act="ai"><i class="fa-solid fa-brain"></i> Ask Aether AI</button>
            <button class="ctx-item" data-act="theme"><i class="fa-solid fa-circle-half-stroke"></i> Toggle Theme</button>
        `;
        document.body.appendChild(menu);

        const closeMenu = () => menu.classList.remove("open");

        document.addEventListener("contextmenu", (e) => {
            e.preventDefault();
            const x = Math.min(e.clientX, window.innerWidth - 225);
            const y = Math.min(e.clientY, window.innerHeight - 210);
            menu.style.left = `${x}px`;
            menu.style.top = `${y}px`;
            menu.classList.add("open");
        });

        document.addEventListener("click", closeMenu);
        document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });

        menu.addEventListener("click", (e) => {
            const btn = e.target.closest(".ctx-item");
            if (!btn) return;
            const act = btn.getAttribute("data-act");
            closeMenu();
            if (act === "copy-email") {
                const mailEl = document.querySelector('a[href^="mailto:"]');
                const email = mailEl ? mailEl.getAttribute("href").replace("mailto:", "") : "kavatijohnshreyan@gmail.com";
                navigator.clipboard?.writeText(email);
            } else if (act === "cmd") {
                document.getElementById("cmd-palette-btn")?.click();
            } else if (act === "resume") {
                window.open("resume.html", "_blank");
            } else if (act === "ai") {
                document.getElementById("ai-chat-trigger")?.click();
            } else if (act === "theme") {
                document.getElementById("theme-toggle")?.click();
            }
        });
    }

    async function initGitHubLiveWidgets() {
        const statsEl = document.getElementById("github-stats-card");
        const langsEl = document.getElementById("github-langs-card");
        if (!statsEl || !langsEl) return;

        const CACHE_KEY = "kjs_gh_stats_v1";
        let data = null;
        try {
            const cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
            if (cached && Date.now() - cached.ts < 3600000) data = cached.data;
        } catch (_) {}

        if (!data) {
            try {
                const [uRes, rRes] = await Promise.all([
                    fetch("https://api.github.com/users/KAVATIJOHNSHREYAN"),
                    fetch("https://api.github.com/users/KAVATIJOHNSHREYAN/repos?per_page=100")
                ]);
                if (uRes.ok && rRes.ok) {
                    const user = await uRes.json();
                    const repos = await rRes.json();
                    const stars = repos.reduce((s, r) => s + (r.stargazers_count || 0), 0);
                    const forks = repos.reduce((s, r) => s + (r.forks_count || 0), 0);
                    const langCounts = {};
                    repos.forEach(r => { if (r.language) langCounts[r.language] = (langCounts[r.language] || 0) + 1; });
                    const totalLangs = Object.values(langCounts).reduce((a, b) => a + b, 0) || 1;
                    const topLangs = Object.entries(langCounts)
                        .sort((a, b) => b[1] - a[1])
                        .slice(0, 5)
                        .map(([name, count]) => ({ name, pct: Math.round((count / totalLangs) * 100) }));

                    data = { repos: user.public_repos, followers: user.followers, stars, forks, topLangs };
                    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data })); } catch (_) {}
                }
            } catch (_) {}
        }

        if (!data) {
            data = {
                repos: "20+", followers: "10+", stars: "15+", forks: "5+",
                topLangs: [
                    { name: "Python", pct: 42 },
                    { name: "TypeScript", pct: 26 },
                    { name: "JavaScript", pct: 18 },
                    { name: "HTML/CSS", pct: 14 }
                ]
            };
        }

        statsEl.innerHTML = `
            <div style="width:100%;">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;">
                    <strong style="color:#ff5a1f;font-size:1rem;"><i class="fa-brands fa-github"></i> GitHub Stats</strong>
                    <span style="font-size:0.75rem;opacity:0.7;">@KAVATIJOHNSHREYAN</span>
                </div>
                <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:0.75rem;">
                    <div style="padding:0.65rem;border-radius:10px;background:rgba(255,90,31,0.08);border:1px solid rgba(255,90,31,0.2);">
                        <div style="font-size:1.15rem;font-weight:700;">${data.repos}</div>
                        <div style="font-size:0.75rem;opacity:0.75;">Public Repos</div>
                    </div>
                    <div style="padding:0.65rem;border-radius:10px;background:rgba(255,90,31,0.08);border:1px solid rgba(255,90,31,0.2);">
                        <div style="font-size:1.15rem;font-weight:700;">${data.stars}</div>
                        <div style="font-size:0.75rem;opacity:0.75;">Total Stars</div>
                    </div>
                    <div style="padding:0.65rem;border-radius:10px;background:rgba(255,90,31,0.08);border:1px solid rgba(255,90,31,0.2);">
                        <div style="font-size:1.15rem;font-weight:700;">${data.followers}</div>
                        <div style="font-size:0.75rem;opacity:0.75;">Followers</div>
                    </div>
                    <div style="padding:0.65rem;border-radius:10px;background:rgba(255,90,31,0.08);border:1px solid rgba(255,90,31,0.2);">
                        <div style="font-size:1.15rem;font-weight:700;">${data.forks}</div>
                        <div style="font-size:0.75rem;opacity:0.75;">Total Forks</div>
                    </div>
                </div>
            </div>
        `;

        const colors = ["#ff5a1f", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6"];
        langsEl.innerHTML = `
            <div style="width:100%;">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1rem;">
                    <strong style="color:#ff5a1f;font-size:1rem;"><i class="fa-solid fa-code"></i> Top Languages</strong>
                    <span style="font-size:0.75rem;opacity:0.7;">Live Repo Analysis</span>
                </div>
                <div style="display:flex;flex-direction:column;gap:0.55rem;">
                    ${data.topLangs.map((l, i) => `
                        <div>
                            <div style="display:flex;justify-content:space-between;font-size:0.8rem;margin-bottom:3px;">
                                <span>${l.name}</span><span>${l.pct}%</span>
                            </div>
                            <div style="height:6px;border-radius:999px;background:rgba(255,255,255,0.08);overflow:hidden;">
                                <div style="width:${l.pct}%;height:100%;background:${colors[i % colors.length]};border-radius:999px;"></div>
                            </div>
                        </div>
                    `).join("")}
                </div>
            </div>
        `;
    }

    function initMatrixEasterEgg() {
        const triggerFireworks = () => {
            if (document.getElementById("aether-fireworks-canvas")) return;
            const canvas = document.createElement("canvas");
            canvas.id = "aether-fireworks-canvas";
            canvas.style.cssText = "position:fixed;inset:0;z-index:10200;pointer-events:auto;transition:opacity 0.6s ease;";
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
            document.body.appendChild(canvas);

            const ctx = canvas.getContext("2d");
            const palette = ["#FF5A1F", "#FF9D5C", "#3B82F6", "#10B981", "#A855F7", "#FACC15", "#EC4899", "#22D3EE"];
            const particles = [];
            let running = true;

            const burst = (x, y) => {
                const color = palette[Math.floor(Math.random() * palette.length)];
                const count = 48;
                for (let i = 0; i < count; i++) {
                    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
                    const speed = 2 + Math.random() * 5.5;
                    particles.push({
                        x, y,
                        vx: Math.cos(angle) * speed,
                        vy: Math.sin(angle) * speed,
                        alpha: 1,
                        decay: 0.014 + Math.random() * 0.012,
                        color,
                        size: 2 + Math.random() * 2.2
                    });
                }
            };

            // Initial staggered bursts
            for (let i = 0; i < 5; i++) {
                setTimeout(() => {
                    if (running) burst(canvas.width * (0.2 + Math.random() * 0.6), canvas.height * (0.2 + Math.random() * 0.45));
                }, i * 320);
            }

            const draw = () => {
                if (!running) return;
                ctx.fillStyle = "rgba(5, 10, 15, 0.18)";
                ctx.fillRect(0, 0, canvas.width, canvas.height);

                for (let i = particles.length - 1; i >= 0; i--) {
                    const p = particles[i];
                    p.x += p.vx;
                    p.y += p.vy;
                    p.vy += 0.06; // gravity
                    p.vx *= 0.985;
                    p.alpha -= p.decay;
                    if (p.alpha <= 0) {
                        particles.splice(i, 1);
                        continue;
                    }
                    ctx.globalAlpha = p.alpha;
                    ctx.fillStyle = p.color;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
                requestAnimationFrame(draw);
            };
            draw();

            // Click anywhere to launch an extra firework
            canvas.addEventListener("click", (e) => burst(e.clientX, e.clientY));

            setTimeout(() => {
                running = false;
                canvas.style.opacity = "0";
                setTimeout(() => canvas.remove(), 600);
            }, 5000);
        };

        window.triggerAetherFireworks = triggerFireworks;

        const konami = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
        let pos = 0;
        document.addEventListener("keydown", (e) => {
            const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
            if (key === konami[pos]) {
                pos++;
                if (pos === konami.length) {
                    pos = 0;
                    triggerFireworks();
                }
            } else {
                pos = 0;
            }
        });
    }

    function init() {
        injectStyles();
        initNavbarControls();
        initCommandPalette();
        initScrollHalo();
        initNowBuildingPill();
        initContextMenu();
        initGitHubLiveWidgets();
        initMatrixEasterEgg();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
