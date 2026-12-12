// Every fact on the site lives here. Source of truth: portfolio-content/CONTENT.md.
// Edit this file to update the site; components only render what is here.

export type Status = "In progress" | "Complete" | "Published" | "Research";

export type Figure = { src: string; alt: string; caption: string; w: number; h: number };

export type Project = {
  id: string;
  name: string;
  sub: string;
  status: Status;
  line: string;
  stack: string[];
  stats: [string, string][];
  details: string[];
  next?: string;
  note?: string;
  figures?: Figure[];
  placeholder?: string;
  shot?: Figure & { href: string };
  links: { label: string; href: string; primary?: boolean }[];
  small?: boolean;
};

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const PROFILE = {
  first: "Vipul",
  last: "Parmar",
  name: "Vipul Parmar",
  headline:
    "Vision AI engineer. I train video generation models at work and build football computer vision on the side.",
  bio: "I work on the part of AI that sees and makes video. At Faible Media I train LoRAs on video diffusion models to hold a 3D animation style steady across shots. Outside work I built Halfspace, which turns broadcast football video into tracked players, events and tactical claims that cite the exact moments behind them. I graduated in AI and Data Science from SAKEC, Mumbai in 2026.",
  location: "Mumbai, India",
  current: "AI Developer, Video Generation at Faible Media",
  openTo: "Computer vision, generative video and applied ML engineering roles, including remote.",
  resume: "/Vipul_Parmar_Resume.pdf",
};

export const LINKS = [
  { label: "Email", href: "mailto:vipulparmar3018@gmail.com", text: "vipulparmar3018@gmail.com" },
  { label: "GitHub", href: "https://github.com/weepull", text: "github.com/weepull" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/vipul-parmar-886b48256/", text: "in/vipul-parmar" },
  { label: "Resume", href: PROFILE.resume, text: "Download the PDF", download: true },
];

export const PROJECTS: Project[] = [
  {
    id: "halfspace",
    name: "Halfspace",
    sub: "Football tactics, with receipts",
    status: "In progress",
    line: "Turns broadcast football video into tracked players, events and tactical claims that each cite the exact moments behind them.",
    stack: ["PyTorch", "Ultralytics YOLO", "ByteTrack", "SigLIP", "UMAP", "k-means", "OpenCV homography", "DuckDB", "StatsBomb", "Ollama"],
    stats: [
      ["100%", "frames mapped to the pitch"],
      ["93%", "frames with the ball found"],
      ["0", "team flips across 33 tracks"],
      ["0.94", "citation validity"],
    ],
    details: [
      "Detects players, goalkeepers, referees and the ball every frame, tracks identities, and maps the pitch with a per frame homography onto 105 x 68 m.",
      "Derives passes, carries and possession from the tracks into the same event schema used for 146 StatsBomb matches, so one set of detectors and one agent work on both.",
      "Grounded reasoning on a human labelled gold set: validator pass rate 0.91, abstains correctly 8 of 8 times when nothing happened, rule detector macro F1 0.84 over 4 tactical labels.",
      "Runs end to end at 1.23 fps on a laptop (Apple GPU). Offline analysis, not real time yet.",
      "Found a silent bug in the roboflow/sports soccer example: low confidence pitch keypoints stopped being zeroed after an Ultralytics update. Across all five sample clips, a 0.5 confidence filter took radar jumps over 5 m from 4 to 23 per clip down to 0, and players projected over 10 m off the pitch from up to 62 per clip down to 0.",
    ],
    next: "Positional accuracy against SoccerNet ground truth is being measured. No number yet.",
    note: "Vision numbers are from one 30 s, 750 frame broadcast clip. Tactical claims on the site are samples written from templates using only the exported events.",
    shot: {
      src: "/img/halfspace_match_viewer.jpg",
      alt: "Halfspace match viewer: broadcast video with tracked players, a radar of the pitch and the event feed",
      caption: "Match viewer on the live site",
      w: 1600,
      h: 785,
      href: "https://weepull.github.io/halfspace-site/",
    },
    links: [
      { label: "See it working", href: "https://weepull.github.io/halfspace-site/", primary: true },
      { label: "roboflow/sports PR #75", href: "https://github.com/roboflow/sports/pull/75" },
    ],
  },
  {
    id: "sam3",
    name: "SAM 3 temporal consistency scorer",
    sub: "Started Dec 2026",
    status: "In progress",
    small: true,
    line: "Flags the frames where an AI generated video morphs: a subject that changes shape or disappears between frames.",
    stack: ["Python", "SAM 3", "Hugging Face", "Colab"],
    stats: [],
    details: [
      "Tracks the clip's main subject with Meta's SAM 3 segmentation model across frames and scores how consistently it holds together.",
    ],
    links: [],
  },
  {
    id: "pneumonia",
    name: "Pneumonia detection",
    sub: "Custom CNN vs ResNet-18",
    status: "Complete",
    line: "A transfer learning model that cut missed healthy cases by almost two thirds compared with a CNN built from scratch.",
    stack: ["PyTorch", "torchvision", "scikit-learn", "OpenCV"],
    stats: [
      ["89.3%", "test accuracy"],
      ["0.32 → 0.90", "Normal recall"],
      ["0.89", "Pneumonia recall"],
    ],
    details: [
      "5,856 chest X-rays, imbalanced 1,341 Normal vs 3,875 Pneumonia in training.",
      "The custom CNN baseline reached 73.9% test accuracy but Normal recall of only 0.32. It called most healthy lungs sick.",
      "ResNet-18 with a frozen ImageNet backbone, retrained head, focal loss and class balanced sampling fixed that.",
      "Grad-CAM heatmaps show which lung regions drove each prediction.",
    ],
    note: "The official validation split has only 16 images, so checkpoint selection on it is noisy.",
    figures: [
      { src: "/img/pneumonia_gradcam_normal.png", alt: "Grad-CAM heatmap over a normal chest X-ray", caption: "Grad-CAM, Normal", w: 481, h: 504 },
      { src: "/img/pneumonia_gradcam_pneumonia.png", alt: "Grad-CAM heatmap over a pneumonia chest X-ray", caption: "Grad-CAM, Pneumonia", w: 481, h: 504 },
    ],
    links: [{ label: "Repo", href: "https://github.com/weepull/Pneumonia-Detection-CNN-ResNet" }],
  },
  {
    id: "cyclegan",
    name: "Image style transfer with CycleGAN",
    sub: "Published, IRJMETS 2025",
    status: "Published",
    line: "Turns ordinary landscape photos into Monet style paintings without ever seeing a matched before and after pair.",
    stack: ["PyTorch"],
    stats: [
      ["8.39M", "params per generator"],
    ],
    details: [
      "Built from scratch: two ResNet generators with 6 residual blocks and two patch discriminators (2.76M params each).",
      "Least squares adversarial loss with cycle consistency (λ = 10) and identity loss (λ = 5), Adam at 2e-4, 256 x 256 images.",
      "Trained on Monet2Photo: about 700 Monet paintings and 7,000 photos, unpaired.",
    ],
    next: "The discriminators ended up dominating training (above 0.9 accuracy while the generators fooled them under 5% of the time), which explains the blur. Rebalancing that is the first thing I'd fix.",
    figures: [
      { src: "/img/cyclegan_photo_input.jpg", alt: "Landscape photo used as input", caption: "Photo in", w: 208, h: 174 },
      { src: "/img/cyclegan_monet_output.jpg", alt: "The same landscape in Monet style", caption: "Monet out", w: 206, h: 202 },
    ],
    links: [
      { label: "Paper (DOI)", href: "https://doi.org/10.56726/IRJMETS75399", primary: true },
      { label: "Paper (PDF)", href: "/cyclegan_paper.pdf" },
      { label: "Certificate of publication", href: "/irjmets_certificate.pdf" },
      { label: "Repo", href: "https://github.com/weepull/Image-Style-Transfer-Using-CycleGAN" },
    ],
  },
  {
    id: "cxr",
    name: "Chest X-ray anomaly detection",
    sub: "Sep 2025 to Jun 2026",
    status: "Research",
    line: "Finding lung abnormalities without labelled data, then summarising them in radiology style language.",
    stack: ["Swin Transformer", "PadChest"],
    stats: [],
    details: [
      "An unsupervised Swin Transformer pipeline on PadChest that localises lung abnormalities using reconstruction and feature distance scoring, with lung segmentation and bone suppression.",
      "Paired with a vision text transformer for report summaries.",
    ],
    note: "Accepted at ICNDIA 2026, AIT Pune.",
    links: [],
  },
];

export const EXPERIENCE = [
  {
    org: "Faible Media (Graphics India)",
    role: "AI Developer, Video Generation",
    when: "Oct 2026 to Present",
    points: [
      "Train LoRAs on video diffusion models for 5+ distinct 3D animation styles, using hours of long form animated footage as training data, to keep style, motion and physics consistent across generations.",
      "Work across a production pipeline of depth masking, re-texturing and motion capture driven character motion.",
      "Currently improving native output resolution and prompt adherence on cloud GPUs.",
    ],
  },
  {
    org: "Faible Media (Graphics India)",
    role: "Prompt Engineer",
    when: "May 2026 to Oct 2026",
    points: [
      "Designed and tested prompts across two production video and image models (Seedance 2.0, Nano Banana Pro), diagnosing failure modes and output variance to improve first pass reliability in a live pipeline.",
    ],
  },
  {
    org: "Shah And Anchor Kutchi Engineering College (SAKEC), Mumbai",
    role: "B.Tech, Artificial Intelligence and Data Science",
    when: "2022 to 2026",
    points: [],
  },
];

// Keyframes on the experience timeline: [year as decimal, label]
export const TIMELINE: [number, string][] = [
  [2022.6, "Started at SAKEC"],
  [2026.37, "Prompt Engineer"],
  [2026.77, "AI Developer, Video Generation"],
];

export const SKILLS: [string, string][] = [
  ["ML and vision", "PyTorch, OpenCV, Ultralytics YOLO, ByteTrack (supervision), homography, SigLIP, ResNet, Swin Transformer, CycleGAN, Grad-CAM, anomaly detection, LightGBM"],
  ["Generative video", "Video diffusion models, LoRA training, depth masking, motion capture, prompt design"],
  ["Data and backend", "DuckDB, SQL basics"],
  ["Languages and tools", "Python, Java, C, Git and GitHub, Google Colab"],
];

export const PUBLICATIONS = [
  {
    status: "Published",
    title: "Image Style Transfer Using CycleGAN",
    venue: "IRJMETS, Vol. 07, Issue 05, May 2025",
    href: "https://doi.org/10.56726/IRJMETS75399",
    pdf: "/cyclegan_paper.pdf",
    cert: "/irjmets_certificate.pdf",
  },
  {
    status: "Accepted",
    title: "Chest X-Ray Report Summarization using Vision-Text Transformer with Multimodal Deep Learning",
    venue: "ICNDIA 2026, AIT Pune",
  },
];

export const CERTIFICATION = {
  title: "Advanced Learning Algorithms",
  by: "DeepLearning.AI and Stanford University (Coursera)",
  href: "/coursera_certificate.pdf",
};
