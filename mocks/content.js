// Single source for mock copy. Every fact comes from portfolio-content.zip / CONTENT.md. Nothing invented.
VP.C = {
  first: 'Vipul', last: 'Parmar',
  location: 'Mumbai, India',
  bio: 'I work on the part of AI that sees and makes video. At Faible Media I train LoRAs on video diffusion models to hold a 3D animation style steady across shots. Outside work I built Halfspace, which turns broadcast football video into tracked players, events and tactical claims that cite the exact moments behind them. I graduated in AI and Data Science from SAKEC, Mumbai in 2026.',
  current: 'AI Developer, Video Generation at Faible Media',
  open: 'Open to computer vision, generative video and applied ML engineering roles, including remote.',
  links: [
    { label: 'Email', href: 'mailto:vipulparmar3018@gmail.com', text: 'vipulparmar3018@gmail.com' },
    { label: 'GitHub', href: 'https://github.com/weepull', text: 'github.com/weepull' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/vipul-parmar-886b48256/', text: 'in/vipul-parmar' },
    { label: 'Resume', href: 'assets/Vipul_Parmar_Resume.pdf', text: 'Resume (PDF)' },
  ],
  projects: [
    {
      id: 'halfspace', name: 'Halfspace', sub: 'Football tactics, with receipts', status: 'In progress',
      line: 'Turns broadcast football video into tracked players, events and tactical claims that each cite the exact moments behind them.',
      stack: ['PyTorch', 'Ultralytics YOLO', 'ByteTrack', 'SigLIP', 'OpenCV homography', 'DuckDB', 'StatsBomb', 'Ollama'],
      stats: [['100%', 'frames mapped to the pitch'], ['93%', 'frames with the ball found'], ['0', 'team flips across 33 tracks'], ['0.94', 'citation validity']],
      note: 'Measured on one 30 s, 750 frame broadcast clip. Tactical claims on the site are samples written from templates using only the exported events.',
      links: [{ t: 'See it working', h: 'https://weepull.github.io/halfspace-site/' }, { t: 'roboflow/sports PR #75', h: 'https://github.com/roboflow/sports/pull/75' }],
      img: null,
    },
    {
      id: 'sam3', name: 'SAM 3 temporal consistency scorer', sub: 'Started Dec 2026', status: 'In progress', small: true,
      line: 'Flags the frames where an AI generated video morphs: a subject that changes shape or disappears between frames.',
      stack: ['Python', 'SAM 3', 'Colab'], stats: [], links: [],
    },
    {
      id: 'pneumonia', name: 'Pneumonia detection', sub: 'Custom CNN vs ResNet-18', status: 'Complete',
      line: 'A transfer learning model that cut missed healthy cases by almost two thirds compared with a CNN built from scratch.',
      stack: ['PyTorch', 'torchvision', 'scikit-learn', 'OpenCV'],
      stats: [['89.3%', 'test accuracy'], ['0.32 → 0.90', 'Normal recall'], ['0.89', 'Pneumonia recall']],
      links: [{ t: 'Repo', h: 'https://github.com/weepull/Pneumonia-Detection-CNN-ResNet' }],
    },
    {
      id: 'cyclegan', name: 'Image style transfer with CycleGAN', sub: 'Published, IRJMETS 2025', status: 'Published',
      line: 'Turns ordinary landscape photos into Monet style paintings without ever seeing a matched before and after pair.',
      stack: ['PyTorch'],
      stats: [['8.39M', 'params per generator'], ['50', 'epochs on Monet2Photo']],
      links: [{ t: 'Paper', h: 'https://doi.org/10.56726/IRJMETS75399' }, { t: 'Repo', h: 'https://github.com/weepull/Image-Style-Transfer-Using-CycleGAN' }],
      img: ['assets/cyclegan_photo_input.jpg', 'assets/cyclegan_monet_output.jpg'],
    },
    {
      id: 'cxr', name: 'Chest X-ray anomaly detection', sub: 'Sep 2025 to Jun 2026', status: 'Research',
      line: 'Finding lung abnormalities without labelled data, then summarising them in radiology style language.',
      stack: ['Swin Transformer', 'PadChest'], stats: [],
      links: [], paper: 'Accepted at ICNDIA 2026, AIT Pune',
    },
  ],
  experience: [
    { org: 'Faible Media (Graphics India)', role: 'AI Developer, Video Generation', when: 'Oct 2026 to Present',
      pts: ['Train LoRAs on video diffusion models for 5+ distinct 3D animation styles, to keep style, motion and physics consistent across generations.', 'Work across a production pipeline of depth masking, re-texturing and motion capture driven character motion.', 'Currently improving native output resolution and prompt adherence on cloud GPUs.'] },
    { org: 'Faible Media (Graphics India)', role: 'Prompt Engineer', when: 'May 2026 to Oct 2026',
      pts: ['Designed and tested prompts across two production video and image models (Seedance 2.0, Nano Banana Pro), diagnosing failure modes and output variance to improve first pass reliability.'] },
    { org: 'SAKEC, Mumbai', role: 'B.Tech, Artificial Intelligence and Data Science', when: '2022 to 2026', pts: [] },
  ],
  skills: {
    'ML and vision': 'PyTorch, OpenCV, Ultralytics YOLO, ByteTrack, homography, SigLIP, ResNet, Swin Transformer, CycleGAN, Grad-CAM, anomaly detection, LightGBM',
    'Generative video': 'video diffusion models, LoRA training, depth masking, motion capture, prompt design',
    'Data': 'DuckDB, SQL basics',
    'Languages and tools': 'Python, Java, C, Git, Colab',
  },
  pubs: [
    { s: 'Published', t: 'Image Style Transfer Using CycleGAN', v: 'IRJMETS, May 2025', h: 'https://doi.org/10.56726/IRJMETS75399' },
    { s: 'Accepted', t: 'Chest X-Ray Report Summarization using Vision-Text Transformer with Multimodal Deep Learning', v: 'ICNDIA 2026, AIT Pune' },
  ],
  cert: 'Advanced Learning Algorithms, DeepLearning.AI and Stanford University (Coursera)',
};

// ---------- plain semantic renderers; each mock styles and animates them its own way ----------
VP.ext = h => (h.startsWith('http') ? ' target="_blank" rel="noopener"' : '');
VP.projectHTML = (p, i) => `
  <article class="proj${p.small ? ' small' : ''}" data-i="${i}" id="p-${p.id}">
    <div class="proj-top mono"><span class="num">${String(i + 1).padStart(2, '0')}</span><span class="badge" data-s="${p.status}">${p.status}</span></div>
    <h3>${p.name}</h3>
    <div class="proj-sub serif-i">${p.sub}</div>
    <p class="proj-line">${p.line}</p>
    ${p.stats && p.stats.length ? `<dl class="stats">${p.stats.map(s => `<div><dt>${s[0]}</dt><dd>${s[1]}</dd></div>`).join('')}</dl>` : ''}
    ${p.img === null ? `<div class="ph mono">Screenshot needed: Halfspace match viewer</div>` : ''}
    ${p.img ? `<div class="pair"><figure><img src="${p.img[0]}" alt="Landscape photo input"><figcaption class="mono">Photo in</figcaption></figure><figure><img src="${p.img[1]}" alt="Monet style output"><figcaption class="mono">Monet out</figcaption></figure></div>` : ''}
    ${p.note ? `<p class="note-s">${p.note}</p>` : ''}
    ${p.paper ? `<p class="note-s">${p.paper}</p>` : ''}
    <ul class="tags mono">${p.stack.map(s => `<li>${s}</li>`).join('')}</ul>
    ${p.links.length ? `<div class="plinks">${p.links.map(l => `<a href="${l.h}"${VP.ext(l.h)} data-cursor="open">${l.t} ↗</a>`).join('')}</div>` : ''}
  </article>`;
VP.workHTML = () => VP.C.projects.map(VP.projectHTML).join('');
VP.expHTML = () => VP.C.experience.map(e => `
  <div class="exp"><div class="mono when">${e.when}</div><div><h4>${e.role}</h4><div class="org serif-i">${e.org}</div>${e.pts.length ? `<ul>${e.pts.map(p => `<li>${p}</li>`).join('')}</ul>` : ''}</div></div>`).join('');
VP.pubsHTML = () => VP.C.pubs.map(p => `<div class="pub"><span class="mono">${p.s}</span> ${p.h ? `<a href="${p.h}" target="_blank" rel="noopener">${p.t} ↗</a>` : p.t} <span class="serif-i">${p.v}</span></div>`).join('');
VP.skillsHTML = () => Object.entries(VP.C.skills).map(([k, v]) => `<div class="skill"><span class="mono">${k}</span><p>${v}</p></div>`).join('');
VP.linksHTML = () => VP.C.links.map(l => `<a class="clink" href="${l.href}"${VP.ext(l.href)} data-cursor="${l.label === 'Email' ? 'write' : 'open'}"><span class="mono">${l.label}</span><b>${l.text}</b></a>`).join('');
