/**
 * Ask Aether AI - Intelligent Portfolio AI Agent (Client-Side Semantic RAG + Auto-Indexer)
 * Author: Kavati John Shreyan
 * Description: Auto-indexes the live portfolio DOM + structured ecosystem knowledge,
 *              performs client-side semantic vector search (TF-IDF + char n-grams + synonym expansion + fuzzy matching),
 *              maintains conversation memory for follow-ups/pronouns, and prevents hallucinations.
 */

(function () {
    "use strict";

    // Synonym, abbreviation, typo & multilingual (Hindi/Telugu/slang) normalization map
    const SYNONYM_MAP = {
        "cv": "resume aethercv ats",
        "ats": "aethercv resume analyzer",
        "ocr": "aethercv aethermind multimodal",
        "srto": "smart resource timetable optimizer",
        "sih": "smart india hackathon",
        "aws": "amazon web services cloud solutions architect hackathon",
        "azure": "microsoft certified azure fundamentals",
        "siemens": "data science virtual internship aicte",
        "cgpa": "education kl university btech gpa",
        "gpa": "education kl university btech cgpa",
        "hire": "recruiter strengths why hire contact",
        "recruit": "recruiter strengths why hire contact",
        "flagship": "aethermind multimodal aethercv genesis",
        "biggest": "aethermind multimodal aethercv flagship",
        "chatbot": "aethermind multimodal samrat ask aether ai",
        "samrat": "samrat ai v1 v2 v3 assistant",
        "cortex": "aethermind cortex",
        "city": "aethermind city",
        "edu": "aethermind edu education",
        "genesis": "aethermind genesis architecture blueprint",
        "attendance": "aethercv kl university attendance calculator ltps",
        "ltps": "aethercv attendance calculator",
        "firebase": "aethercv aethermind multimodal",
        "qdrant": "aethermind multimodal edu rag",
        "bedrock": "aethermind multimodal aws",
        "phone": "contact 8374556692",
        "number": "contact phone 8374556692",
        "email": "contact email",
        "mail": "contact email",
        "github": "github repositories open source",
        "cert": "certifications certificates",
        "certs": "certifications certificates"
    };

    // Structured supplemental knowledge (ecosystem history, resume details, recruiter pitch)
    const SUPPLEMENTAL_DOCS = [
        {
            id: "identity",
            title: "Who is Kavati John Shreyan / Ask Aether AI",
            category: "about",
            text: "Kavati John Shreyan is a B.Tech Computer Science & Engineering student at KL University specializing in AI with Computational Intelligence. He is a Full-Stack & AI Engineer building the AetherMind AI ecosystem. Ask Aether AI is his intelligent portfolio recruiter assistant.",
            response: `Hello! 👋 I'm **Ask Aether AI**, Shreyan's intelligent portfolio assistant.\n\n**Kavati John Shreyan** is a B.Tech CSE student at **KL University** (AI & Computational Intelligence) and a Full-Stack AI Engineer building the **AetherMind** ecosystem.\n\nAsk me anything about his **projects** (AetherMind, AetherCV AI, Genesis, SRTO), **certifications** (AWS, Azure, Siemens, SIH), **hackathons**, **skills**, or **why you should hire him**!`,
            chips: ["⚡ Flagship AI Platform", "🧠 AetherCV AI", "🏆 Hackathons", "💼 Why Hire Shreyan?"],
            links: []
        },
        {
            id: "recruiter-pitch",
            title: "Why Hire Kavati John Shreyan / Strengths / Career Goals",
            category: "recruiter",
            text: "hire recruit strengths why hire shreyan ai engineer full stack production deployed vercel streamlit fastapi react typescript python",
            response: `💼 **Why Hire Kavati John Shreyan?**\n\n• **Production AI Builder:** Built and deployed end-to-end AI platforms (**AetherMind Multi-Modal AI**, **AetherCV AI**, **AetherMind Genesis**) with RAG, Vision AI, OCR, and Multi-LLM routing.\n• **Full-Stack Execution:** Strong command of **Python, FastAPI, React, Next.js, TypeScript, Tailwind CSS, Firebase, Supabase, and Qdrant**.\n• **Proven Under Pressure:** Completed **18-hour AWS & Smart India Hackathon (SIH 2026)** sprints and a **Siemens Data Science Virtual Internship**.\n• **Certified:** **AWS Certified Solutions Architect**, **Microsoft Azure Fundamentals**, and **SIH 2026**.\n\n📄 [View Resume](resume.html) | 📬 [Contact Shreyan](#contact)`,
            chips: ["📄 Resume & CGPA", "⚡ Flagship AI Platform", "📬 Contact Shreyan"],
            links: ["resume.html"]
        },
        {
            id: "ecosystem-samrat-cortex-city",
            title: "AetherMind Ecosystem (Samrat AI V1/V2/V3, Cortex, City, ACT SIH, SOA, Food Delivery)",
            category: "ecosystem",
            text: "samrat ai v1 v2 v3 aethermind cortex aethermind city act sih soa projects food delivery system portfolio website evolution",
            response: `🌐 **AetherMind Ecosystem & Earlier Projects:**\n\n• **Samrat AI (V1 → V2 → V3):** Shreyan's early conversational AI & assistant iterations that evolved into the enterprise **AetherMind Multi-Modal AI** platform.\n• **AetherMind Cortex & AetherMind City:** Specialized AI modules within the AetherMind vision focusing on intelligent orchestration and smart urban/campus workflows.\n• **ACT SIH & SOA Projects:** Hackathon and service-oriented architecture prototypes built during university sprints.\n• **Food Delivery System & Portfolio Website:** Full-stack web engineering projects demonstrating responsive UI, REST APIs, and modern glassmorphism design.\n\n🔗 [Explore GitHub](https://github.com/KAVATIJOHNSHREYAN)`,
            chips: ["⚡ AetherMind Multi-Modal AI", "🧠 AetherCV AI", "🏗️ AetherMind Genesis"],
            links: ["https://github.com/KAVATIJOHNSHREYAN"]
        },
        {
            id: "resume-education",
            title: "Resume, Education, CGPA & Contact Details",
            category: "resume",
            text: "resume education kl university btech cse ai computational intelligence cgpa phone 8374556692 siemens internship ats",
            response: `🎓 **Education & Resume Highlights:**\n\n• **Degree:** B.Tech in Computer Science & Engineering (*AI with Computational Intelligence*) at **KL University**\n• **Experience:** Data Science Virtual Intern at **Siemens** (Apr 2026 – Jun 2026)\n• **Core Projects:** AetherMind Multi-Modal AI, AetherMind Genesis, AetherCV AI, AetherMind EDU\n• **Certifications:** AWS Certified Solutions Architect, Microsoft Azure Fundamentals, Siemens Data Science, SIH 2026\n• **Phone:** +91 83745 56692\n\n📄 [Open Interactive Resume](resume.html) | ⬇️ [Download PDF](assets/resume.pdf)`,
            chips: ["💼 Why Hire Shreyan?", "🏅 Certifications", "🛠️ Tech Stack"],
            links: ["resume.html", "assets/resume.pdf"]
        }
    ];

    class SemanticRAGEngine {
        constructor() {
            this.documents = [];
            this.vocab = new Map();
            this.idf = new Map();
        }

        normalize(text) {
            let clean = (text || "").toLowerCase().replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim();
            const tokens = clean.split(" ").filter(Boolean);
            const expanded = [...tokens];
            for (const t of tokens) {
                if (SYNONYM_MAP[t]) {
                    expanded.push(...SYNONYM_MAP[t].split(" "));
                }
            }
            return expanded.join(" ");
        }

        tokenize(text) {
            const norm = this.normalize(text);
            const words = norm.split(" ").filter(w => w.length > 1);
            const ngrams = [];
            for (const w of words) {
                ngrams.push(w);
                if (w.length >= 4) {
                    for (let i = 0; i <= w.length - 3; i++) {
                        ngrams.push(w.slice(i, i + 3));
                    }
                }
            }
            return ngrams;
        }

        indexDOMAndSupplemental() {
            const docs = [...SUPPLEMENTAL_DOCS];

            // 1. Auto-index Projects from DOM
            document.querySelectorAll("#projects .project-card").forEach((card, idx) => {
                const title = card.querySelector(".project-title")?.innerText?.trim() || `Project ${idx + 1}`;
                const desc = card.querySelector(".project-desc")?.innerText?.trim() || "";
                const status = card.querySelector(".status-badge")?.innerText?.trim() || "";
                const tags = Array.from(card.querySelectorAll(".project-tags span, .f-tag")).map(s => s.innerText.trim());
                const links = Array.from(card.querySelectorAll("a[href]")).map(a => ({
                    label: a.innerText.trim() || a.getAttribute("aria-label") || "Link",
                    href: a.getAttribute("href")
                })).filter(l => l.href && !l.href.startsWith("#"));

                const uniqueLinks = [];
                const seen = new Set();
                for (const l of links) {
                    if (!seen.has(l.href)) {
                        seen.add(l.href);
                        uniqueLinks.push(l);
                    }
                }

                const linkMd = uniqueLinks.map(l => `[${l.label}](${l.href})`).join(" | ");
                const techList = Array.from(card.querySelectorAll(".project-tags span")).map(s => s.innerText.trim()).join(", ");

                docs.push({
                    id: `project-${idx}`,
                    title,
                    category: "project",
                    text: `${title} ${status} ${desc} ${tags.join(" ")}`,
                    response: `🚀 **${title}** ${status ? `(${status})` : ""}\n\n${desc}${techList ? `\n\n• **Tech Stack:** ${techList}` : ""}${linkMd ? `\n• **Links:** ${linkMd}` : ""}`,
                    chips: ["🚀 All Projects", "🛠️ Tech Stack", "💼 Why Hire Shreyan?"],
                    links: uniqueLinks.map(l => l.href)
                });
            });

            // 2. Auto-index Certifications from DOM
            const certItems = [];
            document.querySelectorAll("#certifications .cert-card").forEach((card, idx) => {
                const title = card.querySelector(".cert-title")?.innerText?.trim() || `Certificate ${idx + 1}`;
                const org = card.querySelector(".cert-org")?.innerText?.trim() || "";
                const desc = card.querySelector(".cert-desc")?.innerText?.trim() || "";
                const date = card.querySelector(".cert-date")?.innerText?.trim() || "";
                certItems.push(`• **${title}** — ${org} (${date})`);

                docs.push({
                    id: `cert-${idx}`,
                    title,
                    category: "certification",
                    text: `certificate certification ${title} ${org} ${desc} ${date}`,
                    response: `🏅 **${title}**\n\n• **Organization:** ${org}\n• **Date:** ${date}\n• **Details:** ${desc}`,
                    chips: ["🏅 All Certifications", "🏆 Hackathons", "📄 Resume"],
                    links: []
                });
            });

            if (certItems.length > 0) {
                docs.push({
                    id: "all-certifications",
                    title: "All Certifications & Licenses",
                    category: "certification",
                    text: "all certifications certificates licenses aws azure siemens sih",
                    response: `🏅 **Shreyan's Certifications (${certItems.length}):**\n\n${certItems.join("\n")}`,
                    chips: ["🏆 Hackathons", "📄 Resume", "📬 Contact Shreyan"],
                    links: []
                });
            }

            // 3. Auto-index Hackathons from DOM
            const hackItems = [];
            document.querySelectorAll("#hackathons .hackathon-card").forEach((card, idx) => {
                const title = card.querySelector("h3")?.innerText?.trim() || `Hackathon ${idx + 1}`;
                const badge = card.querySelector(".hack-badge")?.innerText?.trim() || "";
                const desc = card.querySelector("p")?.innerText?.trim() || "";
                hackItems.push(`• **${title}** (${badge}): ${desc}`);
            });
            if (hackItems.length > 0) {
                docs.push({
                    id: "hackathons",
                    title: "Hackathon Achievements",
                    category: "hackathon",
                    text: "hackathon hackathons aws 18 hour smart india hackathon sih 2026 kl university",
                    response: `🏆 **Hackathon Achievements:**\n\n${hackItems.join("\n\n")}`,
                    chips: ["🏅 Certifications", "🚀 All Projects", "💼 Why Hire Shreyan?"],
                    links: []
                });
            }

            // 4. Auto-index Skills from DOM
            const skillGroups = [];
            document.querySelectorAll("#skills .skill-category").forEach(cat => {
                const heading = cat.querySelector("h3")?.innerText?.trim() || "";
                const items = Array.from(cat.querySelectorAll(".skill-tag, span")).map(s => s.innerText.trim()).filter(Boolean);
                if (heading && items.length) {
                    skillGroups.push(`• **${heading}:** ${[...new Set(items)].join(", ")}`);
                }
            });
            if (skillGroups.length > 0) {
                docs.push({
                    id: "skills",
                    title: "Technical Skills & Stack",
                    category: "skills",
                    text: `skills tech stack languages frameworks tools ${skillGroups.join(" ")}`,
                    response: `🛠️ **Technical Skills & Stack:**\n\n${skillGroups.join("\n")}`,
                    chips: ["🚀 All Projects", "📄 Resume", "💼 Why Hire Shreyan?"],
                    links: []
                });
            }

            // 5. Auto-index Experience from DOM
            const expItems = [];
            document.querySelectorAll("#experience .timeline-item").forEach(item => {
                const role = item.querySelector("h3")?.innerText?.trim() || "";
                const company = item.querySelector("h4")?.innerText?.trim() || "";
                const date = item.querySelector(".timeline-date")?.innerText?.trim() || "";
                const desc = item.querySelector("p")?.innerText?.trim() || "";
                if (role) expItems.push(`• **${role}** @ ${company} (${date}): ${desc}`);
            });
            if (expItems.length > 0) {
                docs.push({
                    id: "experience",
                    title: "Work Experience & Internships",
                    category: "experience",
                    text: `experience internship siemens data science ${expItems.join(" ")}`,
                    response: `💼 **Experience & Internships:**\n\n${expItems.join("\n\n")}`,
                    chips: ["🏅 Certifications", "🛠️ Tech Stack", "📄 Resume"],
                    links: []
                });
            }

            // 6. Summary doc for "all projects" / "how many projects"
            const projectTitles = docs.filter(d => d.category === "project").map((d, i) => `${i + 1}. **${d.title}**`);
            if (projectTitles.length > 0) {
                docs.push({
                    id: "all-projects",
                    title: "All Featured Projects",
                    category: "project-list",
                    text: `all projects how many projects list projects portfolio work apps ${projectTitles.join(" ")}`,
                    response: `🚀 **Featured Projects (${projectTitles.length}):**\n\n${projectTitles.join("\n")}\n\nAsk me about any specific project for its architecture, tech stack, and live demo!`,
                    chips: ["⚡ AetherMind Multi-Modal AI", "🧠 AetherCV AI", "🏗️ AetherMind Genesis"],
                    links: []
                });
            }

            this.documents = docs;
            this.buildTFIDF();
        }

        buildTFIDF() {
            const df = new Map();
            const N = this.documents.length;

            this.documents.forEach(doc => {
                const tokens = this.tokenize(`${doc.title} ${doc.title} ${doc.text}`);
                const tf = new Map();
                tokens.forEach(t => tf.set(t, (tf.get(t) || 0) + 1));
                doc._tf = tf;
                doc._norm = Math.sqrt(Array.from(tf.values()).reduce((s, v) => s + v * v, 0)) || 1;

                new Set(tokens).forEach(t => df.set(t, (df.get(t) || 0) + 1));
            });

            df.forEach((count, term) => {
                this.idf.set(term, Math.log((N + 1) / (count + 1)) + 1);
            });
        }

        search(query) {
            const qTokens = this.tokenize(query);
            if (qTokens.length === 0) return null;

            const qTf = new Map();
            qTokens.forEach(t => qTf.set(t, (qTf.get(t) || 0) + 1));

            let bestDoc = null;
            let bestScore = 0;

            for (const doc of this.documents) {
                let dot = 0;
                qTf.forEach((qCount, term) => {
                    const dCount = doc._tf.get(term) || 0;
                    if (dCount > 0) {
                        const weight = this.idf.get(term) || 1;
                        dot += qCount * dCount * weight * weight;
                    }
                });

                let score = dot / (doc._norm * Math.sqrt(qTokens.length));

                // Boost exact title word matches
                const cleanQ = this.normalize(query);
                const cleanTitle = this.normalize(doc.title);
                if (cleanTitle.split(" ").some(w => w.length > 2 && cleanQ.includes(w))) {
                    score += 0.35;
                }

                if (score > bestScore) {
                    bestScore = score;
                    bestDoc = doc;
                }
            }

            return bestScore >= 0.12 ? bestDoc : null;
        }
    }

    class AIChatWidget {
        constructor() {
            this.isOpen = false;
            this.isTyping = false;
            this.lastDoc = null;
            this.rag = new SemanticRAGEngine();
            try {
                this.rag.indexDOMAndSupplemental();
            } catch (e) {
                console.warn("Ask Aether AI: DOM indexing fallback", e);
                this.rag.documents = [...SUPPLEMENTAL_DOCS];
                this.rag.buildTFIDF();
            }

            this.renderWidget();
            this.bindEvents();
        }

        renderWidget() {
            const widgetContainer = document.createElement("div");
            widgetContainer.id = "ai-chat-widget";
            widgetContainer.style.cssText = "position: fixed; bottom: 24px; right: 24px; z-index: 9999;";
            widgetContainer.innerHTML = `
                <!-- Floating Trigger Button -->
                <button id="ai-chat-trigger" class="ai-chat-trigger" aria-label="Ask Aether AI">
                    <div class="trigger-glow"></div>
                    <img src="./assets/aether-ai-logo.svg" alt="Ask Aether AI" style="width: 24px; height: 24px; object-fit: contain;" />
                    <span class="trigger-text">Ask Aether AI</span>
                </button>

                <!-- Chat Window -->
                <div id="ai-chat-window" class="ai-chat-window hidden" role="dialog" aria-hidden="true" aria-labelledby="ai-chat-title">
                    <div class="ai-chat-header">
                        <div class="header-info">
                            <div class="bot-avatar-badge">
                                <i class="fa-solid fa-brain"></i>
                                <span class="status-dot"></span>
                            </div>
                            <div class="header-text">
                                <h4 id="ai-chat-title">Ask Aether AI</h4>
                                <span class="bot-status">Portfolio RAG Agent</span>
                            </div>
                        </div>
                        <div class="header-actions">
                            <button id="ai-chat-clear" title="Clear Chat" aria-label="Clear Chat"><i class="fa-solid fa-rotate-right"></i></button>
                            <button id="ai-chat-close" title="Close" aria-label="Close Chat Window"><i class="fa-solid fa-xmark"></i></button>
                        </div>
                    </div>

                    <div id="ai-chat-messages" class="ai-chat-messages">
                        <div class="chat-msg bot-msg">
                            <div class="msg-avatar"><i class="fa-solid fa-brain"></i></div>
                            <div class="msg-bubble">
                                Hello! 👋 I'm **Ask Aether AI**, Shreyan's intelligent portfolio assistant.
                                <br><br>
                                Ask me anything about Shreyan's **projects**, **certifications**, **hackathons**, **skills**, or **resume**—even with abbreviations or follow-up questions!
                            </div>
                        </div>

                        <div class="quick-chips-container" id="quick-chips">
                            <button class="chip-btn" data-query="⚡ AetherMind Multi-Modal AI">⚡ Flagship AI</button>
                            <button class="chip-btn" data-query="🧠 AetherCV AI">🧠 AetherCV AI</button>
                            <button class="chip-btn" data-query="🏅 Certifications">🏅 Certifications</button>
                            <button class="chip-btn" data-query="💼 Why Hire Shreyan?">💼 Why Hire?</button>
                        </div>
                    </div>

                    <form id="ai-chat-form" class="ai-chat-input-area">
                        <input type="text" id="ai-chat-input" placeholder="Ask about projects, AWS, SIH, resume..." autocomplete="off" />
                        <button type="button" id="ai-chat-mic" aria-label="Voice Input" title="Ask by Voice" style="background:transparent;border:none;color:#94a3b8;cursor:pointer;padding:0 8px;font-size:1rem;transition:color 0.2s ease;">
                            <i class="fa-solid fa-microphone"></i>
                        </button>
                        <button type="submit" id="ai-chat-send" aria-label="Send Message">
                            <i class="fa-solid fa-paper-plane"></i>
                        </button>
                    </form>
                </div>
            `;
            document.body.appendChild(widgetContainer);

            this.triggerBtn = document.getElementById("ai-chat-trigger");
            this.chatWindow = document.getElementById("ai-chat-window");
            this.closeBtn = document.getElementById("ai-chat-close");
            this.clearBtn = document.getElementById("ai-chat-clear");
            this.messagesContainer = document.getElementById("ai-chat-messages");
            this.chatForm = document.getElementById("ai-chat-form");
            this.chatInput = document.getElementById("ai-chat-input");
            this.micBtn = document.getElementById("ai-chat-mic");
            this.initVoiceInput();
        }

        initVoiceInput() {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRecognition || !this.micBtn) {
                if (this.micBtn) this.micBtn.style.display = "none";
                return;
            }
            const recognition = new SpeechRecognition();
            recognition.lang = "en-US";
            recognition.interimResults = false;
            let listening = false;

            this.micBtn.addEventListener("click", () => {
                if (listening) {
                    recognition.stop();
                    return;
                }
                listening = true;
                this.micBtn.style.color = "#ff5a1f";
                this.chatInput.placeholder = "Listening...";
                recognition.start();
            });

            recognition.onresult = (e) => {
                const transcript = e.results[0]?.[0]?.transcript?.trim();
                if (transcript && !this.isTyping) {
                    this.handleUserQuery(transcript);
                }
            };

            recognition.onend = () => {
                listening = false;
                this.micBtn.style.color = "#94a3b8";
                this.chatInput.placeholder = "Ask about projects, AWS, SIH, resume...";
            };

            recognition.onerror = () => {
                listening = false;
                this.micBtn.style.color = "#94a3b8";
                this.chatInput.placeholder = "Ask about projects, AWS, SIH, resume...";
            };
        }

        bindEvents() {
            this.triggerBtn.addEventListener("click", () => this.toggleWindow());
            this.closeBtn.addEventListener("click", () => this.toggleWindow(false));
            this.clearBtn.addEventListener("click", () => this.clearChat());

            this.chatForm.addEventListener("submit", (e) => {
                e.preventDefault();
                const query = this.chatInput.value.trim();
                if (query && !this.isTyping) {
                    this.handleUserQuery(query);
                    this.chatInput.value = "";
                }
            });

            this.messagesContainer.addEventListener("click", (e) => {
                const chip = e.target.closest(".chip-btn");
                if (chip && !this.isTyping) {
                    const query = chip.getAttribute("data-query") || chip.innerText;
                    this.handleUserQuery(query);
                }
            });

            document.addEventListener("keydown", (e) => {
                if (e.key === "Escape" && this.isOpen) {
                    this.toggleWindow(false);
                }
            });
        }

        toggleWindow(forceState) {
            this.isOpen = typeof forceState === "boolean" ? forceState : !this.isOpen;
            if (this.isOpen) {
                this.chatWindow.classList.remove("hidden");
                this.chatWindow.setAttribute("aria-hidden", "false");
                this.triggerBtn.classList.add("active");
                setTimeout(() => this.chatInput.focus(), 200);
            } else {
                this.chatWindow.classList.add("hidden");
                this.chatWindow.setAttribute("aria-hidden", "true");
                this.triggerBtn.classList.remove("active");
            }
        }

        clearChat() {
            this.lastDoc = null;
            this.messagesContainer.innerHTML = `
                <div class="chat-msg bot-msg">
                    <div class="msg-avatar"><i class="fa-solid fa-brain"></i></div>
                    <div class="msg-bubble">
                        Chat reset! Ask me anything about Shreyan's **projects**, **certifications**, **hackathons**, **skills**, or **resume**.
                    </div>
                </div>
                <div class="quick-chips-container" id="quick-chips">
                    <button class="chip-btn" data-query="⚡ AetherMind Multi-Modal AI">⚡ Flagship AI</button>
                    <button class="chip-btn" data-query="🧠 AetherCV AI">🧠 AetherCV AI</button>
                    <button class="chip-btn" data-query="🏅 Certifications">🏅 Certifications</button>
                    <button class="chip-btn" data-query="💼 Why Hire Shreyan?">💼 Why Hire?</button>
                </div>
            `;
        }

        handleUserQuery(userQuery) {
            this.appendMessage(userQuery, "user");
            this.showTypingIndicator();
            this.isTyping = true;

            setTimeout(() => {
                this.hideTypingIndicator();
                const result = this.resolveQuery(userQuery);
                this.appendMessage(result.response, "bot", result.chips);
                this.isTyping = false;
            }, 450);
        }

        resolveQuery(query) {
            const lower = query.toLowerCase();

            // Greeting check
            if (/^(hi|hello|hey|yo|namaste|hola|greetings)\b/.test(lower) && lower.length < 25) {
                return this.rag.documents.find(d => d.id === "identity");
            }

            // Follow-up / pronoun resolution using conversation memory
            if (this.lastDoc && /\b(it|that|this|its|more|expand|details|link|github|demo)\b/.test(lower) && lower.split(" ").length <= 7) {
                return this.lastDoc;
            }

            const matched = this.rag.search(query);
            if (matched) {
                this.lastDoc = matched;
                return matched;
            }

            return {
                response: `I couldn't find exact details for that in Shreyan's indexed portfolio. Try asking about **AetherMind**, **AetherCV AI**, **Certifications (AWS/Azure/SIH)**, **Hackathons**, **Skills**, or **Resume**!`,
                chips: ["🚀 All Projects", "🏅 Certifications", "🏆 Hackathons", "💼 Why Hire Shreyan?"]
            };
        }

        showTypingIndicator() {
            const typingDiv = document.createElement("div");
            typingDiv.id = "ai-typing-indicator";
            typingDiv.className = "chat-msg bot-msg typing";
            typingDiv.innerHTML = `
                <div class="msg-avatar"><i class="fa-solid fa-brain"></i></div>
                <div class="msg-bubble typing-dots">
                    <span></span><span></span><span></span>
                </div>
            `;
            this.messagesContainer.appendChild(typingDiv);
            this.scrollToBottom();
        }

        hideTypingIndicator() {
            const typingDiv = document.getElementById("ai-typing-indicator");
            if (typingDiv) typingDiv.remove();
        }

        appendMessage(content, sender, chips = []) {
            const existingChips = this.messagesContainer.querySelectorAll(".quick-chips-container");
            existingChips.forEach(c => c.remove());

            const msgDiv = document.createElement("div");
            msgDiv.className = `chat-msg ${sender}-msg`;

            if (sender === "user") {
                msgDiv.innerHTML = `<div class="msg-bubble">${this.escapeHTML(content)}</div>`;
            } else {
                msgDiv.innerHTML = `
                    <div class="msg-avatar"><i class="fa-solid fa-brain"></i></div>
                    <div class="msg-bubble">${this.parseMarkdown(content)}</div>
                `;
            }

            this.messagesContainer.appendChild(msgDiv);

            if (chips && chips.length > 0) {
                const chipsDiv = document.createElement("div");
                chipsDiv.className = "quick-chips-container";
                chips.forEach(chipText => {
                    const btn = document.createElement("button");
                    btn.className = "chip-btn";
                    btn.setAttribute("data-query", chipText);
                    btn.innerText = chipText;
                    chipsDiv.appendChild(btn);
                });
                this.messagesContainer.appendChild(chipsDiv);
            }

            this.scrollToBottom();
        }

        parseMarkdown(text) {
            return text
                .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
                .replace(/\*(.*?)\*/g, "<em>$1</em>")
                .replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
                .replace(/\n/g, "<br>");
        }

        escapeHTML(str) {
            return str.replace(/[&<>'"]/g,
                tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
            );
        }

        scrollToBottom() {
            this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => new AIChatWidget());
    } else {
        new AIChatWidget();
    }
})();
