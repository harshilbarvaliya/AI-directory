// AI Directory structured sample data based on AI_Directory_Complete_Website_Plan.xlsx

export const categories = [
  {
    id: "coding-dev",
    name: "Coding & Developer Tools",
    slug: "coding-dev",
    icon: "Code",
    color: "#6366f1",
    count: 142,
    description: "AI code assistants, autonomous agent IDEs, refactoring tools, and API generators.",
    popularTasks: ["Code generation", "Bug fixing", "Frontend generation", "Test writing"]
  },
  {
    id: "content-writing",
    name: "Writing & Content",
    slug: "content-writing",
    icon: "FileText",
    color: "#8b5cf6",
    count: 188,
    description: "SEO blog generators, marketing copywriters, social media drafts, and rewrite engines.",
    popularTasks: ["SEO articles", "Ad copy", "Email sequences", "Proofreading"]
  },
  {
    id: "image-design",
    name: "Image Generation & Design",
    slug: "image-design",
    icon: "Image",
    color: "#ec4899",
    count: 124,
    description: "Photorealistic image synthesis, background removal, vector art, and design mockup generation.",
    popularTasks: ["Product photos", "Art generation", "Banner design", "Image editing"]
  },
  {
    id: "video-voice",
    name: "Video, Voice & Animation",
    slug: "video-voice",
    icon: "Video",
    color: "#f43f5e",
    count: 96,
    description: "Text-to-video, AI voice cloning, automated captioning, and video avatar generation.",
    popularTasks: ["Voiceovers", "Shorts generation", "Video editing", "Dubbing"]
  },
  {
    id: "productivity-search",
    name: "Productivity, Research & Search",
    slug: "productivity-search",
    icon: "Compass",
    color: "#06b6d4",
    count: 215,
    description: "Perplexity-style search, meeting recorders, document analysis, and second-brain systems.",
    popularTasks: ["Deep research", "Meeting notes", "PDF chat", "Task automation"]
  },
  {
    id: "marketing-seo",
    name: "SEO & Marketing",
    slug: "marketing-seo",
    icon: "TrendingUp",
    color: "#10b981",
    count: 89,
    description: "Keyword research, programmatic SEO, lead enrichment, and ad campaign optimization.",
    popularTasks: ["Competitor analysis", "Funnel building", "Social scheduling", "SEO audits"]
  },
  {
    id: "customer-support",
    name: "Sales & Customer Support",
    slug: "customer-support",
    icon: "MessageSquare",
    color: "#f59e0b",
    count: 73,
    description: "Autonomous customer service bots, live-chat agents, and ticketing automations.",
    popularTasks: ["Ticket triage", "24/7 Live chat", "Knowledge base sync", "Voice agents"]
  },
  {
    id: "audio-music",
    name: "Audio & Music",
    slug: "audio-music",
    icon: "Headphones",
    color: "#3b82f6",
    count: 54,
    description: "Music production, noise suppression, stem separation, and audio restoration.",
    popularTasks: ["Music generation", "Text to speech", "Audio editing", "Podcast tools"]
  },
  {
    id: "social-media",
    name: "Social Media",
    slug: "social-media",
    icon: "Share2",
    color: "#ec4899",
    count: 0,
    description: "Content planning, post creation, scheduling, analytics and influencer workflow tools.",
    popularTasks: ["Posts & captions", "Social scheduling", "Social analytics", "Influencer tools"]
  },
  {
    id: "email-outreach",
    name: "Email & Outreach",
    slug: "email-outreach",
    icon: "Mail",
    color: "#f97316",
    count: 0,
    description: "AI tools for email writing, inbox workflows, cold outreach and campaign operations.",
    popularTasks: ["Email writing", "Inbox management", "Cold outreach", "Email marketing"]
  },
  {
    id: "ai-detection",
    name: "AI Detection & Content",
    slug: "ai-detection-content",
    icon: "ShieldCheck",
    color: "#8b5cf6",
    count: 0,
    description: "AI-content detection, humanisation, plagiarism review and fact-checking software.",
    popularTasks: ["AI content detection", "Content humanisation", "Plagiarism checking", "Fact checking"]
  },
  {
    id: "design-branding",
    name: "Design & Branding",
    slug: "design-branding",
    icon: "Palette",
    color: "#d946ef",
    count: 0,
    description: "Brand identity, graphic design, templates, typography and collaborative design tools.",
    popularTasks: ["Logo design", "Graphic design", "Brand assets", "UI & UX design"]
  },
  {
    id: "photo-editing",
    name: "Photo Editing & Avatars",
    slug: "photo-editing-avatars",
    icon: "ScanFace",
    color: "#e879f9",
    count: 0,
    description: "Enhancement, background removal, image upscaling, headshots and avatar creation.",
    popularTasks: ["Photo enhancement", "Background removal", "Image upscaling", "AI avatars"]
  },
  {
    id: "meetings-transcription",
    name: "Meetings & Transcription",
    slug: "meetings-transcription",
    icon: "Mic2",
    color: "#06b6d4",
    count: 0,
    description: "Record, transcribe, summarise and organise meetings and spoken conversations.",
    popularTasks: ["Speech to text", "Meeting notes", "Meeting summaries", "Meeting assistants"]
  },
  {
    id: "website-builders",
    name: "Website & App Builders",
    slug: "website-app-builders",
    icon: "PanelsTopLeft",
    color: "#3b82f6",
    count: 0,
    description: "Website, landing page, mobile and web application builders powered by AI.",
    popularTasks: ["Website builders", "Landing pages", "Mobile apps", "No-code development"]
  },
  {
    id: "automation-agents",
    name: "Automation & AI Agents",
    slug: "automation-ai-agents",
    icon: "Workflow",
    color: "#22c55e",
    count: 0,
    description: "Workflow automation, browser agents, desktop agents and multi-agent platforms.",
    popularTasks: ["Workflow automation", "Browser agents", "Agent builders", "App integrations"]
  },
  {
    id: "data-analytics",
    name: "Data & Analytics",
    slug: "data-analytics",
    icon: "ChartNoAxesCombined",
    color: "#0ea5e9",
    count: 0,
    description: "Data analysis, visualisation, extraction, reporting and spreadsheet assistance.",
    popularTasks: ["Data analysis", "Data visualisation", "Dashboards", "Web scraping"]
  },
  {
    id: "chatbots-assistants",
    name: "Chatbots & AI Assistants",
    slug: "chatbots-ai-assistants",
    icon: "MessagesSquare",
    color: "#10b981",
    count: 0,
    description: "General assistants, custom chatbots, AI companions and conversational agents.",
    popularTasks: ["General assistants", "Custom chatbots", "AI search engines", "Personal assistants"]
  },
  {
    id: "presentations",
    name: "Presentations",
    slug: "presentations",
    icon: "Presentation",
    color: "#f97316",
    count: 0,
    description: "Slide generation, pitch decks, presentation design and team collaboration tools.",
    popularTasks: ["Slide generation", "Pitch decks", "Presentation design", "Text to slides"]
  },
  {
    id: "business-hr",
    name: "Business & HR",
    slug: "business-hr",
    icon: "UsersRound",
    color: "#a855f7",
    count: 0,
    description: "Planning, recruiting, HR operations, procurement and career workflow software.",
    popularTasks: ["Business planning", "Recruiting", "HR operations", "Career tools"]
  },
  {
    id: "finance-accounting",
    name: "Finance & Accounting",
    slug: "finance-accounting",
    icon: "CircleDollarSign",
    color: "#22c55e",
    count: 0,
    description: "Bookkeeping, invoicing, expense management, budgeting and financial analysis tools.",
    popularTasks: ["Bookkeeping", "Invoicing", "Expense management", "Financial analysis"]
  },
  {
    id: "legal-contracts",
    name: "Legal & Contracts",
    slug: "legal-contracts",
    icon: "Scale",
    color: "#f59e0b",
    count: 0,
    description: "Legal research, contract drafting, review and document management assistance.",
    popularTasks: ["Legal research", "Contract drafting", "Contract review", "Document management"]
  },
  {
    id: "ecommerce",
    name: "E-commerce",
    slug: "ecommerce",
    icon: "ShoppingBag",
    color: "#ec4899",
    count: 0,
    description: "Product content, photography, merchandising and shopping-assistant software.",
    popularTasks: ["Product descriptions", "Product photography", "Shopping assistants", "Store management"]
  },
  {
    id: "education-learning",
    name: "Education & Learning",
    slug: "education-learning",
    icon: "GraduationCap",
    color: "#6366f1",
    count: 0,
    description: "AI tutors, language learning, exam preparation and course-creation platforms.",
    popularTasks: ["AI tutors", "Language learning", "Exam preparation", "Course creation"]
  },
  {
    id: "gaming-3d",
    name: "3D & Gaming",
    slug: "3d-gaming",
    icon: "Gamepad2",
    color: "#8b5cf6",
    count: 0,
    description: "3D model generation, textures, animation and game-development assistance.",
    popularTasks: ["3D models", "3D textures", "Game development", "Game assets"]
  },
  {
    id: "lifestyle-entertainment",
    name: "Lifestyle & Entertainment",
    slug: "lifestyle-entertainment",
    icon: "Heart",
    color: "#fb7185",
    count: 0,
    description: "Travel, fitness, meal planning, gift ideas and everyday entertainment tools.",
    popularTasks: ["Travel planning", "Fitness planning", "Meal planning", "Gift ideas"]
  },
  {
    id: "healthcare-wellness",
    name: "Healthcare & Wellness",
    slug: "healthcare-wellness",
    icon: "HeartPulse",
    color: "#ef4444",
    count: 0,
    description: "Clinical documentation, medical research and healthcare administration tools.",
    popularTasks: ["Clinical documentation", "Medical research", "Healthcare administration", "Wellness"]
  },
  {
    id: "ai-security",
    name: "AI Security & Governance",
    slug: "ai-security-governance",
    icon: "Shield",
    color: "#0f766e",
    count: 0,
    description: "AI governance, model monitoring, access policies and security assessment tools.",
    popularTasks: ["AI governance", "Model monitoring", "Risk assessment", "Policy management"]
  },
  {
    id: "localization",
    name: "Translation & Localisation",
    slug: "translation-localisation",
    icon: "Languages",
    color: "#0284c7",
    count: 0,
    description: "Translation, dubbing, transcription and localisation workflows for global teams.",
    popularTasks: ["Translation", "Website localisation", "Dubbing", "Subtitle translation"]
  },
  {
    id: "copywriting",
    name: "Copywriting",
    slug: "copywriting",
    icon: "FileText",
    color: "#8b5cf6",
    count: 0,
    description: "Sales copy, ad headlines, landing pages and high-converting marketing text.",
    popularTasks: ["Ad copy", "Landing pages", "Product descriptions", "Sales emails"]
  },
  {
    id: "paraphraser",
    name: "Paraphraser",
    slug: "paraphraser",
    icon: "FileText",
    color: "#7c3aed",
    count: 0,
    description: "Rewrite, rephrase and simplify sentences while preserving original meaning.",
    popularTasks: ["Sentence rewriting", "Tone adjustment", "Clarity editing", "Academic rephrasing"]
  },
  {
    id: "prompts",
    name: "Prompts & Prompt Libraries",
    slug: "prompts",
    icon: "Sparkles",
    color: "#6366f1",
    count: 0,
    description: "Prompt generators, optimizers and curated prompt templates for AI models.",
    popularTasks: ["Prompt optimization", "Midjourney prompts", "System prompts", "Prompt templates"]
  },
  {
    id: "story-teller",
    name: "Storytelling",
    slug: "story-teller",
    icon: "FileText",
    color: "#a855f7",
    count: 0,
    description: "Creative fiction, scripts, character arcs and narrative generation.",
    popularTasks: ["Story writing", "Scriptwriting", "Worldbuilding", "Dialogue generation"]
  },
  {
    id: "summarizer",
    name: "Summarizer",
    slug: "summarizer",
    icon: "FileText",
    color: "#0ea5e9",
    count: 0,
    description: "Condense articles, PDFs, reports and long documents into key takeaways.",
    popularTasks: ["PDF summary", "Article takeaways", "YouTube summary", "Book notes"]
  },
  {
    id: "humanize-ai-content",
    name: "Humanize AI Content",
    slug: "humanize-ai-content",
    icon: "ShieldCheck",
    color: "#10b981",
    count: 0,
    description: "Refine AI-generated text for natural tone, flow and human readability.",
    popularTasks: ["Tone polishing", "Natural phrasing", "Readability", "Draft editing"]
  },
  {
    id: "low-code-no-code",
    name: "Low-Code / No-Code",
    slug: "low-code-no-code",
    icon: "Workflow",
    color: "#4f46e5",
    count: 0,
    description: "Visual app builders, workflow canvases and no-code AI product tools.",
    popularTasks: ["Visual builders", "No-code apps", "Internal tools", "Rapid prototyping"]
  },
  {
    id: "spreadsheets-sql",
    name: "Spreadsheets & SQL",
    slug: "spreadsheets-sql",
    icon: "ChartNoAxesCombined",
    color: "#0284c7",
    count: 0,
    description: "AI formula generators, spreadsheet automation and natural-language SQL queries.",
    popularTasks: ["Excel formulas", "SQL generation", "Google Sheets AI", "Query optimization"]
  },
  {
    id: "logo-generator",
    name: "Logo Generator",
    slug: "logo-generator",
    icon: "Palette",
    color: "#ec4899",
    count: 0,
    description: "Generate brand logos, icons, wordmarks and vector identity concepts.",
    popularTasks: ["Brand logos", "Icon design", "Monograms", "Vector marks"]
  },
  {
    id: "anime-generator",
    name: "Anime & Cartoon Generator",
    slug: "anime-generator",
    icon: "Image",
    color: "#f43f5e",
    count: 0,
    description: "Create anime characters, stylized illustrations and cartoon portraits.",
    popularTasks: ["Anime art", "Character sheets", "Cartoon avatars", "Manga panels"]
  },
  {
    id: "face-swap",
    name: "AI Face Swap",
    slug: "face-swap",
    icon: "ScanFace",
    color: "#db2777",
    count: 0,
    description: "Face replacement and portrait styling for photos and creative media.",
    popularTasks: ["Portrait swaps", "Creative mockups", "Studio headshots", "Photo retouching"]
  },
  {
    id: "text-to-speech",
    name: "Text to Speech & Voice",
    slug: "text-to-speech",
    icon: "Mic2",
    color: "#f97316",
    count: 0,
    description: "Natural voice synthesis, narration, dubbing and voice cloning.",
    popularTasks: ["Voiceovers", "Narration", "Voice cloning", "Multilingual speech"]
  },
  {
    id: "video-editing",
    name: "Video Editing",
    slug: "video-editing",
    icon: "Video",
    color: "#e11d48",
    count: 0,
    description: "Automated cuts, captions, B-roll, background removal and timeline editing.",
    popularTasks: ["Auto captions", "Silence removal", "Clip repurposing", "Color & audio"]
  },
  {
    id: "personalized-videos",
    name: "Personalized Videos",
    slug: "personalized-videos",
    icon: "Video",
    color: "#be123c",
    count: 0,
    description: "Scale custom outreach and onboarding videos with AI avatars.",
    popularTasks: ["Sales outreach", "Custom onboarding", "Avatar videos", "Dynamic variables"]
  },
  {
    id: "video-enhancer",
    name: "Video Enhancer",
    slug: "video-enhancer",
    icon: "Video",
    color: "#fb7185",
    count: 0,
    description: "Upscale resolution, sharpen footage, stabilize and restore video quality.",
    popularTasks: ["4K upscaling", "Noise reduction", "Frame interpolation", "Restoration"]
  },
  {
    id: "real-estate",
    name: "Real Estate",
    slug: "real-estate",
    icon: "Compass",
    color: "#0d9488",
    count: 0,
    description: "Property descriptions, virtual staging, valuation and lead follow-up.",
    popularTasks: ["Virtual staging", "Listing copy", "Floor plans", "Lead qualification"]
  },
  {
    id: "sales-tools",
    name: "Sales & CRM",
    slug: "sales-tools",
    icon: "TrendingUp",
    color: "#16a34a",
    count: 0,
    description: "Lead enrichment, call coaching, pipeline automation and deal intelligence.",
    popularTasks: ["Lead scoring", "Call summaries", "CRM updates", "Sales playbooks"]
  },
  {
    id: "startup-tools",
    name: "Startup Tools",
    slug: "startup-tools",
    icon: "Sparkles",
    color: "#4f46e5",
    count: 0,
    description: "Idea validation, pitch decks, MVP planning and founder operations.",
    popularTasks: ["Idea validation", "Pitch decks", "Business plans", "Market sizing"]
  },
  {
    id: "resume-career",
    name: "Resume & Career",
    slug: "resume-career",
    icon: "UsersRound",
    color: "#2563eb",
    count: 0,
    description: "Resume builders, cover letters, interview prep and job-search assistants.",
    popularTasks: ["ATS resumes", "Cover letters", "Mock interviews", "LinkedIn optimization"]
  },
  {
    id: "fashion",
    name: "Fashion & Virtual Try-On",
    slug: "fashion",
    icon: "ShoppingBag",
    color: "#ec4899",
    count: 0,
    description: "Outfit styling, virtual try-on and apparel design generation.",
    popularTasks: ["Virtual try-on", "Outfit ideas", "Apparel mockups", "Lookbooks"]
  },
  {
    id: "travel",
    name: "Travel & Trip Planning",
    slug: "travel",
    icon: "Compass",
    color: "#0ea5e9",
    count: 0,
    description: "Custom itineraries, flight/hotel discovery and local travel guides.",
    popularTasks: ["Trip itineraries", "Destination guides", "Budget planning", "Packing lists"]
  },
  {
    id: "fitness-nutrition",
    name: "Fitness & Meal Planning",
    slug: "fitness-nutrition",
    icon: "HeartPulse",
    color: "#10b981",
    count: 0,
    description: "Workout routines, nutrition tracking and personalized meal plans.",
    popularTasks: ["Workout plans", "Meal prep", "Calorie tracking", "Habit coaching"]
  },
  {
    id: "gift-ideas",
    name: "Gift Ideas",
    slug: "gift-ideas",
    icon: "Heart",
    color: "#f43f5e",
    count: 0,
    description: "Personalized gift recommendations for occasions and interests.",
    popularTasks: ["Birthday gifts", "Custom recommendations", "Occasion ideas", "Wishlists"]
  },
  {
    id: "life-assistant",
    name: "Life & Personal Assistant",
    slug: "life-assistant",
    icon: "MessageSquare",
    color: "#8b5cf6",
    count: 0,
    description: "Daily scheduling, habit tracking, reminders and personal organization.",
    popularTasks: ["Daily planning", "Reminders", "Personal notes", "Goal tracking"]
  },
  {
    id: "fun-gaming",
    name: "Fun & Entertainment",
    slug: "fun-gaming",
    icon: "Gamepad2",
    color: "#f59e0b",
    count: 0,
    description: "Interactive stories, quizzes, memes and casual creative AI tools.",
    popularTasks: ["Interactive games", "Meme makers", "Trivia & quizzes", "Creative fun"]
  },
  {
    id: "resources-directories",
    name: "AI Resources & Communities",
    slug: "resources-directories",
    icon: "Layers",
    color: "#64748b",
    count: 0,
    description: "Curated AI datasets, open-source hubs, newsletters and learning resources.",
    popularTasks: ["Datasets", "Open-source models", "AI newsletters", "Tutorials"]
  },
  {
    id: "ai-voice-agents",
    name: "AI Voice Agents & Phone Bots",
    slug: "ai-voice-agents",
    icon: "Headphones",
    color: "#0ea5e9",
    count: 0,
    description: "Inbound and outbound AI calling agents for support, booking and lead qualification.",
    popularTasks: ["Phone support", "Appointment booking", "Outbound calls", "Call routing"]
  },
  {
    id: "rag-knowledge-bases",
    name: "RAG & Knowledge Bases",
    slug: "rag-knowledge-bases",
    icon: "Layers",
    color: "#6366f1",
    count: 0,
    description: "Chat with company docs, PDFs and internal wikis using retrieval-augmented generation.",
    popularTasks: ["Document Q&A", "Vector search", "Internal wikis", "Citation answers"]
  },
  {
    id: "local-open-source-ai",
    name: "Local & Open-Source AI",
    slug: "local-open-source-ai",
    icon: "Code",
    color: "#10b981",
    count: 0,
    description: "Run open-weight LLMs and image models privately on your own hardware or servers.",
    popularTasks: ["Offline LLMs", "Self-hosting", "Model quantization", "Private inference"]
  },
  {
    id: "mcp-integrations",
    name: "MCP Servers & Integrations",
    slug: "mcp-integrations",
    icon: "Workflow",
    color: "#4f46e5",
    count: 0,
    description: "Model Context Protocol connectors and tool bridges for autonomous AI assistants.",
    popularTasks: ["Tool connectors", "API bridges", "Agent context", "IDE integrations"]
  },
  {
    id: "ai-testing-qa",
    name: "AI Testing & QA",
    slug: "ai-testing-qa",
    icon: "ShieldCheck",
    color: "#0d9488",
    count: 0,
    description: "Automated end-to-end tests, visual regression checks and AI-powered bug detection.",
    popularTasks: ["E2E testing", "Bug detection", "Test generation", "Regression checks"]
  },
  {
    id: "ai-ugc-ad-creatives",
    name: "AI UGC & Ad Creatives",
    slug: "ai-ugc-ad-creatives",
    icon: "TrendingUp",
    color: "#ec4899",
    count: 0,
    description: "Generate UGC-style ad videos, hooks and high-converting creatives for social ads.",
    popularTasks: ["UGC videos", "Ad variations", "Hook testing", "Product demos"]
  },
  {
    id: "youtube-shorts-repurposing",
    name: "YouTube & Shorts Repurposing",
    slug: "youtube-shorts-repurposing",
    icon: "Video",
    color: "#ef4444",
    count: 0,
    description: "Turn long podcasts and videos into viral Shorts, Reels, clips and thumbnails.",
    popularTasks: ["Auto clipping", "Reels & Shorts", "Thumbnails", "YouTube titles"]
  },
  {
    id: "interior-architecture",
    name: "Interior & Architecture Design",
    slug: "interior-architecture",
    icon: "Palette",
    color: "#f59e0b",
    count: 0,
    description: "Room redesigns, virtual staging, floor plans and photorealistic architectural renders.",
    popularTasks: ["Room redesign", "3D renders", "Floor plans", "Exterior concepts"]
  },
  {
    id: "background-object-remover",
    name: "Background & Object Remover",
    slug: "background-object-remover",
    icon: "Image",
    color: "#db2777",
    count: 0,
    description: "Clean product cutouts, unwanted object removal and studio-ready photo cleanup.",
    popularTasks: ["Background removal", "Object eraser", "Product cutouts", "Photo cleanup"]
  },
  {
    id: "ai-chrome-extensions",
    name: "AI Chrome Extensions",
    slug: "ai-chrome-extensions",
    icon: "Compass",
    color: "#2563eb",
    count: 0,
    description: "In-browser AI copilots for summarizing pages, drafting replies and web workflows.",
    popularTasks: ["Page summary", "Email replies", "Sidebar chat", "Web scraping"]
  },
  {
    id: "academic-research",
    name: "Academic & Paper Research",
    slug: "academic-research",
    icon: "GraduationCap",
    color: "#7c3aed",
    count: 0,
    description: "Search peer-reviewed papers, extract citations and accelerate literature reviews.",
    popularTasks: ["Literature review", "Citation finder", "Paper summary", "Thesis research"]
  },
  {
    id: "project-management",
    name: "Project Management",
    slug: "project-management",
    icon: "UsersRound",
    color: "#0284c7",
    count: 0,
    description: "AI sprint planning, roadmap drafting, task breakdown and team status summaries.",
    popularTasks: ["Sprint planning", "Task breakdown", "Status updates", "Roadmap planning"]
  }
];

export const tasks = [
  {
    id: "full-stack-code",
    name: "Generate Full-Stack Code & UI",
    slug: "generate-full-stack-code",
    categorySlug: "coding-dev",
    toolCount: 38,
    icon: "Terminal",
    summary: "Write React, Node, Python, and SQL with conversational AI and agentic IDEs.",
    badge: "Popular"
  },
  {
    id: "seo-articles",
    name: "Write Long-Form SEO Articles",
    slug: "write-seo-articles",
    categorySlug: "content-writing",
    toolCount: 52,
    icon: "PenTool",
    summary: "Research keywords, structure outlines, and generate publication-ready articles.",
    badge: "High Intent"
  },
  {
    id: "product-photos",
    name: "Generate Photorealistic Product Images",
    slug: "generate-product-images",
    categorySlug: "image-design",
    toolCount: 41,
    icon: "Camera",
    summary: "Create studio-quality product showcases without expensive physical photography.",
    badge: "Trending"
  },
  {
    id: "voice-cloning",
    name: "Clone Voices & Generate Voiceovers",
    slug: "clone-voices-generate-voiceovers",
    categorySlug: "video-voice",
    toolCount: 29,
    icon: "Mic",
    summary: "Ultra-realistic synthetic human speech across 40+ languages with emotional range.",
    badge: "Creator Favorite"
  },
  {
    id: "deep-research",
    name: "Automate Deep Web Research",
    slug: "automate-deep-research",
    categorySlug: "productivity-search",
    toolCount: 34,
    icon: "Search",
    summary: "Synthesize hundreds of sources, academic papers, and live web datasets into reports.",
    badge: "Essential"
  },
  {
    id: "video-transcription",
    name: "Edit Video by Text & Generate Shorts",
    slug: "edit-video-generate-shorts",
    categorySlug: "video-voice",
    toolCount: 31,
    icon: "Scissors",
    summary: "Auto-detect viral moments, remove filler words, and export subtitles effortlessly.",
    badge: "Growth"
  }
];

export const tools = [
  {
    id: "chatgpt",
    name: "ChatGPT",
    tagline: "OpenAI's everyday AI assistant for writing, analysis, coding, search, and creative work",
    slug: "chatgpt",
    category: "Productivity & Research",
    categorySlug: "productivity-search",
    logo: "https://www.google.com/s2/favicons?domain=chatgpt.com&sz=128",
    screenshot: "/assets/tools/chatgpt-preview.jpg",
    rating: 4.9,
    reviewsCount: 1280,
    pricingType: "Freemium",
    startingPrice: "Free",
    freeTrial: true,
    verified: true,
    sponsored: false,
    trending: true,
    new: false,
    featured: true,
    tasks: ["Automate Deep Web Research", "Write Long-Form SEO Articles", "Generate Full-Stack Code & UI"],
    features: [
      "Conversational help for writing, planning, coding, and learning",
      "Analyze uploaded files and images",
      "Search the web with cited sources",
      "Voice conversations and image generation"
    ],
    bestFor: "People and teams who want one flexible assistant for everyday knowledge work",
    notIdealFor: "Workflows that require a self-hosted or offline model",
    websiteUrl: "https://chatgpt.com"
  },
  {
    id: "claude",
    name: "Claude",
    tagline: "Anthropic's thoughtful AI assistant for long-context writing, coding, and document analysis",
    shortDescription: "Claude is an AI assistant built by Anthropic for long-context reasoning, clean writing, complex coding, and deep document analysis across web, desktop, mobile, and API.",
    fullDescription: "Claude is Anthropic's flagship AI assistant designed for high-accuracy writing, software engineering, research synthesis, and multi-document analysis. With a large context window, Artifacts workspace for live code and document previews, Projects for persistent team knowledge, and strong instruction-following, Claude helps writers, analysts, founders, and developers produce reliable work with less editing.\n\n## What Makes Claude Stand Out?\n- **Long-Context Accuracy:** Upload lengthy PDFs, contracts, codebases, or research papers and ask nuanced follow-up questions with minimal drift.\n- **Artifacts & Coding:** Generate interactive React components, SVG diagrams, HTML prototypes, and full-stack code side by side in real time.\n- **Natural Tone & Safety:** Produces clear, structured prose without repetitive filler, backed by Anthropic's Constitutional AI principles.",
    slug: "claude",
    category: "Productivity, Research & Search",
    categorySlug: "productivity-search",
    relatedCategory: "coding-dev",
    industrySlug: "software-saas",
    logo: "https://www.google.com/s2/favicons?domain=claude.ai&sz=128",
    screenshot: "/assets/tools/claude-preview.jpg",
    rating: 4.8,
    reviewsCount: 940,
    pricingType: "Freemium",
    startingPrice: "Free ($20/mo Pro)",
    freeTrial: true,
    verified: true,
    sponsored: false,
    trending: true,
    new: false,
    featured: true,
    accessTags: ["Mobile App", "API", "No Signup Required"],
    tasks: [
      "Write Long-Form SEO Articles",
      "Generate Full-Stack Code & UI",
      "Automate Deep Web Research",
      "Summarize PDFs, Contracts & Reports"
    ],
    features: [
      "Large context window for analyzing long PDFs and codebases",
      "Clean, natural writing and structured editing",
      "Artifacts workspace for interactive code and previews",
      "Team collaboration and project knowledge bases"
    ],
    keyFeatures: [
      {
        title: "200K+ Token Context Window",
        description: "Analyze entire codebases, 100-page PDFs, financial reports, and transcripts in a single conversation."
      },
      {
        title: "Interactive Artifacts Workspace",
        description: "Preview live React UI, HTML pages, Mermaid diagrams, and structured documents beside your chat."
      },
      {
        title: "Claude Projects & Team Knowledge",
        description: "Store style guides, reference docs, and instructions in reusable workspaces for consistent output."
      },
      {
        title: "Developer API & Claude Code",
        description: "Integrate Sonnet, Opus, and Haiku models into apps or run agentic terminal coding workflows."
      }
    ],
    pros: [
      "Exceptionally natural, structured writing with minimal AI-sounding fluff",
      "Strong multi-file coding, debugging, and architectural reasoning",
      "Reliable recall across very long documents and PDFs",
      "Clean, distraction-free interface with live Artifacts preview"
    ],
    cons: [
      "No built-in native image or video generation",
      "Strict message usage caps during peak hours on the Free and Pro tiers",
      "Smaller third-party plugin ecosystem compared to ChatGPT GPTs"
    ],
    faqs: [
      {
        q: "Is Claude free to use?",
        a: "Yes. Claude offers a Free plan on claude.ai with daily message limits. Paid plans like Claude Pro ($20/mo) and Team unlock higher usage, Projects, and priority access."
      },
      {
        q: "What is Claude best used for?",
        a: "Claude excels at long-form writing, editing, summarizing large PDFs or contracts, coding with Artifacts, and complex analytical reasoning."
      },
      {
        q: "Does Claude have an API and mobile app?",
        a: "Yes. Anthropic provides official iOS and Android apps, a desktop app, and a developer API supporting Claude Sonnet, Opus, and Haiku models."
      },
      {
        q: "How does Claude compare to ChatGPT?",
        a: "Claude is widely preferred for natural writing tone, long-document comprehension, and clean code structure, while ChatGPT includes built-in image generation and voice/GPT store extras."
      }
    ],
    bestFor: "Writers, researchers, legal/ops teams, and developers working with long documents or complex codebases",
    notIdealFor: "Users needing built-in native image or video generation inside the same chat",
    metaTitle: "Claude Review (2026): Features, Pricing, Pros & Cons | Online AI Tools Directory",
    metaDescription: "Explore Claude by Anthropic — features, free & Pro pricing, Artifacts, long-context PDF analysis, pros, cons, and best alternatives.",
    metaKeywords: "Claude AI, Anthropic Claude, Claude Pro pricing, Claude review, best AI writing and coding assistant",
    socialLinks: {
      youtube: "https://www.youtube.com/@anthropic-ai",
      twitter: "https://x.com/AnthropicAI",
      linkedin: "https://www.linkedin.com/company/anthropicresearch/"
    },
    websiteUrl: "https://claude.ai"
  },
  {
    id: "cursor",
    name: "Cursor",
    tagline: "AI-first code editor built for multi-file refactoring, codebase chat, and fast shipping",
    shortDescription: "Cursor is an AI-native code editor built on VS Code that indexes your entire repository for multi-file editing, predictive Tab autocomplete, and agentic debugging.",
    fullDescription: "Cursor is an AI-first code editor designed to help software engineers write, refactor, and ship production code faster. Built on top of VS Code, it imports your existing extensions, themes, and keybindings in one click while adding deep codebase indexing, multi-file Agent/Composer edits, and predictive Tab completions.\n\n## Why Developers Choose Cursor\n- **Codebase-Aware Intelligence:** Ask questions or request changes across your entire repository instead of copying and pasting snippets into a browser chat.\n- **Multi-File Edits & Diffs:** Plan features, update multiple files simultaneously, and review clean inline diffs before accepting.\n- **Model Flexibility:** Switch seamlessly between frontier coding models from Anthropic, OpenAI, and Google depending on the task.",
    slug: "cursor",
    category: "Coding & Developer Tools",
    categorySlug: "coding-dev",
    relatedCategory: "automation-ai-agents",
    industrySlug: "software-saas",
    logo: "https://www.google.com/s2/favicons?domain=cursor.com&sz=128",
    screenshot: "/assets/tools/cursor-preview.svg",
    rating: 4.9,
    reviewsCount: 780,
    pricingType: "Freemium",
    startingPrice: "Free ($20/mo Pro)",
    freeTrial: true,
    verified: true,
    sponsored: false,
    trending: true,
    new: true,
    featured: true,
    accessTags: ["Browser Extension", "API"],
    tasks: [
      "Generate Full-Stack Code & UI",
      "Multi-File Refactoring & Bug Fixing",
      "Automated Codebase Q&A & Docs"
    ],
    features: [
      "Whole-repository indexing and context-aware answers",
      "Multi-file Composer edits with diff previews",
      "Predictive Tab autocomplete across files",
      "Switch between leading frontier coding models"
    ],
    keyFeatures: [
      {
        title: "Agent & Multi-File Composer",
        description: "Describe a feature or bug fix in plain English and let Cursor edit multiple files, run terminal commands, and iterate on errors."
      },
      {
        title: "Predictive Cursor Tab",
        description: "Smart autocomplete that predicts your next edit and cursor jump across lines and imports, not just single-line completions."
      },
      {
        title: "Full Repository Indexing & @Mentions",
        description: "Reference specific files, folders, docs, or git diffs with @ symbols for grounded, accurate code generation."
      },
      {
        title: "VS Code Compatible & Privacy Mode",
        description: "Keep all your VS Code extensions and settings while enabling Privacy Mode so code is never stored or trained on."
      }
    ],
    pros: [
      "Fastest multi-file editing and refactoring workflow for modern codebases",
      "Seamless migration from VS Code with full extension compatibility",
      "Choose from multiple frontier AI models inside one editor",
      "Privacy Mode option for teams with strict code security requirements"
    ],
    cons: [
      "Fast premium model requests can run out quickly during heavy agent sessions",
      "Requires desktop IDE installation (no standalone browser-only editor)",
      "Large refactors still need careful developer diff review"
    ],
    faqs: [
      {
        q: "Is Cursor free to use?",
        a: "Yes. Cursor includes a Hobby free tier with a 2-week Pro trial and limited completions. Cursor Pro ($20/mo) and Business ($40/user/mo) unlock higher usage and team controls."
      },
      {
        q: "Can I use my VS Code extensions in Cursor?",
        a: "Yes. Cursor is built on VS Code and lets you import your existing extensions, themes, and keyboard shortcuts automatically on setup."
      },
      {
        q: "Which AI models does Cursor support?",
        a: "Cursor supports multiple frontier coding models including Anthropic Claude, OpenAI GPT models, and Gemini, allowing you to switch models per task."
      },
      {
        q: "Is Cursor safe for proprietary company code?",
        a: "Cursor offers a Privacy Mode where none of your code is stored on servers or used for model training, alongside SOC 2 certification on Business plans."
      }
    ],
    bestFor: "Software engineers, full-stack developers, and startup teams shipping production codebases",
    notIdealFor: "Teams strictly locked into JetBrains, Xcode, or non-VS Code desktop IDEs",
    metaTitle: "Cursor AI Review (2026): Features, Pricing, Pros & Cons | Online AI Tools Directory",
    metaDescription: "Explore Cursor AI code editor — features, free & Pro pricing, multi-file Agent edits, Tab autocomplete, pros, cons, and alternatives.",
    metaKeywords: "Cursor AI, Cursor IDE, Cursor Pro pricing, AI code editor, Cursor vs Copilot",
    socialLinks: {
      youtube: "https://www.youtube.com/@cursor_ai",
      twitter: "https://x.com/cursor_ai",
      linkedin: "https://www.linkedin.com/company/cursor-ai/"
    },
    websiteUrl: "https://cursor.com"
  }
];

export const comparisons = [
  {
    id: "chatgpt-vs-claude",
    slug: "chatgpt-vs-claude",
    toolA: "ChatGPT (GPT-4o)",
    toolB: "Claude",
    toolASlug: "chatgpt",
    toolBSlug: "claude",
    category: "LLM & Assistants",
    summary: "Compare two leading general-purpose AI assistants for writing, research, file analysis, coding, and everyday knowledge work.",
    badge: "Most Compared"
  },
  {
    id: "cursor-vs-copilot",
    slug: "cursor-vs-github-copilot",
    toolA: "Cursor",
    toolB: "GitHub Copilot",
    toolASlug: "cursor",
    toolBSlug: "github-copilot",
    category: "Coding & Development",
    summary: "Cursor provides holistic whole-codebase awareness and multi-file edits; Copilot offers native enterprise compliance inside VS Code.",
    badge: "Developer Trending"
  },
  {
    id: "midjourney-vs-flux",
    slug: "midjourney-vs-flux-1",
    toolA: "Midjourney v6",
    toolB: "Flux.1",
    toolASlug: "midjourney",
    toolBSlug: "flux-1",
    category: "Image & Design",
    summary: "Flux.1 has remarkable prompt adherence and text spelling; Midjourney offers richer painterly aesthetics and community upscaling.",
    badge: "Hot Match"
  },
  {
    id: "elevenlabs-vs-descript",
    slug: "elevenlabs-vs-descript",
    toolA: "ElevenLabs",
    toolB: "Descript",
    toolASlug: "elevenlabs",
    toolBSlug: "descript",
    category: "Audio & Voice",
    summary: "ElevenLabs is the undisputed leader for synthetic voice cloning; Descript is the best all-in-one text-based audio/video editor.",
    badge: "Creator Stack"
  }
];

export const deals = [
  {
    id: "deal-cursor",
    toolName: "Cursor Pro",
    discount: "20% OFF",
    code: "AIDIRECTORY20",
    type: "Annual Discount",
    expiry: "Active",
    verified: true,
    toolSlug: "cursor",
    description: "Get 20% off your first year of Cursor Pro for unlimited Claude 3.5 and GPT-4o usage."
  },
  {
    id: "deal-elevenlabs",
    toolName: "ElevenLabs Creator",
    discount: "50% OFF",
    code: "ELEVATEDAI",
    type: "First Month",
    expiry: "Limited Slots",
    verified: true,
    toolSlug: "elevenlabs",
    description: "50% discount on Creator Plan with 100,000 characters and commercial rights."
  },
  {
    id: "deal-descript",
    toolName: "Descript Creator",
    discount: "14-Day Pro Trial",
    code: "TRYDESCRIPT",
    type: "Extended Trial",
    expiry: "Verified Deal",
    verified: true,
    toolSlug: "descript",
    description: "Unlock full Underlord AI features and Studio Sound without watermarks for 14 days."
  }
];

export const founderPricingPlans = [
  {
    id: "fast-track",
    name: "Fast Track Review",
    price: "$19",
    period: "One-time fee",
    description: "Expedited editorial review and enhanced listing within 48 hours.",
    features: [
      "Guaranteed review within 48 hours",
      "Enhanced tool profile with custom FAQ",
      "Direct 'Visit Website' do-follow badge",
      "Screenshots & product demo video embed",
      "Founder Q&A section enabled"
    ],
    cta: "Get Fast Track",
    popular: false,
    badge: "Fast 48h"
  },
  {
    id: "pro-launch",
    name: "Pro Launch Package",
    price: "$59",
    period: "One-time package",
    description: "7-day featured spotlight across homepage, category hubs, and weekly dispatch.",
    features: [
      "Everything in Fast Track",
      "7 Days featured spot on Homepage & Category",
      "Featured badge in 'Newly Launched' & 'Trending'",
      "Dedicated feature in weekly AI Newsletter",
      "Founder launch analytics tracking dashboard"
    ],
    cta: "Choose Pro Launch",
    popular: true,
    badge: "Most Popular"
  },
  {
    id: "growth-campaign",
    name: "Growth Package",
    price: "$119",
    period: "One-time campaign",
    description: "Deep distribution across comparison matrices, alternatives, and editorial guide.",
    features: [
      "Everything in Pro Launch",
      "Guaranteed placement in top 3 Alternatives pages",
      "Comparison matrix inclusion against top competitors",
      "Custom editorial review article highlight",
      "Social blast across official directory channels"
    ],
    cta: "Scale with Growth",
    popular: false,
    badge: "Growth"
  },
  {
    id: "launch-max",
    name: "Launch Max",
    price: "$299+",
    period: "Multi-channel campaign",
    description: "Product launch campaign with a custom demo review and newsletter placement.",
    features: [
      "Everything in Growth Package",
      "Exclusive Category Top Sponsor banner for 30 days",
      "Dedicated solo email blast to all subscribers",
      "Hands-on video teardown produced by editorial team",
      "Priority verified partner badge & direct lead access"
    ],
    cta: "Contact Launch Team",
    popular: false,
    badge: "Custom"
  },
  {
    id: "founder-pro-monthly",
    name: "Founder Pro",
    price: "$29",
    period: "per month",
    description: "Continuous organic visibility, live analytics, deal promotions, and listing updates.",
    features: [
      "Live listing telemetry (clicks, saves, comparisons)",
      "Publish unlimited deals & discount coupon codes",
      "Monthly changelog updates promoted to followers",
      "Priority founder support & badge verification",
      "Cancel or pause anytime"
    ],
    cta: "Start Monthly Pro",
    popular: false,
    badge: "Monthly Retention"
  }
];
