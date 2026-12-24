const MIGRATION_ID = 'seed_video_tools_v1';
const MIGRATION_V2_ID = 'seed_video_tools_v2_structured_fields';
const MIGRATION_V3_ID = 'seed_video_tools_v3_clean_price_and_faqs';

const VIDEO_TOOLS = [
  {
    toolId: 'runway',
    name: 'Runway',
    tagline: 'AI video generation, image-to-video, and browser-based creative editing',
    shortDescription:
      'Runway combines generative text-to-video and image-to-video models with browser-based masking, motion brush, and cleanup tools for filmmakers and creative teams.',
    fullDescription:
      'Runway is built for creators, editors, and production studios that want generative video clips alongside practical post-production controls. Instead of treating AI video as a one-click novelty, it pairs text-to-video and image-to-video generation with camera movement controls, motion brushes, background removal, and timeline editing inside the browser.\n\nIn day-to-day production, teams typically use Runway to prototype visual concepts, extend B-roll, turn static product stills into subtle motion shots, or clean up footage without exporting between multiple desktop apps. Output quality still depends heavily on clear framing prompts and reference images, and longer sequences usually require generating short shots and assembling them in an editor.',
    metaTitle: 'Runway Review, Features & Pricing | Online AI Tools Directory',
    metaDescription:
      'Explore Runway for text-to-video, image-to-video, and AI video editing. Review key capabilities, practical trade-offs, and official pricing details.',
    websiteUrl: 'https://runwayml.com',
    pricingUrl: 'https://runwayml.com/pricing',
    domain: 'runwayml.com',
    pricing: 'Freemium',
    startingPrice: 'Free / Paid plans',
    relatedCategory: 'video-editing',
    industrySlug: 'media-creators',
    featured: true,
    subcategories: ['Text to Video', 'Image to Video', 'Video Editing'],
    keyFeatures: [
      { title: 'Text & Image to Video', description: 'Generate short motion clips from text prompts or animate static reference frames.' },
      { title: 'Camera & Motion Brush', description: 'Direct camera pans, zooms, and localized movement inside specific parts of a scene.' },
      { title: 'Browser Cleanup Tools', description: 'Handle rotoscoping, inpainting, and background removal without desktop plugins.' },
      { title: 'Web Timeline Assembly', description: 'Combine generated shots, audio, and trims in a browser-based editor.' },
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
        a: 'Yes, Runway offers a free entry tier with starter credits so you can test generation before upgrading to a monthly plan.',
      },
      {
        q: 'Can I control camera movement in Runway?',
        a: 'Yes. Runway provides dedicated camera controls for pans, tilts, zooms, and Motion Brush masking to guide where movement happens.',
      },
      {
        q: 'Do free Runway exports include a watermark?',
        a: 'Free-tier exports generally carry watermarks and resolution limits, while paid plans unlock clean higher-resolution exports.',
      },
      {
        q: 'Do I need a powerful GPU to run Runway?',
        a: 'No. All rendering happens in the cloud inside a web browser, so it runs smoothly on standard laptops.',
      },
      {
        q: 'Can Runway replace a full desktop video editor like Premiere Pro?',
        a: 'For short social or concept edits it can handle assembly, but complex multi-track audio mixing and color grading still belong in a dedicated NLE.',
      },
    ],
    bestFor: 'Filmmakers, motion designers, and creative agencies prototyping scenes or generating short B-roll in the browser.',
    notIdealFor: 'Long-form narrative editing that requires heavy local NLE performance or one-click full-length movies.',
  },
  {
    toolId: 'kling-ai',
    name: 'Kling AI',
    tagline: 'Text-to-video, image-to-video, and lip-sync generation with fluid motion',
    shortDescription:
      'Kling AI generates realistic text-to-video and image-to-video clips with strong subject consistency, physics-aware movement, and built-in lip sync.',
    fullDescription:
      'Kling AI focuses on generating smooth, physically plausible motion from text prompts and reference images. Creators often reach for it when a shot requires natural human movement, expressive facial motion, or lip-syncing dialogue onto a generated character without jarring frame-to-frame distortion.\n\nIts workflow centers on choosing aspect ratios, motion intensity, and start/end keyframes so the clip stays anchored to your composition. Because queue times and credit rules vary across free and paid tiers inside the app, it is smart to test a few short reference shots first before relying on it for tight client deadlines.',
    metaTitle: 'Kling AI Review, Features & Workflows | Online AI Tools Directory',
    metaDescription:
      'Learn how Kling AI handles text-to-video, image-to-video, and AI lip sync. Compare strengths, limitations, and best-fit creative use cases.',
    websiteUrl: 'https://klingai.com',
    pricingUrl: '',
    domain: 'klingai.com',
    pricing: 'Freemium',
    startingPrice: 'Free / Paid plans',
    relatedCategory: 'video-editing',
    industrySlug: 'media-creators',
    featured: false,
    subcategories: ['Text to Video', 'Image to Video', 'Lip Sync'],
    keyFeatures: [
      { title: 'Text & Image to Video', description: 'Generate fluid video shots from text descriptions or uploaded reference images.' },
      { title: 'Start & End Keyframes', description: 'Anchor beginning and ending frames to guide transitions and subject consistency.' },
      { title: 'Character Lip Sync', description: 'Match character mouth movements to uploaded dialogue or voiceover tracks.' },
      { title: 'Camera & Aspect Controls', description: 'Pick camera motion presets and social or widescreen aspect ratios.' },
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
      {
        q: 'Is Kling AI free to use?',
        a: 'It provides free starter credits so you can test video generation, with paid plans for faster queues, higher quality, and watermark-free downloads.',
      },
      {
        q: 'What aspect ratios does Kling AI support?',
        a: 'You can generate clips in widescreen 16:9 for YouTube, vertical 9:16 for Reels and Shorts, or square 1:1.',
      },
      {
        q: 'How long are Kling AI video clips?',
        a: 'Clips are typically generated in 5-second or 10-second segments that you can extend or stitch together in an editor.',
      },
      {
        q: 'Why do free renders sometimes take longer?',
        a: 'Free-tier jobs sit in a shared queue during peak hours, whereas paid plans receive priority GPU processing.',
      },
    ],
    bestFor: 'Visual storytellers and social creators animating illustrations, product photos, or short character lip-sync clips.',
    notIdealFor: 'Teams needing multi-track desktop NLE editing or strict enterprise compliance documentation upfront.',
  },
  {
    toolId: 'luma-dream-machine',
    name: 'Luma Dream Machine',
    tagline: 'Fast text-to-video and image-to-video generation with keyframe control',
    shortDescription:
      'Luma Dream Machine turns text prompts and reference images into smooth, cinematic video clips with camera-angle presets and start/end keyframe interpolation.',
    fullDescription:
      'Luma Dream Machine is built around speed and visual coherence for short generative shots. You can feed it a plain text description, a single reference image, or both a first and last frame to bridge two compositions smoothly.\n\nCreators use it heavily for concept visualization, product mood reels, and social hooks where camera pans or dolly moves bring static artwork to life. Like any generative video model, it shines on 5-second visual beats rather than long continuous takes.',
    metaTitle: 'Luma Dream Machine Review & Pricing | Online AI Tools Directory',
    metaDescription:
      'Review Luma Dream Machine for text-to-video, image-to-video, and keyframe video generation. See strengths, trade-offs, and pricing link.',
    websiteUrl: 'https://lumalabs.ai',
    pricingUrl: 'https://lumalabs.ai/pricing',
    domain: 'lumalabs.ai',
    pricing: 'Freemium',
    startingPrice: 'Free / Paid plans',
    relatedCategory: 'video-editing',
    industrySlug: 'media-creators',
    featured: false,
    subcategories: ['Text to Video', 'Image to Video', 'Video Generation'],
    keyFeatures: [
      { title: 'Text & Image Generation', description: 'Turn short prompts or still concept art into smooth, cinematic video clips.' },
      { title: 'Keyframe Bridging', description: 'Upload both start and end frames to interpolate cleanly between two compositions.' },
      { title: 'Natural Camera Prompts', description: 'Control pans, orbits, and dolly shots directly from plain-language directions.' },
      { title: 'Rapid Visual Iteration', description: 'Generate fast previews for moodboards, ad hooks, and pitch decks.' },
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
        q: 'Can I use Luma Dream Machine for free?',
        a: 'Yes, there is a free tier with monthly generation limits for personal testing before upgrading.',
      },
      {
        q: 'Can I use generated videos commercially?',
        a: 'Commercial usage rights and watermark removal depend on holding a paid plan, so check the current plan terms before client delivery.',
      },
      {
        q: 'How can I control camera movement in Dream Machine?',
        a: 'Include simple camera directions such as orbit, dolly in, pan left, or handheld in your prompt or pick from built-in camera presets.',
      },
      {
        q: 'Does Luma Dream Machine generate audio with the video?',
        a: 'Its core strength is visual video generation; most creators add voiceover, music, or SFX separately in an editor.',
      },
      {
        q: 'Is Dream Machine good for talking-head presenter videos?',
        a: 'No. For scripted spokesperson or lip-synced avatar videos, tools like HeyGen or Synthesia are much better suited.',
      },
    ],
    bestFor: 'Designers animating moodboards and concept frames, and marketers creating short atmospheric B-roll.',
    notIdealFor: 'Talking-head presenter videos with long scripts or precision frame-by-frame compositing.',
  },
  {
    toolId: 'heygen',
    name: 'HeyGen',
    tagline: 'AI avatar presenter videos and multi-language video translation',
    shortDescription:
      'HeyGen turns written scripts into spokesperson videos using realistic AI avatars and translates existing videos into new languages with matched voice and lip sync.',
    fullDescription:
      'HeyGen is designed for marketing, sales, and enablement teams that need presenter-led videos without booking a studio every time a script changes. You can pick from stock presenters or create a custom digital twin, type a script, and render a clean talking-head video.\n\nWhere HeyGen stands out in practice is video translation: teams upload an existing product walkthrough or founder update and localize both voice and mouth movement into dozens of languages.',
    metaTitle: 'HeyGen Review, AI Avatars & Pricing | Online AI Tools Directory',
    metaDescription:
      'See how HeyGen works for AI avatar videos, voice cloning, and multi-language video translation. Includes pros, cons, and pricing link.',
    websiteUrl: 'https://www.heygen.com',
    pricingUrl: 'https://www.heygen.com/pricing',
    domain: 'heygen.com',
    pricing: 'Freemium',
    startingPrice: 'Free / Paid plans',
    relatedCategory: 'personalized-videos',
    industrySlug: 'marketing-advertising',
    featured: true,
    subcategories: ['AI Avatars', 'Video Translation', 'Marketing Videos'],
    keyFeatures: [
      { title: 'Stock & Custom Avatars', description: 'Create spokesperson videos from studio avatars or a custom digital twin.' },
      { title: 'AI Video Translation', description: 'Dub existing videos into new languages with matched voice tone and lip sync.' },
      { title: 'Script-to-Video Studio', description: 'Combine presenters, slides, and screen overlays in a browser editor.' },
      { title: 'Personalized Outreach', description: 'Automate custom intro clips and campaign variations via templates and API.' },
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
        a: 'Yes, HeyGen provides a free tier with limited monthly credits so you can test avatars and rendering before upgrading.',
      },
      {
        q: 'Can I create an AI avatar of myself?',
        a: 'Yes. You can record a short consent and training clip to build a custom digital twin avatar for your own brand.',
      },
      {
        q: 'Does HeyGen support vertical videos for Reels and Shorts?',
        a: 'Yes, you can switch templates between 16:9 widescreen and 9:16 vertical layouts inside the studio.',
      },
      {
        q: 'Can I edit the video if my product script changes later?',
        a: 'Yes. Just update the text script on that scene and re-render without re-recording anything on camera.',
      },
      {
        q: 'What is the difference between HeyGen and Synthesia?',
        a: 'Both excel at AI avatars, with HeyGen often favored for marketing, personalized outreach, and video translation, while Synthesia leans toward corporate L&D and training.',
      },
    ],
    bestFor: 'Growth, marketing, and sales teams localizing product videos or recording repeatable explainer updates.',
    notIdealFor: 'Cinematic storytelling, multi-angle filmmaking, or editors needing raw frame-level NLE timeline control.',
  },
  {
    toolId: 'synthesia',
    name: 'Synthesia',
    tagline: 'Enterprise AI avatar videos for training, onboarding, and documentation',
    shortDescription:
      'Synthesia helps L&D, HR, and product teams turn text scripts and slide decks into structured presenter-led training videos in over 100 languages.',
    fullDescription:
      'Synthesia is built primarily for internal communications, customer education, and corporate training rather than social entertainment. Instead of filming a subject-matter expert every time a policy or software UI updates, teams write slides and scripts inside Synthesia and update individual scenes in minutes.\n\nIt pairs a large library of studio-lit AI avatars with screen-recording blocks, brand kits, captions, and team review links.',
    metaTitle: 'Synthesia Review, Training Videos & Pricing | Online AI Tools Directory',
    metaDescription:
      'Explore Synthesia for AI avatars, corporate training videos, and multilingual documentation. Review pros, cons, and official pricing.',
    websiteUrl: 'https://www.synthesia.io',
    pricingUrl: 'https://www.synthesia.io/pricing',
    domain: 'synthesia.io',
    pricing: 'Freemium',
    startingPrice: 'Free / Paid plans',
    relatedCategory: 'personalized-videos',
    industrySlug: 'education-edtech',
    featured: false,
    subcategories: ['AI Avatars', 'Training Videos', 'Text to Video'],
    keyFeatures: [
      { title: 'Studio AI Presenters', description: 'Deliver training scripts with consistent lighting, gestures, and multilingual voices.' },
      { title: 'Slide & Brand Editor', description: 'Build lessons from scripts, screen recordings, and reusable company brand kits.' },
      { title: '100+ Language Localization', description: 'Translate training modules and closed captions for global workforces.' },
      { title: 'LMS & Team Workflows', description: 'Collect reviewer comments and export courses ready for corporate LMS platforms.' },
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
      {
        q: 'How many languages does Synthesia support?',
        a: 'Synthesia supports voiceovers and localization across more than 100 languages and accents.',
      },
      {
        q: 'Can I import PowerPoint slides or PDFs into Synthesia?',
        a: 'Yes, you can import slide decks or paste documents to generate a structured video draft quickly.',
      },
      {
        q: 'Does Synthesia work with corporate LMS platforms?',
        a: 'Yes, it supports MP4 exports and SCORM packages on business plans for uploading into standard learning management systems.',
      },
      {
        q: 'Is Synthesia free to try?',
        a: 'Synthesia offers a free starter tier with limited minutes so teams can test the studio before selecting a paid plan.',
      },
    ],
    bestFor: 'Corporate L&D, HR onboarding, and global SaaS teams maintaining multilingual training libraries.',
    notIdealFor: 'Short-form TikTok or Reels creators and narrative character animation projects.',
  },
  {
    toolId: 'descript',
    name: 'Descript',
    tagline: 'Edit video and podcasts like a text document with AI audio cleanup',
    shortDescription:
      'Descript transcribes your recordings automatically so you can cut video by deleting words, remove filler words in one click, and polish audio with Studio Sound.',
    fullDescription:
      'Descript flips traditional timeline editing on its head by letting you edit video and podcasts through an editable transcript. Delete a rambling sentence or "um" from the text, and the corresponding video and audio cuts happen automatically.\n\nBeyond text-based cutting, creators rely on Descript for Studio Sound noise removal, Eye Contact correction, automatic captions, and quick social clip exports. While heavy color grading or complex motion compositing still belong in dedicated NLEs, Descript dramatically speeds up rough cuts for podcasters, YouTubers, and educators.',
    metaTitle: 'Descript Review, Transcript Editing & Pricing | Online AI Tools Directory',
    metaDescription:
      'See how Descript turns video editing into document editing with transcript cuts, filler-word removal, and AI audio cleanup.',
    websiteUrl: 'https://www.descript.com',
    pricingUrl: 'https://www.descript.com/pricing',
    domain: 'descript.com',
    pricing: 'Freemium',
    startingPrice: 'Free / Paid plans',
    relatedCategory: 'video-editing',
    industrySlug: 'media-creators',
    featured: true,
    subcategories: ['Video Editing', 'Transcript Editing', 'Subtitles & Captions'],
    keyFeatures: [
      { title: 'Transcript-Based Editing', description: 'Cut video and audio by deleting or rearranging words directly in the transcript.' },
      { title: 'Filler & Silence Removal', description: 'Strip out "ums", pauses, and retakes across an entire recording in one click.' },
      { title: 'Studio Sound AI', description: 'Isolate voices and remove room echo or background mic noise automatically.' },
      { title: 'Captions & Screen Capture', description: 'Record tutorials and export burned-in subtitles for social clips.' },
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
        a: 'Yes, there is a free plan with monthly transcription-hour limits so you can test text-based editing.',
      },
      {
        q: 'How good is Descript Studio Sound for noisy microphones?',
        a: 'Studio Sound is widely used by podcasters because it removes room echo and background hum while keeping speech natural.',
      },
      {
        q: 'Can Descript remove "um" and "uh" automatically?',
        a: 'Yes. Its filler-word detector highlights ums, uhs, and long silences so you can delete them all in one action.',
      },
      {
        q: 'Does Descript run on Windows, Mac, and the web?',
        a: 'Yes, Descript offers desktop apps for macOS and Windows as well as a browser version.',
      },
      {
        q: 'Can I export timelines from Descript to Premiere Pro or Final Cut?',
        a: 'Yes, Descript supports timeline exports (XML/EDL) if you want to finish color grading or VFX in another editor.',
      },
    ],
    bestFor: 'Podcasters, YouTubers, and course creators editing spoken-word interviews, tutorials, and webinars.',
    notIdealFor: 'High-end cinema colorists, 3D VFX compositors, or strictly offline editing workflows.',
  },
  {
    toolId: 'capcut',
    name: 'CapCut',
    tagline: 'All-in-one short-form video editor with auto-captions and AI effects',
    shortDescription:
      'CapCut pairs an approachable mobile, desktop, and web video editor with fast auto-captions, background removal, templates, and AI-powered social effects.',
    fullDescription:
      'CapCut has become a go-to editor for short-form creators, social media managers, and small brands producing Reels, TikToks, and YouTube Shorts. It combines multi-track timeline editing with automated captions, smart cutouts, beat-syncing, and trending transition templates across web, desktop, and mobile.\n\nIts biggest strength is turnaround speed: you can drop raw phone footage in, generate styled subtitles in seconds, remove backgrounds without a green screen, and export vertical 9:16 cuts ready to post.',
    metaTitle: 'CapCut Review, Auto-Captions & Pricing | Online AI Tools Directory',
    metaDescription:
      'Explore CapCut for short-form video editing, auto-captions, and AI effects on web, desktop, and mobile. Includes pros, cons, and pricing link.',
    websiteUrl: 'https://www.capcut.com',
    pricingUrl: 'https://www.capcut.com/pricing',
    domain: 'capcut.com',
    pricing: 'Freemium',
    startingPrice: 'Free / Pro plans',
    relatedCategory: 'video-editing',
    industrySlug: 'media-creators',
    featured: false,
    subcategories: ['Video Editing', 'Short-Form Video', 'Subtitles & Captions'],
    keyFeatures: [
      { title: 'Web, Desktop & Mobile', description: 'Edit social and widescreen timelines across browser, Windows, Mac, iOS, and Android.' },
      { title: 'Styled Auto-Captions', description: 'Transcribe speech and apply animated subtitle styles in seconds.' },
      { title: 'AI Cutout & Cleanup', description: 'Remove backgrounds without a green screen and clean up noisy voice tracks.' },
      { title: 'Short-Form Templates', description: 'Speed up Reels and Shorts with beat markers, transitions, and effects.' },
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
      {
        q: 'Is CapCut free or paid?',
        a: 'CapCut has a free plan for core editing, while Pro unlocks premium AI effects, extra cloud storage, and certain export options.',
      },
      {
        q: 'Can I remove a video background in CapCut without a green screen?',
        a: 'Yes. Its Auto Cutout feature isolates people from the background automatically.',
      },
      {
        q: 'What video formats and resolutions does CapCut export?',
        a: 'It supports MP4 and MOV exports up to 4K 60fps depending on your device and plan tier.',
      },
      {
        q: 'Is CapCut good for YouTube long-form videos too?',
        a: 'Yes, the desktop editor handles multi-track widescreen 16:9 timelines well, though it is especially popular for vertical short-form edits.',
      },
    ],
    bestFor: 'TikTok, Reels, and YouTube Shorts creators and social media managers needing fast branded captions and cuts.',
    notIdealFor: 'Broadcast or cinema post-production pipelines or teams needing strict offline enterprise compliance.',
  },
  {
    toolId: 'opusclip',
    name: 'OpusClip',
    tagline: 'Turn long podcasts and webinars into captioned vertical short clips',
    shortDescription:
      'OpusClip analyzes long talking-head videos, identifies high-hook moments, reframes speakers into 9:16 vertical format, and adds dynamic captions automatically.',
    fullDescription:
      'OpusClip solves a specific, time-consuming bottleneck: turning one-hour podcasts, interviews, or webinars into a week of vertical short-form clips. Paste a YouTube link or upload a recording, and it scores candidate segments for hook strength, centers the active speaker with AI reframing, and renders animated subtitles.\n\nIn practice, creators still review and trim the suggested start and end points so punchlines land cleanly, but starting from 10 pre-cut captioned candidates beats scrubbing an hour-long timeline from scratch.',
    metaTitle: 'OpusClip Review, Video Repurposing & Pricing | Online AI Tools Directory',
    metaDescription:
      'Discover how OpusClip repurposes long videos into vertical Shorts and Reels with AI reframing and captions. See pros, cons, and pricing.',
    websiteUrl: 'https://www.opus.pro',
    pricingUrl: 'https://www.opus.pro/pricing',
    domain: 'opus.pro',
    pricing: 'Freemium',
    startingPrice: 'Free / Paid plans',
    relatedCategory: 'youtube-shorts-repurposing',
    industrySlug: 'media-creators',
    featured: false,
    subcategories: ['Video Repurposing', 'Short-Form Video', 'Subtitles & Captions'],
    keyFeatures: [
      { title: 'AI Highlight Curation', description: 'Scan long recordings to surface standalone hooks and topic segments.' },
      { title: 'Active-Speaker Reframing', description: 'Track speakers automatically into vertical 9:16 framing for mobile feeds.' },
      { title: 'Dynamic Brand Captions', description: 'Add word-by-word animated subtitles using saved brand fonts and colors.' },
      { title: 'Timeline & Social Export', description: 'Tweak trims in the web editor, schedule posts, or export XML timelines.' },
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
      {
        q: 'Does OpusClip work directly from a YouTube link?',
        a: 'Yes. You can paste a public video link or upload your own MP4 file directly.',
      },
      {
        q: 'Does OpusClip add watermarks on the free plan?',
        a: 'Yes, free-tier exports typically include a watermark and lower monthly processing minutes; paid plans remove the watermark.',
      },
      {
        q: 'Can OpusClip handle multi-speaker podcast layouts?',
        a: 'Yes, it automatically detects active speakers and switches or splits the vertical frame so faces stay centered.',
      },
      {
        q: 'Can I export OpusClip cuts to Premiere Pro?',
        a: 'Higher-tier plans support XML project exports so editors can refine clips inside Premiere Pro or DaVinci Resolve.',
      },
    ],
    bestFor: 'Podcasters, creators, and B2B marketing teams repurposing long interviews and webinars into vertical Shorts.',
    notIdealFor: 'Music videos, silent B-roll montages without speech, or custom frame-by-frame motion design.',
  },
  {
    toolId: 'invideo-ai',
    name: 'InVideo AI',
    tagline: 'Prompt-to-video scriptwriting, voiceover, and stock-backed marketing clips',
    shortDescription:
      'InVideo AI generates full draft videos from a topic prompt by writing the script, adding voiceover, selecting stock or AI visuals, and assembling scenes you can edit with text commands.',
    fullDescription:
      'InVideo AI targets marketers, faceless YouTube channels, and small businesses that want to go from a brief topic idea to a narrated draft video quickly. Instead of building a timeline clip by clip, you describe the topic, target audience, and tone, and InVideo AI drafts the script, records an AI voiceover, pairs scenes with stock or generated media, and layers captions.\n\nIts prompt-based revision box lets you say things like "make the intro punchier" or "swap the second clip" before exporting.',
    metaTitle: 'InVideo AI Review, Marketing Videos & Pricing | Online AI Tools Directory',
    metaDescription:
      'See how InVideo AI turns text prompts into scripted, voiced marketing and short-form videos. Review key features, pros, cons, and pricing.',
    websiteUrl: 'https://invideo.io',
    pricingUrl: 'https://invideo.io/pricing',
    domain: 'invideo.io',
    pricing: 'Freemium',
    startingPrice: 'Free / Paid plans',
    relatedCategory: 'marketing-seo',
    industrySlug: 'marketing-advertising',
    featured: false,
    subcategories: ['Marketing Videos', 'Text to Video', 'Short-Form Video'],
    keyFeatures: [
      { title: 'Prompt-to-Video Drafts', description: 'Generate a script, AI voiceover, and assembled scene sequence from a topic brief.' },
      { title: 'Text-Command Revisions', description: 'Edit pacing, intro tone, or individual clips by typing plain-English instructions.' },
      { title: 'Stock & Voice Integration', description: 'Pair licensed stock footage with AI voices or cloned narration.' },
      { title: 'Multi-Format Exports', description: 'Produce widescreen explainers or vertical social promos from one workflow.' },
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
        a: 'It offers a free tier to test generation, while watermark-free exports and higher AI minute quotas require a paid plan.',
      },
      {
        q: 'Can I clone my own voice in InVideo AI?',
        a: 'Yes, paid plans support voice cloning so generated scripts can be narrated in your own voice.',
      },
      {
        q: 'How do text-command edits work?',
        a: 'Instead of dragging timeline tracks, you type instructions like "shorten the intro" or "change background music" and InVideo AI updates the draft.',
      },
      {
        q: 'Does InVideo AI work for YouTube Shorts and Instagram Reels?',
        a: 'Yes, you can specify vertical 9:16 format in your prompt or switch the aspect ratio before exporting.',
      },
      {
        q: 'Can I edit the generated script word by word?',
        a: 'Yes, you can open the script editor to rewrite any sentence and regenerate the voiceover.',
      },
    ],
    bestFor: 'Small businesses, marketers, and faceless educational channels producing scripted ad or explainer drafts fast.',
    notIdealFor: 'Custom brand films requiring original cinematography or editors who want full manual keyframe control.',
  },
  {
    toolId: 'vyond',
    name: 'Vyond',
    tagline: 'Animated explainer and training video studio with AI script-to-animation',
    shortDescription:
      'Vyond combines a drag-and-drop 2D animation studio with AI script-to-video generation so teams can build character-driven explainers and workplace training.',
    fullDescription:
      'Vyond is a long-standing favorite for L&D teams, HR departments, and SaaS marketers who want animated character stories without hiring an animation agency. Its AI tools (Vyond Go) can generate an initial storyboard, script, and character scenes from a prompt or document, which you can then customize in Vyond Studio.\n\nUnlike pure generative video models that struggle with consistent brand characters across 20 scenes, Vyond gives you reusable characters, props, lip-synced dialogue, and predictable motion paths.',
    metaTitle: 'Vyond Review, AI Animation & Pricing | Online AI Tools Directory',
    metaDescription:
      'Explore Vyond for animated explainer videos, corporate training, and AI script-to-animation workflows. Review pros, cons, and pricing link.',
    websiteUrl: 'https://www.vyond.com',
    pricingUrl: 'https://www.vyond.com/pricing',
    domain: 'vyond.com',
    pricing: 'Paid',
    startingPrice: 'Free trial / Paid plans',
    relatedCategory: 'personalized-videos',
    industrySlug: 'education-edtech',
    featured: false,
    subcategories: ['Animation', 'Explainer Videos', 'Training Videos'],
    keyFeatures: [
      { title: 'Vyond Go Storyboarding', description: 'Turn prompts or uploaded documents into editable character scripts and scenes.' },
      { title: '2D Character Studio', description: 'Customize outfits, expressions, props, and camera paths across long courses.' },
      { title: 'Automatic Lip Sync', description: 'Sync character dialogue to uploaded voiceovers or built-in text-to-speech.' },
      { title: 'Enterprise Brand Kits', description: 'Share approved templates across teams and export LMS-ready training videos.' },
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
        a: 'Vyond primarily targets business and training teams with paid plans and a free trial to test the studio.',
      },
      {
        q: 'Can I edit the AI-generated video afterwards?',
        a: 'Yes. Drafts created with Vyond Go open inside Vyond Studio where every character, prop, and line of dialogue is editable.',
      },
      {
        q: 'What animation styles does Vyond include?',
        a: 'Vyond offers Contemporary, Business Friendly, and Whiteboard styles, plus custom character builders.',
      },
      {
        q: 'Can I upload my own voiceover or company logo?',
        a: 'Yes. You can import MP3/WAV voice recordings for automatic character lip sync and add custom brand assets or logos.',
      },
      {
        q: 'Does Vyond support LMS and SCORM exports?',
        a: 'Yes, business and enterprise tiers support exporting training modules for corporate LMS platforms.',
      },
      {
        q: 'Why choose Vyond over generative AI video tools?',
        a: 'Vyond keeps characters, props, and brand colors 100% consistent across multi-minute training courses, whereas generative AI clips can shift appearance between shots.',
      },
    ],
    bestFor: 'L&D, HR, compliance teams, and B2B marketers building consistent 2D animated training and explainer videos.',
    notIdealFor: 'Photorealistic AI video generation or creators looking for a free forever watermark-free editor.',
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
    SELECT id FROM app_migrations WHERE id IN (${MIGRATION_ID}, ${MIGRATION_V2_ID}, ${MIGRATION_V3_ID})
  `;
  const applied = new Set(existing.map((r) => r.id));

  if (!applied.has(MIGRATION_ID)) {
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

  if (!applied.has(MIGRATION_V2_ID) || !applied.has(MIGRATION_V3_ID)) {
    for (const tool of VIDEO_TOOLS) {
      await sql`
        UPDATE tool_overrides
        SET full_description = ${tool.fullDescription},
            extra_json = extra_json || ${JSON.stringify({
              startingPrice: tool.startingPrice,
              keyFeatures: tool.keyFeatures,
              bestFor: tool.bestFor,
              notIdealFor: tool.notIdealFor,
              faqs: tool.faqs,
            })}::jsonb,
            updated_at = NOW()
        WHERE tool_id = ${tool.toolId}
      `;
    }

    await sql`
      INSERT INTO app_migrations (id)
      VALUES (${MIGRATION_V2_ID}), (${MIGRATION_V3_ID})
      ON CONFLICT (id) DO NOTHING
    `;
  }
}
