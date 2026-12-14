import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/* --- 0. Hiệu ứng chữ 中央工学校OSAKA ở màn hình Loading --- */
(function initChuohLoading() {
  const screen = document.getElementById('loading-screen');
  const textEl = document.getElementById('loading-text');
  if (!screen || !textEl) return;

  const rawText = textEl.textContent.trim();
  textEl.textContent = '';

  [...rawText].forEach((ch, idx) => {
    const span = document.createElement('span');
    span.className = 'loading-char';
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    span.style.animationDelay = `${idx * 0.08}s`;
    textEl.appendChild(span);
  });

  const hideLoading = () => {
    setTimeout(() => {
      screen.classList.add('is-done');
    }, 600);
  };

  if (document.readyState === 'complete') {
    hideLoading();
  } else {
    window.addEventListener('load', hideLoading, { once: true });
    setTimeout(hideLoading, 2500);
  }
})();

/* --- 0b. Background chuyển động 中央工学校 OSAKA (IT / 製造 / 建築) --- */
(function initSchoolBackground() {
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let tick = 0;

  const TEXT_RGB = [8, 71, 45]; // #08472d
  const GREEN_PALETTE = [
    [8, 71, 45],
    [16, 185, 129],
    [13, 148, 136],
    [21, 128, 61],
    [5, 150, 105],
    [20, 184, 166]
  ];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  window.addEventListener('resize', resize);
  resize();

  function estimateRadius(type, label, size) {
    if (type === 'word') {
      const len = label === 'IT' ? 2.2 : label.length * 1.25;
      return Math.max(size * 0.95, size * len * 0.6) + 24;
    }
    if (type === 'school') {
      return size * label.length * 0.5 + 26;
    }
    return size * 0.9 + 18;
  }

  const specs = [
    { type: 'school', label: '学校法人 中央工学校', size: 18 },
    { type: 'school', label: '中央工学校 OSAKA', size: 20 },
    { type: 'school', label: '学校法人 中央工学校', size: 16 },
    { type: 'school', label: '中央工学校 OSAKA', size: 18 },
    { type: 'word', label: 'IT', size: 26 },
    { type: 'word', label: '製造', size: 24 },
    { type: 'word', label: '建築', size: 24 },
    { type: 'word', label: 'IT', size: 22 },
    { type: 'word', label: '製造', size: 22 },
    { type: 'word', label: '建築', size: 22 },
    { type: 'word', label: 'IT', size: 28 },
    { type: 'word', label: '製造', size: 26 },
    { type: 'word', label: '建築', size: 26 },
    { type: 'hammer', label: '', size: 28 },
    { type: 'grid-node', label: '', size: 28 },
    { type: 'gear', label: '', size: 30 },
    { type: 'hammer', label: '', size: 24 },
    { type: 'grid-node', label: '', size: 24 },
    { type: 'gear', label: '', size: 26 }
  ];

  const items = [];

  function placeNonOverlapping(newItem, existing) {
    for (let attempt = 0; attempt < 90; attempt++) {
      const x = 110 + Math.random() * Math.max(120, width - 220);
      const y = 70 + Math.random() * Math.max(120, height - 140);
      const ok = existing.every((other) => {
        const dx = x - other.x;
        const dy = y - other.y;
        const minDist = newItem.radius + other.radius;
        return dx * dx + dy * dy >= minDist * minDist;
      });
      if (ok) {
        newItem.x = x;
        newItem.y = y;
        return;
      }
    }
    newItem.x = Math.random() * width;
    newItem.y = Math.random() * height;
  }

  specs.forEach((sp, i) => {
    const isText = sp.type === 'word' || sp.type === 'school';
    const rgb = isText ? TEXT_RGB : GREEN_PALETTE[i % GREEN_PALETTE.length];
    const radius = estimateRadius(sp.type, sp.label, sp.size);
    const item = {
      ...sp,
      rgb,
      radius,
      x: 0,
      y: 0,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -0.14 - Math.random() * 0.16,
      angle: isText ? (Math.random() - 0.5) * 0.1 : Math.random() * Math.PI * 2,
      vAngle: isText ? (Math.random() - 0.5) * 0.0005 : (Math.random() - 0.5) * 0.003,
      alpha:
        sp.type === 'word'
          ? 0.36 + Math.random() * 0.12
          : sp.type === 'school'
          ? 0.32 + Math.random() * 0.1
          : 0.11 + Math.random() * 0.07
    };
    placeNonOverlapping(item, items);
    items.push(item);
  });

  function drawBlueprintGrid(offset) {
    const step = 48;
    ctx.save();
    ctx.lineWidth = 1;

    const shiftX = offset % step;
    const shiftY = (offset * 0.5) % step;

    ctx.strokeStyle = 'rgba(13, 148, 136, 0.08)';
    for (let x = -step + shiftX; x < width + step; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(16, 185, 129, 0.08)';
    for (let y = -step + shiftY; y < height + step; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHammer(s) {
    ctx.fillRect(-s * 0.12, -s * 0.45, s * 0.24, s * 1.05);
    ctx.fillRect(-s * 0.55, -s * 0.55, s * 1.1, s * 0.28);
  }

  function drawGridNode(s) {
    ctx.strokeRect(-s * 0.45, -s * 0.45, s * 0.9, s * 0.9);
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.16, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawGear(s) {
    const teeth = 8;
    const outerR = s * 0.55;
    const innerR = s * 0.36;
    ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = (i * Math.PI) / teeth;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function applyRepulsion(activeItems) {
    const strength = 0.055;
    for (let i = 0; i < activeItems.length; i++) {
      for (let j = i + 1; j < activeItems.length; j++) {
        const a = activeItems[i];
        const b = activeItems[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minDist = a.radius + b.radius;

        if (dist > 0.001 && dist < minDist) {
          const overlap = (minDist - dist) / minDist;
          const nx = dx / dist;
          const ny = dy / dist;
          const push = overlap * strength;

          a.vx -= nx * push;
          a.vy -= ny * push;
          b.vx += nx * push;
          b.vy += ny * push;
        }
      }
    }
  }

  function render() {
    tick += 0.4;
    ctx.clearRect(0, 0, width, height);
    drawBlueprintGrid(tick);

    applyRepulsion(items);

    for (const it of items) {
      it.x += it.vx;
      it.y += it.vy;
      it.angle += it.vAngle;

      it.vx *= 0.99;
      if (Math.abs(it.vx) < 0.04) {
        it.vx += (Math.random() - 0.5) * 0.015;
      }
      if (it.vy > -0.1) it.vy = -0.14;
      if (it.vy < -0.45) it.vy = -0.32;

      if (it.y < -it.radius - 20) {
        it.y = height + it.radius + 20;
        it.x = 80 + Math.random() * Math.max(80, width - 160);
      }
      if (it.x < -it.radius - 20) it.x = width + it.radius + 20;
      if (it.x > width + it.radius - 20) it.x = -it.radius - 20;

      const [r, g, b] = it.rgb;
      ctx.save();
      ctx.translate(it.x, it.y);
      ctx.rotate(it.angle);
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${it.alpha})`;
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${it.alpha})`;
      ctx.lineWidth = 1.5;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (it.type === 'word' || it.type === 'school') {
        ctx.font = `800 ${it.size}px "Hiragino Sans", "Meiryo", sans-serif`;
        ctx.fillText(it.label, 0, 0);
      } else if (it.type === 'hammer') {
        drawHammer(it.size);
      } else if (it.type === 'grid-node') {
        drawGridNode(it.size);
      } else if (it.type === 'gear') {
        drawGear(it.size);
      }

      ctx.restore();
    }

    requestAnimationFrame(render);
  }

  render();
})();

/* --- Cấu hình dữ liệu từng môn (Kenchiku / IT / Monozukuri) --- */
const SUBJECT_CONFIG = {
  kenchiku: {
    slides: [
      { src: 'https://picsum.photos/id/1040/600/380', alt: '建築 1' },
      { src: 'https://picsum.photos/id/1031/600/380', alt: '建築 2' },
      { src: 'https://picsum.photos/id/1029/600/380', alt: '建築 3' },
      { src: 'https://picsum.photos/id/1015/600/380', alt: '建築 4' }
    ],
    mediaType: '3d',
    modelUrl: null
  },
  it: {
    slides: [
      { src: 'https://picsum.photos/id/180/600/380', alt: 'IT 1' },
      { src: 'https://picsum.photos/id/0/600/380', alt: 'IT 2' },
      { src: 'https://picsum.photos/id/160/600/380', alt: 'IT 3' },
      { src: 'https://picsum.photos/id/20/600/380', alt: 'IT 4' }
    ],
    mediaType: 'video',
    videoUrl: null
  },
  monozukuri: {
    slides: [
      { src: 'https://picsum.photos/id/250/600/380', alt: '製造 1' },
      { src: 'https://picsum.photos/id/366/600/380', alt: '製造 2' },
      { src: 'https://picsum.photos/id/433/600/380', alt: '製造 3' },
      { src: 'https://picsum.photos/id/532/600/380', alt: '製造 4' }
    ],
    mediaType: '3d',
    modelUrl: null
  }
};

/* --- 1. Khởi tạo Carousel cho từng môn --- */
function initCarousel(blockEl, slidesData) {
  const stage = blockEl.querySelector('.image-stage');
  const prevBtn = blockEl.querySelector('.arrow-prev');
  const nextBtn = blockEl.querySelector('.arrow-next');
  const total = slidesData.length;
  let currentIndex = 0;

  stage.innerHTML = '';

  const cards = slidesData.map((item, idx) => {
    const card = document.createElement('div');
    card.className = 'slide-card';

    const img = document.createElement('img');
    img.src = item.src;
    img.alt = item.alt;
    img.loading = 'lazy';

    img.addEventListener('error', () => {
      img.remove();
      card.textContent = item.alt;
    });

    card.appendChild(img);
    stage.appendChild(card);

    card.addEventListener('click', () => {
      if (idx !== currentIndex) {
        currentIndex = idx;
        updateClasses();
      }
    });

    return card;
  });

  function updateClasses() {
    const prevIndex = (currentIndex - 1 + total) % total;
    const nextIndex = (currentIndex + 1) % total;

    cards.forEach((card, idx) => {
      card.classList.remove('is-active', 'is-prev', 'is-next', 'is-hidden');
      if (idx === currentIndex) {
        card.classList.add('is-active');
      } else if (idx === prevIndex) {
        card.classList.add('is-prev');
      } else if (idx === nextIndex) {
        card.classList.add('is-next');
      } else {
        card.classList.add('is-hidden');
      }
    });
  }

  prevBtn.addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + total) % total;
    updateClasses();
  });

  nextBtn.addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % total;
    updateClasses();
  });

  updateClasses();

  setInterval(() => {
    currentIndex = (currentIndex + 1) % total;
    updateClasses();
  }, 3000);
}

/* --- 2. Khởi tạo Three.js 3D Viewer cho từng môn --- */
function init3DViewer(container, subjectKey, modelUrl) {
  if (!container) return;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x000000);

  const width = container.clientWidth || 640;
  const height = container.clientHeight || 310;

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
  camera.position.set(2.4, 1.8, 3.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;

  controls.mouseButtons = {
    LEFT: THREE.MOUSE.PAN,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.ROTATE
  };

  renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(4, 6, 5);
  scene.add(dirLight);

  const gridHelper = new THREE.GridHelper(6, 12, 0x334155, 0x1e293b);
  scene.add(gridHelper);

  let sampleMesh = null;

  if (modelUrl) {
    const loader = new GLTFLoader();
    loader.load(
      modelUrl,
      (gltf) => {
        scene.add(gltf.scene);
      },
      undefined,
      (err) => {
        console.error(`Lỗi tải model ${subjectKey}:`, err);
      }
    );
  } else {
    const geo =
      subjectKey === 'kenchiku'
        ? new THREE.BoxGeometry(1.4, 1.4, 1.4)
        : new THREE.TorusKnotGeometry(0.65, 0.22, 100, 16);
    const mat = new THREE.MeshStandardMaterial({
      color: subjectKey === 'kenchiku' ? 0x10b981 : 0x38bdf8,
      roughness: 0.35,
      metalness: 0.2
    });
    sampleMesh = new THREE.Mesh(geo, mat);
    sampleMesh.position.y = 0.85;
    scene.add(sampleMesh);
  }

  window.addEventListener('resize', () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  function animate() {
    requestAnimationFrame(animate);
    if (sampleMesh) {
      sampleMesh.rotation.y += 0.004;
    }
    controls.update();
    renderer.render(scene, camera);
  }

  animate();
}

/* --- 2b. Khởi tạo khung Video cho IT --- */
function initVideoBox(container, videoUrl) {
  if (!container) return;
  container.innerHTML = '';

  if (videoUrl) {
    const video = document.createElement('video');
    video.src = videoUrl;
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    container.appendChild(video);
  } else {
    const placeholder = document.createElement('div');
    placeholder.className = 'video-placeholder';
    placeholder.textContent = 'Chưa gắn video (đặt videoUrl trong SUBJECT_CONFIG.it.videoUrl)';
    container.appendChild(placeholder);
  }
}

/* --- Khởi chạy tất cả các khối môn học (chỉ bọc .image-carousel-row vào .carousel-band) --- */
document.querySelectorAll('.subject-block').forEach((blockEl) => {
  const rowEl = blockEl.querySelector('.image-carousel-row');
  if (rowEl && !rowEl.parentElement.classList.contains('carousel-band')) {
    const band = document.createElement('div');
    band.className = 'carousel-band';
    rowEl.parentNode.insertBefore(band, rowEl);
    band.appendChild(rowEl);
  }

  const subjectKey = blockEl.dataset.subject;
  const cfg = SUBJECT_CONFIG[subjectKey];
  if (!cfg) return;

  initCarousel(blockEl, cfg.slides);

  if (cfg.mediaType === 'video') {
    initVideoBox(blockEl.querySelector('.video-box'), cfg.videoUrl);
  } else {
    init3DViewer(blockEl.querySelector('.model-box'), subjectKey, cfg.modelUrl);
  }
});

/* --- 3. Chatbot hỗ trợ sinh viên (VI / JA) + Liên kết LINE --- */
const CHAT_I18N = {
  vi: {
    langBtn: '日本語',
    title: 'Hỗ Trợ Sinh Viên',
    subtitle: 'Trực tuyến • Nhà trường',
    placeholder: 'Nhập câu hỏi của bạn...',
    send: 'Gửi',
    lineBtn: 'LINE Liên kết nhà trường',
    welcome:
      'Xin chào! Mình là trợ lý hỗ trợ sinh viên.\nBạn cần tìm hiểu về ngành học (建築 / IT / 製造), 3D/video giới thiệu hay thông tin nhà trường?',
    quickReplies: [
      'Ngành 建築 (Kenchiku)',
      'Ngành IT',
      'Ngành 製造 (Monozukuri)',
      'Cách xem 3D & Video'
    ],
    replies: {
      kenchiku:
        'Ngành 建築 (Kenchiku) tập trung vào kiến thức nền tảng kiến trúc, thiết kế - vẽ kỹ thuật, mô hình 3D và thao tác AutoCAD / Autodesk Inventor.',
      it:
        'Ngành IT tập trung vào kiến thức nền tảng CNTT, lập trình Python, làm web với HTML/JavaScript, kỹ năng tin học văn phòng và có video giới thiệu ở mục 紹介動画.',
      monozukuri:
        'Ngành 製造 (Monozukuri) tập trung vào thiết kế cơ khí, chi tiết máy, bản vẽ thiết kế và mô hình 3D với AutoCAD / Autodesk Inventor.',
      guide3d:
        'Với khung 3D: kéo chuột trái để di chuyển, kéo chuột phải để xoay 360°, cuộn để phóng to/thu nhỏ. Với mục IT: xem trực tiếp tại khung 紹介動画.',
      fallback:
        'Cảm ơn câu hỏi của bạn! Bạn có thể bấm các nút gợi ý phía trên hoặc hỏi cụ thể về 建築, IT, 製造 hay 3D/video nhé.'
    }
  },
  ja: {
    langBtn: 'Tiếng Việt',
    title: '学生サポートAI',
    subtitle: 'オンライン • 学校案内',
    placeholder: '質問を入力してください...',
    send: '送信',
    lineBtn: '学校公式LINEと連携',
    welcome:
      'こんにちは！学生サポートチャットボットです。\n建築・IT・製造の各学科や、3Dモデル・紹介動画についてご案内できます。',
    quickReplies: [
      '建築について',
      'ITについて',
      '製造について',
      '3D・動画の使い方'
    ],
    replies: {
      kenchiku:
        '建築分野では、建築の基礎知識から設計・製図、3Dモデリング、AutoCADやAutodesk Inventorなどの実践スキルを学びます。',
      it:
        'IT分野では、IT基礎、Pythonプログラミング、HTML・JavaScriptによるWeb制作、Office活用を学びます。紹介動画もご覧ください。',
      monozukuri:
        '製造（ものづくり）分野では、機械設計や機械部品の製図・3DモデリングをAutoCADやAutodesk Inventorなどで実践的に学びます。',
      guide3d:
        '3Dモデルは「左ドラッグで移動」「右ドラッグで360°回転」「スクロールで拡大縮小」ができます。ITは紹介動画をご確認ください。',
      fallback:
        'ご質問ありがとうございます。「建築」「IT」「製造」や「3D」などのキーワードで質問してみてください。'
    }
  }
};

let currentLang = 'vi';

const chatFab = document.getElementById('chat-fab');
const chatPopup = document.getElementById('chat-popup');
const closeChatBtn = document.getElementById('close-chat-btn');
const langToggleBtn = document.getElementById('lang-toggle');
const quickRepliesEl = document.getElementById('quick-replies');
const chatMessagesEl = document.getElementById('chat-messages');
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const sendBtn = document.getElementById('send-btn');
const botTitleEl = document.getElementById('bot-title');
const botSubtitleEl = document.getElementById('bot-subtitle');
const lineLinkBtn = document.getElementById('line-link-btn');

function appendMessage(text, sender = 'bot') {
  const msgDiv = document.createElement('div');
  msgDiv.className = `message ${sender}`;
  msgDiv.textContent = text;
  chatMessagesEl.appendChild(msgDiv);
  chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
}

function showTypingIndicator() {
  const typingDiv = document.createElement('div');
  typingDiv.className = 'typing-indicator';
  typingDiv.id = 'typing-indicator';
  typingDiv.innerHTML =
    '<span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>';
  chatMessagesEl.appendChild(typingDiv);
  chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
}

function removeTypingIndicator() {
  const el = document.getElementById('typing-indicator');
  if (el) el.remove();
}

function getBotReply(rawText) {
  const q = rawText.toLowerCase();
  const r = CHAT_I18N[currentLang].replies;

  if (q.includes('建築') || q.includes('kenchiku') || q.includes('cad') || q.includes('kiến trúc')) {
    return r.kenchiku;
  }
  if (q.includes('it') || q.includes('python') || q.includes('web') || q.includes('動画') || q.includes('video')) {
    return r.it;
  }
  if (q.includes('製造') || q.includes('monozukuri') || q.includes('ものづくり') || q.includes('cơ khí') || q.includes('chế tạo')) {
    return r.monozukuri;
  }
  if (q.includes('3d') || q.includes(' xoay') || q.includes('xoay') || q.includes('chuột') || q.includes('使い方') || q.includes('cách xem')) {
    return r.guide3d;
  }
  return r.fallback;
}

function renderQuickReplies() {
  const items = CHAT_I18N[currentLang].quickReplies;
  quickRepliesEl.innerHTML = '';
  items.forEach((label) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quick-btn';
    btn.textContent = label;
    btn.addEventListener('click', () => handleUserMessage(label));
    quickRepliesEl.appendChild(btn);
  });
}

function applyChatLanguage(resetWelcome = false) {
  const dict = CHAT_I18N[currentLang];
  langToggleBtn.textContent = dict.langBtn;
  botTitleEl.textContent = dict.title;
  botSubtitleEl.textContent = dict.subtitle;
  chatInput.placeholder = dict.placeholder;
  sendBtn.textContent = dict.send;
  if (lineLinkBtn) {
    lineLinkBtn.textContent = dict.lineBtn;
  }
  renderQuickReplies();

  if (resetWelcome || chatMessagesEl.children.length === 0) {
    chatMessagesEl.innerHTML = '';
    appendMessage(dict.welcome, 'bot');
  }
}

function handleUserMessage(text) {
  const trimmed = text.trim();
  if (!trimmed) return;

  appendMessage(trimmed, 'user');
  chatInput.value = '';
  showTypingIndicator();

  setTimeout(() => {
    removeTypingIndicator();
    appendMessage(getBotReply(trimmed), 'bot');
  }, 450);
}

chatFab.addEventListener('click', () => {
  const isOpen = chatPopup.classList.toggle('is-open');
  chatFab.setAttribute('aria-expanded', String(isOpen));
  if (isOpen) {
    chatInput.focus();
  }
});

closeChatBtn.addEventListener('click', () => {
  chatPopup.classList.remove('is-open');
  chatFab.setAttribute('aria-expanded', 'false');
});

langToggleBtn.addEventListener('click', () => {
  currentLang = currentLang === 'vi' ? 'ja' : 'vi';
  applyChatLanguage(true);
});

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  handleUserMessage(chatInput.value);
});

applyChatLanguage(true);