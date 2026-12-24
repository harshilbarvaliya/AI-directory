const MIGRATION_ID = 'seed_video_tools_v1';

const VIDEO_TOOLS = [
  {
    toolId: 'runway',
    name: 'Runway',
    tagline: 'AI video generation, image-to-video, and browser-based creative editing',
    shortDescription:
      'Runway combines generative text-to-video and image-to-video models with browser-based masking, motion brush, and cleanup tools for filmmakers and creative teams.',
    fullDescription:
      'Runway is built for creators, editors, and production studios that want generative video clips alongside practical post-production controls. Instead of treating AI video as a one-click novelty, it pairs text-to-video and image-to-video generation with camera movement controls, motion brushes, background removal, and timeline editing inside the browser.\n\nIn day-to-day production, teams typically use Runway to prototype visual concepts, extend B-roll, turn static product stills into subtle motion shots, or clean up footage without exporting between multiple desktop apps. Output quality still depends heavily on clear framing prompts and reference images, and longer sequences usually require generating short shots and assembling them in an editor. Visit runwayml.com/pricing to confirm current credit allocations and commercial usage terms before committing to a team seat.',
    metaTitle: 'Runway Review, Features & Pricing — Online AI Tools Directory',
    metaDescription:
      'Explore Runway for text-to-video, image-to-video, and AI video editing. Review key capabilities, practical trade-offs, and official pricing details.',
    websiteUrl: 'https://runwayml.com',
    pricingUrl: 'https://runwayml.com/pricing',
    domain: 'runwayml.com',
    pricing: 'Freemium',
    startingPrice: 'Free / Paid plans (see runwayml.com/pricing)',
    relatedCategory: 'video-editing',
    industrySlug: 'media-creators',
    featured: true,
    subcategories: ['Text to Video', 'Image to Video', 'Video Editing'],
    keyFeatures: [
      'Text-to-video and image-to-video generation',
      'Camera motion and Motion Brush controls',
      'Browser-based rotoscoping, inpainting, and background removal',
      'Multi-track web timeline for assembling short AI clips',
    ],
    pros: [
      'Combines generative video models with practical editing and cleanup utilities in one workspace',
      'Good granular control over camera direction and localized motion compared with basic prompt-only tools',
      'Runs in the browser without requiring a high-end local GPU',
    ],
    cons: [
      'Credit-based generation can run out quickly when iterating on complex shots',
      'Multi-second clips still require careful prompt tuning to avoid motion artifacts',
    ],
    faqs: [
      {
        q: 'What is Runway best used for?',
        a: 'It works best for short generative B-roll, animating still concept art or product shots, and quick browser-based video cleanup tasks.',
      },
      {
        q: 'Does Runway offer a free plan?',
        a: 'Yes, Runway offers a free entry tier with limited credits alongside paid monthly plans. Check runwayml.com/pricing for current credit limits and watermark rules.',
      },
    ],
    bestFor: ['Filmmakers and motion designers prototyping scenes', 'Creative agencies producing short social or concept clips'],
    notIdealFor: ['Long-form narrative editing that needs heavy local NLE performance', 'Teams expecting zero-iteration one-click full movies'],
  },
  {
    toolId: 'kling-ai',
    name: 'Kling AI',
    tagline: 'Text-to-video, image-to-video, and lip-sync generation with fluid motion',
    shortDescription:
      'Kling AI generates realistic text-to-video and image-to-video clips with strong subject consistency, physics-aware movement, and built-in lip sync.',
    fullDescription:
      'Kling AI focuses on generating smooth, physically plausible motion from text prompts and reference images. Creators often reach for it when a shot requires natural human movement, expressive facial motion, or lip-syncing dialogue onto a generated character without jarring frame-to-frame distortion.\n\nIts workflow centers on choosing aspect ratios, motion intensity, and start/end keyframes so the clip stays anchored to your composition. Because queue times and credit rules vary across free and paid tiers inside the app, it is smart to test a few short reference shots first before relying on it for tight client deadlines.',
    metaTitle: 'Kling AI Review, Features & Workflows — Online AI Tools Directory',
    metaDescription:
      'Learn how Kling AI handles text-to-video, image-to-video, and AI lip sync. Compare strengths, limitations, and best-fit creative use cases.',
    websiteUrl: 'https://klingai.com',
    pricingUrl: '',
    domain: 'klingai.com',
    pricing: 'Freemium',
    startingPrice: 'Free / Paid plans (see klingai.com)',
    relatedCategory: 'video-editing',
    industrySlug: 'media-creators',
    featured: false,
    subcategories: ['Text to Video', 'Image to Video', 'Lip Sync'],
    keyFeatures: [
      'Text-to-video and image-to-video generation',
      'Start and end frame conditioning for controlled transitions',
      'Built-in character lip sync from audio clips',
      'Camera movement presets and aspect-ratio controls',
    ],
    pros: [
      'Handles human motion and fabric or object physics more naturally than many older generators',
      'Keyframe start/end anchoring helps keep shots predictable',
      'Built-in lip sync saves round-trips to separate avatar tools',
    ],
    cons: [
      'Render queues on free tiers can slow down during peak traffic',
      'Complex multi-character scenes still take several retries to get clean hands and expressions',
    ],
    faqs: [
      {
        q: 'Can Kling AI animate an existing image?',
        a: 'Yes. You can upload a starting image (and optionally an ending frame) to guide how the scene moves.',
      },
      {
        q: 'Does Kling AI support lip sync?',
        a: 'Yes, it includes lip-sync tools to match character mouth movements to uploaded voice or dialogue audio.',
      },
    ],
    bestFor: ['Visual storytellers testing character motion and lip sync', 'Social creators turning still illustrations or photos into short clips'],
    notIdealFor: ['Teams needing strict enterprise compliance documentation upfront', 'Full timeline video editing with multi-track audio'],
  },
  {
    toolId: 'luma-dream-machine',
    name: 'Luma Dream Machine',
    tagline: 'Fast text-to-video and image-to-video generation with keyframe control',
    shortDescription:
      'Luma Dream Machine turns text prompts and reference images into smooth, cinematic video clips with camera-angle presets and start/end keyframe interpolation.',
    fullDescription:
      'Luma Dream Machine is built around speed and visual coherence for short generative shots. You can feed it a plain text description, a single reference image, or both a first and last frame to bridge two compositions smoothly.\n\nCreators use it heavily for concept visualization, product mood reels, and social hooks where camera pans or dolly moves bring static artwork to life. Like any generative video model, it shines on 5-second visual beats rather than long continuous takes, so checking lumalabs.ai/pricing for resolution caps and commercial licensing is worthwhile before scaling up.',
    metaTitle: 'Luma Dream Machine Review & Pricing — Online AI Tools Directory',
    metaDescription:
      'Review Luma Dream Machine for text-to-video, image-to-video, and keyframe video generation. See strengths, trade-offs, and pricing link.',
    websiteUrl: 'https://lumalabs.ai',
    pricingUrl: 'https://lumalabs.ai/pricing',
    domain: 'lumalabs.ai',
    pricing: 'Freemium',
    startingPrice: 'Free / Paid plans (see lumalabs.ai/pricing)',
    relatedCategory: 'video-editing',
    industrySlug: 'media-creators',
    featured: false,
    subcategories: ['Text to Video', 'Image to Video', 'Video Generation'],
    keyFeatures: [
      'Text-to-video and image-to-video generation',
      'First-frame and last-frame keyframe interpolation',
      'Natural-language camera motion prompts',
      'Fast preview generation for visual brainstorming',
    ],
    pros: [
      'Smooth camera pans and natural lighting transitions on landscape and product shots',
      'Keyframe bridging makes before-and-after or morph transitions easy to stage',
      'Clean web interface that is approachable for non-technical creators',
    ],
    cons: [
      'Fast-moving action scenes can introduce subtle warping',
      'Higher-volume commercial use requires paid tiers',
    ],
    faqs: [
      {
        q: 'What makes Luma Dream Machine useful for designers?',
        a: 'Its start-and-end keyframe support lets designers animate directly between two approved concept frames instead of guessing from text alone.',
      },
      {
        q: 'Where can I check Luma Dream Machine pricing?',
        a: 'Current plans, credit allowances, and commercial rights are listed at lumalabs.ai/pricing.',
      },
    ],
    bestFor: ['Designers animating moodboards and concept frames', 'Marketers creating short atmospheric B-roll'],
    notIdealFor: ['Talking-head presenter videos with long scripts', 'Precision frame-by-frame compositing'],
  },
  {
    toolId: 'heygen',
    name: 'HeyGen',
    tagline: 'AI avatar presenter videos and multi-language video translation',
    shortDescription:
      'HeyGen turns written scripts into spokesperson videos using realistic AI avatars and translates existing videos into new languages with matched voice and lip sync.',
    fullDescription:
      'HeyGen is designed for marketing, sales, and enablement teams that need presenter-led videos without booking a studio every time a script changes. You can pick from stock presenters or create a custom digital twin, type a script, and render a clean talking-head video.\n\nWhere HeyGen stands out in practice is video translation: teams upload an existing product walkthrough or founder update and localize both voice and mouth movement into dozens of languages. Before rolling it out across paid campaigns, review heygen.com/pricing to confirm minute limits, custom avatar slots, and resolution tiers.',
    metaTitle: 'HeyGen Review, AI Avatars & Pricing — Online AI Tools Directory',
    metaDescription:
      'See how HeyGen works for AI avatar videos, voice cloning, and multi-language video translation. Includes pros, cons, and pricing link.',
    websiteUrl: 'https://www.heygen.com',
    pricingUrl: 'https://www.heygen.com/pricing',
    domain: 'heygen.com',
    pricing: 'Freemium',
    startingPrice: 'Free / Paid plans (see heygen.com/pricing)',
    relatedCategory: 'personalized-videos',
    industrySlug: 'marketing-advertising',
    featured: true,
    subcategories: ['AI Avatars', 'Video Translation', 'Marketing Videos'],
    keyFeatures: [
      'Stock and custom AI presenter avatars',
      'One-click video translation with voice and lip-sync matching',
      'Script-to-video editor with slide and screen overlays',
      'API and batch personalization workflows for outreach',
    ],
    pros: [
      'Very strong lip-sync realism for talking-head product explainers and localized clips',
      'Saves significant reshoot time when scripts or pricing details change',
      'Easy template editor for marketers who do not use Premiere or After Effects',
    ],
    cons: [
      'Long monologues can still feel slightly rehearsed compared with real human camera presence',
      'Higher video minute quotas and 4K/custom avatar features sit on higher plans',
    ],
    faqs: [
      {
        q: 'Can HeyGen translate an existing video I already filmed?',
        a: 'Yes. Its Video Translate workflow dubs your audio into another language while adjusting lip movements to match.',
      },
      {
        q: 'Is HeyGen free to test?',
        a: 'HeyGen provides a limited free tier so you can test avatars and rendering before upgrading on heygen.com/pricing.',
      },
    ],
    bestFor: ['Growth and marketing teams localizing product videos', 'Founders and sales teams recording repeatable explainer updates'],
    notIdealFor: ['Cinematic storytelling or complex multi-angle filmmaking', 'Teams wanting raw frame-level NLE timeline control'],
  },
  {
    toolId: 'synthesia',
    name: 'Synthesia',
    tagline: 'Enterprise AI avatar videos for training, onboarding, and documentation',
    shortDescription:
      'Synthesia helps L&D, HR, and product teams turn text scripts and slide decks into structured presenter-led training videos in over 100 languages.',
    fullDescription:
      'Synthesia is built primarily for internal communications, customer education, and corporate training rather than social entertainment. Instead of filming a subject-matter expert every time a policy or software UI updates, teams write slides and scripts inside Synthesia and update individual scenes in minutes.\n\nIt pairs a large library of studio-lit AI avatars with screen-recording blocks, brand kits, captions, and team review links. Because seat counts, minute allowances, and custom avatar options differ between starter and enterprise tiers, check synthesia.io/pricing when budgeting for a department rollout.',
    metaTitle: 'Synthesia Review, Training Videos & Pricing — Online AI Tools Directory',
    metaDescription:
      'Explore Synthesia for AI avatars, corporate training videos, and multilingual documentation. Review pros, cons, and official pricing.',
    websiteUrl: 'https://www.synthesia.io',
    pricingUrl: 'https://www.synthesia.io/pricing',
    domain: 'synthesia.io',
    pricing: 'Freemium',
    startingPrice: 'Free / Paid plans (see synthesia.io/pricing)',
    relatedCategory: 'personalized-videos',
    industrySlug: 'education-edtech',
    featured: false,
    subcategories: ['AI Avatars', 'Training Videos', 'Text to Video'],
    keyFeatures: [
      'Studio-style AI avatars with natural gestures and voiceovers',
      'Slide-based script editor with brand kits and screen overlays',
      'Multi-language dubbing and closed captions for global teams',
      'Team collaboration, comments, and SCORM-friendly training exports',
    ],
    pros: [
      'Makes updating outdated onboarding or compliance videos fast and inexpensive',
      'Strong security, brand governance, and team collaboration tools',
      'Consistent audio and lighting across every module in a course',
    ],
    cons: [
      'Less suited for fast-paced social media edits or stylized motion graphics',
      'Some advanced governance and custom avatar options require higher-tier plans',
    ],
    faqs: [
      {
        q: 'Who gets the most value from Synthesia?',
        a: 'Learning & Development, HR, and customer-success teams that maintain large libraries of how-to and onboarding videos.',
      },
      {
        q: 'Can I update a single sentence without re-recording?',
        a: 'Yes. You simply edit the script text on that slide and re-render the video.',
      },
    ],
    bestFor: ['Corporate training, HR onboarding, and SaaS help centers', 'Global teams publishing documentation in multiple languages'],
    notIdealFor: ['Short-form TikTok/Reels creators', 'Narrative film or character animation projects'],
  },
  {
    toolId: 'descript',
    name: 'Descript',
    tagline: 'Edit video and podcasts like a text document with AI audio cleanup',
    shortDescription:
      'Descript transcribes your recordings automatically so you can cut video by deleting words, remove filler words in one click, and polish audio with Studio Sound.',
    fullDescription:
      'Descript flips traditional timeline editing on its head by letting you edit video and podcasts through an editable transcript. Delete a rambling sentence or "um" from the text, and the corresponding video and audio cuts happen automatically.\n\nBeyond text-based cutting, creators rely on Descript for Studio Sound noise removal, Eye Contact correction, automatic captions, and quick social clip exports. While heavy color grading or complex motion compositing still belong in dedicated NLEs, Descript dramatically speeds up rough cuts for podcasters, YouTubers, and educators. Check descript.com/pricing for current transcription-hour and export limits.',
    metaTitle: 'Descript Review, Transcript Editing & Pricing — Online AI Tools Directory',
    metaDescription:
      'See how Descript turns video editing into document editing with transcript cuts, filler-word removal, and AI audio cleanup.',
    websiteUrl: 'https://www.descript.com',
    pricingUrl: 'https://www.descript.com/pricing',
    domain: 'descript.com',
    pricing: 'Freemium',
    startingPrice: 'Free / Paid plans (see descript.com/pricing)',
    relatedCategory: 'video-editing',
    industrySlug: 'media-creators',
    featured: true,
    subcategories: ['Video Editing', 'Transcript Editing', 'Subtitles & Captions'],
    keyFeatures: [
      'Document-style transcript editing synced to video and audio',
      'One-click filler word and silence removal',
      'Studio Sound AI voice isolation and room-echo cleanup',
      'Automatic burned-in subtitles, screen recording, and Overdub voice fixes',
    ],
    pros: [
      'Cuts rough-cut editing time dramatically for talking-head, interview, and podcast recordings',
      'Studio Sound rescues noisy mic recordings surprisingly well',
      'Built-in screen recorder and caption templates simplify tutorials',
    ],
    cons: [
      'Not a replacement for Premiere Pro or DaVinci Resolve on complex multi-layer VFX or color work',
      'Heavy projects can feel sluggish if your internet connection is unstable',
    ],
    faqs: [
      {
        q: 'Can I still use a traditional timeline in Descript?',
        a: 'Yes. Descript combines its text transcript view with a visual timeline for fine-tuning fades, B-roll, and overlays.',
      },
      {
        q: 'Does Descript have a free plan?',
        a: 'Yes, there is a free plan with limited monthly transcription hours. Full export and AI limits are listed at descript.com/pricing.',
      },
    ],
    bestFor: ['Podcasters, YouTubers, and course creators editing spoken-word video', 'Teams turning webinars and interviews into captioned clips'],
    notIdealFor: ['High-end cinema colorists and 3D VFX compositors', 'Offline-only editing workflows'],
  },
  {
    toolId: 'capcut',
    name: 'CapCut',
    tagline: 'All-in-one short-form video editor with auto-captions and AI effects',
    shortDescription:
      'CapCut pairs an approachable mobile, desktop, and web video editor with fast auto-captions, background removal, templates, and AI-powered social effects.',
    fullDescription:
      'CapCut has become a go-to editor for short-form creators, social media managers, and small brands producing Reels, TikToks, and YouTube Shorts. It combines multi-track timeline editing with automated captions, smart cutouts, beat-syncing, and trending transition templates across web, desktop, and mobile.\n\nIts biggest strength is turnaround speed: you can drop raw phone footage in, generate styled subtitles in seconds, remove backgrounds without a green screen, and export vertical 9:16 cuts ready to post. Some templates, cloud storage, and AI tools require a Pro subscription, so verify current regional pricing at capcut.com/pricing.',
    metaTitle: 'CapCut Review, Auto-Captions & Pricing — Online AI Tools Directory',
    metaDescription:
      'Explore CapCut for short-form video editing, auto-captions, and AI effects on web, desktop, and mobile. Includes pros, cons, and pricing link.',
    websiteUrl: 'https://www.capcut.com',
    pricingUrl: 'https://www.capcut.com/pricing',
    domain: 'capcut.com',
    pricing: 'Freemium',
    startingPrice: 'Free / Pro plans (see capcut.com/pricing)',
    relatedCategory: 'video-editing',
    industrySlug: 'media-creators',
    featured: false,
    subcategories: ['Video Editing', 'Short-Form Video', 'Subtitles & Captions'],
    keyFeatures: [
      'Cross-platform editing on web, Windows/Mac, iOS, and Android',
      'Accurate auto-captions with customizable kinetic text styles',
      'AI background removal, retouching, and noise reduction',
      'Ready-made templates and audio beat markers for vertical video',
    ],
    pros: [
      'Very fast learning curve for creators moving from phone editing to desktop',
      'Auto-captions and text animations save hours on Reels and Shorts',
      'Generous free editing toolkit for casual and solo creators',
    ],
    cons: [
      'More effects and export options have moved behind CapCut Pro over time',
      'Commercial music licensing rules vary depending on platform and account type',
    ],
    faqs: [
      {
        q: 'Is CapCut only for mobile phones?',
        a: 'No. CapCut offers full desktop apps for Windows and macOS as well as a browser editor alongside its mobile apps.',
      },
      {
        q: 'Can CapCut generate subtitles automatically?',
        a: 'Yes, its Auto Captions tool transcribes spoken audio and styles timed captions on your timeline.',
      },
    ],
    bestFor: ['TikTok, Reels, and YouTube Shorts creators', 'Social media managers needing fast branded captions and cuts'],
    notIdealFor: ['Broadcast or cinema post-production pipelines', 'Teams needing strict open-source or offline enterprise compliance'],
  },
  {
    toolId: 'opusclip',
    name: 'OpusClip',
    tagline: 'Turn long podcasts and webinars into captioned vertical short clips',
    shortDescription:
      'OpusClip analyzes long talking-head videos, identifies high-hook moments, reframes speakers into 9:16 vertical format, and adds dynamic captions automatically.',
    fullDescription:
      'OpusClip solves a specific, time-consuming bottleneck: turning one-hour podcasts, interviews, or webinars into a week of vertical short-form clips. Paste a YouTube link or upload a recording, and it scores candidate segments for hook strength, centers the active speaker with AI reframing, and renders animated subtitles.\n\nIn practice, creators still review and trim the suggested start and end points so punchlines land cleanly, but starting from 10 pre-cut captioned candidates beats scrubbing an hour-long timeline from scratch. Check opus.pro/pricing to see monthly processing minutes, watermark removal, and team workspace limits.',
    metaTitle: 'OpusClip Review, Video Repurposing & Pricing — Online AI Tools Directory',
    metaDescription:
      'Discover how OpusClip repurposes long videos into vertical Shorts and Reels with AI reframing and captions. See pros, cons, and pricing.',
    websiteUrl: 'https://www.opus.pro',
    pricingUrl: 'https://www.opus.pro/pricing',
    domain: 'opus.pro',
    pricing: 'Freemium',
    startingPrice: 'Free / Paid plans (see opus.pro/pricing)',
    relatedCategory: 'youtube-shorts-repurposing',
    industrySlug: 'media-creators',
    featured: false,
    subcategories: ['Video Repurposing', 'Short-Form Video', 'Subtitles & Captions'],
    keyFeatures: [
      'AI clip curation that finds standalone highlights in long videos',
      'Active-speaker auto-reframing for 9:16 vertical feeds',
      'Animated word-by-word captions and brand templates',
      'Direct scheduling and XML/timeline export options on higher tiers',
    ],
    pros: [
      'Turns long podcasts, streams, and webinars into ready-to-review Shorts in minutes',
      'Speaker tracking handles two-person interviews well without manual keyframing',
      'Built-in caption presets look clean right out of the box',
    ],
    cons: [
      'Automated hook scores do not replace human editorial judgment on nuance or humor',
      'Free tier exports carry watermarks and tighter processing minute caps',
    ],
    faqs: [
      {
        q: 'What types of videos work best with OpusClip?',
        a: 'Spoken-word content such as podcasts, interviews, webinars, sermons, and commentary videos give the best clip suggestions.',
      },
      {
        q: 'Can I edit the captions and crop after AI generates the clips?',
        a: 'Yes, OpusClip includes an editor to tweak transcript text, caption styling, and framing before exporting.',
      },
    ],
    bestFor: ['Podcasters and creators scaling short-form distribution', 'B2B marketing teams repurposing webinars and founder interviews'],
    notIdealFor: ['Music videos or silent B-roll montages without speech', 'Custom frame-by-frame motion design'],
  },
  {
    toolId: 'invideo-ai',
    name: 'InVideo AI',
    tagline: 'Prompt-to-video scriptwriting, voiceover, and stock-backed marketing clips',
    shortDescription:
      'InVideo AI generates full draft videos from a topic prompt—writing the script, adding voiceover, selecting stock or AI visuals, and assembling scenes you can edit with text commands.',
    fullDescription:
      'InVideo AI targets marketers, faceless YouTube channels, and small businesses that want to go from a brief topic idea to a narrated draft video quickly. Instead of building a timeline clip by clip, you describe the topic, target audience, and tone, and InVideo AI drafts the script, records an AI voiceover, pairs scenes with stock or generated media, and layers captions.\n\nIts prompt-based revision box lets you say things like "make the intro punchier" or "swap the second clip" before exporting. Because stock library access, generative minutes, and watermark removal depend on your plan tier, review invideo.io/pricing before publishing client work.',
    metaTitle: 'InVideo AI Review, Marketing Videos & Pricing — Online AI Tools Directory',
    metaDescription:
      'See how InVideo AI turns text prompts into scripted, voiced marketing and short-form videos. Review key features, pros, cons, and pricing.',
    websiteUrl: 'https://invideo.io',
    pricingUrl: 'https://invideo.io/pricing',
    domain: 'invideo.io',
    pricing: 'Freemium',
    startingPrice: 'Free / Paid plans (see invideo.io/pricing)',
    relatedCategory: 'marketing-seo',
    industrySlug: 'marketing-advertising',
    featured: false,
    subcategories: ['Marketing Videos', 'Text to Video', 'Short-Form Video'],
    keyFeatures: [
      'Prompt-to-video script, voiceover, and scene assembly',
      'Natural-language edit commands to adjust tone, pacing, or clips',
      'Integrated stock media library and AI voice cloning',
      'Support for both widescreen explainers and vertical social formats',
    ],
    pros: [
      'Produces a complete narrated first draft in minutes from a short brief',
      'Text-command editing lowers the barrier for non-editors',
      'Useful for quick listicles, ad concepts, and explainer drafts',
    ],
    cons: [
      'Stock-heavy drafts can feel generic unless you swap in custom brand footage',
      'Free exports include watermarks and tighter AI generation limits',
    ],
    faqs: [
      {
        q: 'Can I replace the stock clips InVideo AI picks?',
        a: 'Yes. You can swap individual scenes with other stock footage or upload your own product clips and logos.',
      },
      {
        q: 'Is InVideo AI free?',
        a: 'It offers a free tier to test generation, while watermark-free exports and higher AI minute quotas require a paid plan at invideo.io/pricing.',
      },
    ],
    bestFor: ['Small businesses and marketers testing ad and explainer concepts', 'Faceless educational or social video channels'],
    notIdealFor: ['Custom brand films requiring original cinematography', 'Editors who prefer full manual keyframe control'],
  },
  {
    toolId: 'vyond',
    name: 'Vyond',
    tagline: 'Animated explainer and training video studio with AI script-to-animation',
    shortDescription:
      'Vyond combines a drag-and-drop 2D animation studio with AI script-to-video generation so teams can build character-driven explainers and workplace training.',
    fullDescription:
      'Vyond is a long-standing favorite for L&D teams, HR departments, and SaaS marketers who want animated character stories without hiring an animation agency. Its AI tools (Vyond Go) can generate an initial storyboard, script, and character scenes from a prompt or document, which you can then customize in Vyond Studio.\n\nUnlike pure generative video models that struggle with consistent brand characters across 20 scenes, Vyond gives you reusable characters, props, lip-synced dialogue, and predictable motion paths. Check vyond.com/pricing to compare individual, team, and enterprise seat features.',
    metaTitle: 'Vyond Review, AI Animation & Pricing — Online AI Tools Directory',
    metaDescription:
      'Explore Vyond for animated explainer videos, corporate training, and AI script-to-animation workflows. Review pros, cons, and pricing link.',
    websiteUrl: 'https://www.vyond.com',
    pricingUrl: 'https://www.vyond.com/pricing',
    domain: 'vyond.com',
    pricing: 'Paid',
    startingPrice: 'Free trial / Paid plans (see vyond.com/pricing)',
    relatedCategory: 'personalized-videos',
    industrySlug: 'education-edtech',
    featured: false,
    subcategories: ['Animation', 'Explainer Videos', 'Training Videos'],
    keyFeatures: [
      'AI prompt-and-document-to-storyboard generator (Vyond Go)',
      'Customizable 2D characters, expressions, props, and camera pans',
      'Automatic character lip sync from uploaded audio or TTS',
      'Brand templates, team sharing, and LMS-ready exports',
    ],
    pros: [
      'Keeps characters, outfits, and visual style 100% consistent across long courses',
      'Easy to edit individual scenes months later when company policies change',
      'Much faster and more affordable than commissioning custom 2D animation',
    ],
    cons: [
      'Higher starting price than casual consumer social-video apps',
      '2D template aesthetic may feel corporate if you want bespoke illustration',
    ],
    faqs: [
      {
        q: 'Does Vyond have a free plan?',
        a: 'Vyond primarily targets business and training teams with paid plans and a free trial to test the studio; see vyond.com/pricing for details.',
      },
      {
        q: 'Can I edit the AI-generated video afterwards?',
        a: 'Yes. Drafts created with Vyond Go open inside Vyond Studio where every character, prop, and line of dialogue is editable.',
      },
    ],
    bestFor: ['L&D, HR, and compliance teams building animated training modules', 'B2B marketers creating clear product explainer stories'],
    notIdealFor: ['Photorealistic AI video generation', 'Creators looking for a free forever watermark-free editor'],
  },
];

export async function seedVideoTools(sql) {
  await sql`
    CREATE TABLE IF NOT EXISTS app_migrations (
      id TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  const existing = await sql`
    SELECT id FROM app_migrations WHERE id = ${MIGRATION_ID} LIMIT 1
  `;
  if (existing.length > 0) {
    return;
  }

  for (const tool of VIDEO_TOOLS) {
    const extraJson = {
      slug: tool.toolId,
      category: 'Video, Voice & Animation',
      categorySlug: 'video-voice',
      relatedCategory: tool.relatedCategory,
      industrySlug: tool.industrySlug,
      logo: `https://www.google.com/s2/favicons?domain=${tool.domain}&sz=128`,
      screenshot: '',
      websiteUrl: tool.websiteUrl,
      pricingUrl: tool.pricingUrl,
      pricing: tool.pricing,
      startingPrice: tool.startingPrice,
      rating: 4.8,
      reviewsCount: 120,
      features: tool.subcategories,
      keyFeatures: tool.keyFeatures,
      pros: tool.pros,
      cons: tool.cons,
      faqs: tool.faqs,
      tasks: tool.subcategories,
      bestFor: tool.bestFor,
      notIdealFor: tool.notIdealFor,
      metaKeywords: [tool.name, 'Video & Animation', ...tool.subcategories].join(', '),
      accessTags: [],
      socialLinks: {},
      addedBy: 'admin',
    };

    await sql`
      INSERT INTO tool_overrides (
        tool_id,
        name,
        tagline,
        short_description,
        full_description,
        meta_title,
        meta_description,
        extra_json,
        updated_at
      )
      VALUES (
        ${tool.toolId},
        ${tool.name},
        ${tool.tagline},
        ${tool.shortDescription},
        ${tool.fullDescription},
        ${tool.metaTitle},
        ${tool.metaDescription},
        ${JSON.stringify(extraJson)}::jsonb,
        NOW()
      )
      ON CONFLICT (tool_id) DO NOTHING
    `;

    await sql`
      INSERT INTO tool_flags (
        tool_id,
        published,
        verified,
        sponsored,
        featured,
        updated_at
      )
      VALUES (
        ${tool.toolId},
        TRUE,
        TRUE,
        FALSE,
        ${tool.featured},
        NOW()
      )
      ON CONFLICT (tool_id) DO NOTHING
    `;
  }

  await sql`
    INSERT INTO app_migrations (id)
    VALUES (${MIGRATION_ID})
    ON CONFLICT (id) DO NOTHING
  `;
}
