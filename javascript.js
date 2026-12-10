import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// --- 0. Loading chữ 中央工学校OSAKA ---
const loadingScreen = document.getElementById('loading-screen');
const loadingTextEl = document.getElementById('loading-text');

if (loadingTextEl) {
  const rawText = loadingTextEl.textContent.trim();
  loadingTextEl.textContent = '';

  [...rawText].forEach((ch, idx) => {
    const span = document.createElement('span');
    span.className = 'loading-char';
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    span.style.animationDelay = `${idx * 0.08}s`;
    loadingTextEl.appendChild(span);
  });
}

function hideLoadingScreen() {
  if (!loadingScreen) return;
  loadingScreen.classList.add('is-done');
}

window.addEventListener('load', () => {
  setTimeout(hideLoadingScreen, 1300);
});
setTimeout(hideLoadingScreen, 3000);

// --- 1. Cấu hình dữ liệu ảnh, file 3D và video cho từng ngành ---
const SUBJECT_DATA = {
  kenchiku: {
    slides: [
      { src: './kenchiku1.jpg', text: 'Kenchiku 1' },
      { src: './kenchiku2.jpg', text: 'Kenchiku 2' },
      { src: './kenchiku3.jpg', text: 'Kenchiku 3' },
      { src: './kenchiku4.jpg', text: 'Kenchiku 4' }
    ],
    modelUrl: './kenchiku-sample.glb',
    fallbackType: 'house'
  },
  it: {
    slides: [
      { src: '', text: 'IT 1' },
      { src: '', text: 'IT 2' },
      { src: '', text: 'IT 3' },
      { src: '', text: 'IT 4' }
    ],
    videoUrl: './it-intro.mp4'
  },
  monozukuri: {
    slides: [
      { src: '', text: 'Monozukuri 1' },
      { src: '', text: 'Monozukuri 2' },
      { src: '', text: 'Monozukuri 3' },
      { src: '', text: 'Monozukuri 4' }
    ],
    modelUrl: './monozukuri-sample.glb',
    fallbackType: 'monozukuri'
  }
};

const sharedLoader = new GLTFLoader();

// --- 2. Hàm khởi tạo Slide chạy tự động cho từng block ---
function initCarousel(blockEl, slidesData) {
  let slideIndex = 0;
  let autoSlideTimer = null;

  const carouselBox = blockEl.querySelector('.carousel-box');
  const imageStage = blockEl.querySelector('.image-stage');
  const btnPrev = blockEl.querySelector('.arrow-prev');
  const btnNext = blockEl.querySelector('.arrow-next');

  const slideCards = slidesData.map((item) => {
    const card = document.createElement('div');
    card.className = 'slide-card is-hidden';

    if (item.src) {
      const img = document.createElement('img');
      img.src = item.src;
      img.alt = item.text;
      card.appendChild(img);
    } else {
      card.textContent = item.text;
    }

    imageStage.appendChild(card);
    return card;
  });

  function updateSlides(index) {
    const total = slideCards.length;
    const prevIndex = (index - 1 + total) % total;
    const nextIndex = (index + 1) % total;

    slideCards.forEach((card, i) => {
      card.classList.remove('is-active', 'is-prev', 'is-next', 'is-hidden');
      if (i === index) {
        card.classList.add('is-active');
      } else if (i === prevIndex) {
        card.classList.add('is-prev');
      } else if (i === nextIndex) {
        card.classList.add('is-next');
      } else {
        card.classList.add('is-hidden');
      }
    });
  }

  function goNextSlide() {
    slideIndex = (slideIndex + 1) % slidesData.length;
    updateSlides(slideIndex);
  }

  function goPrevSlide() {
    slideIndex = (slideIndex - 1 + slidesData.length) % slidesData.length;
    updateSlides(slideIndex);
  }

  function startAutoSlide() {
    stopAutoSlide();
    autoSlideTimer = setInterval(goNextSlide, 2600);
  }

  function stopAutoSlide() {
    if (autoSlideTimer) {
      clearInterval(autoSlideTimer);
      autoSlideTimer = null;
    }
  }

  btnNext.addEventListener('click', () => {
    goNextSlide();
    startAutoSlide();
  });

  btnPrev.addEventListener('click', () => {
    goPrevSlide();
    startAutoSlide();
  });

  carouselBox.addEventListener('mouseenter', stopAutoSlide);
  carouselBox.addEventListener('mouseleave', startAutoSlide);

  updateSlides(slideIndex);
  startAutoSlide();
}

// --- 3. Hàm khởi tạo Video giới thiệu cho mục IT ---
function initVideoBox(blockEl, videoUrl) {
  const container = blockEl.querySelector('.video-box');
  if (!container) return;

  container.innerHTML = '';

  const placeholder = document.createElement('div');
  placeholder.className = 'video-placeholder';
  placeholder.textContent = 'Webサイト紹介動画（videoUrl に動画パスを設定してください）';
  container.appendChild(placeholder);

  if (!videoUrl) return;

  const video = document.createElement('video');
  video.src = videoUrl;
  video.controls = true;
  video.playsInline = true;
  video.preload = 'metadata';
  video.style.display = 'none';

  video.addEventListener('loadedmetadata', () => {
    placeholder.style.display = 'none';
    video.style.display = 'block';
  });

  video.addEventListener('error', () => {
    video.style.display = 'none';
    placeholder.style.display = 'block';
    placeholder.textContent = '動画ファイルが見つかりません（パスを確認してください）';
  });

  container.appendChild(video);
}

// --- 4. Các mô hình mẫu dự phòng khi chưa có file .glb ---
function createFallbackModel(type) {
  const group = new THREE.Group();

  if (type === 'monozukuri') {
    const metalMat = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      metalness: 0.55,
      roughness: 0.3
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: '#10b981',
      metalness: 0.35,
      roughness: 0.4
    });

    const plate = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.28, 1.6), metalMat);
    plate.position.y = 0.14;

    const cylinder = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.15, 32), metalMat);
    cylinder.position.set(-0.35, 0.85, 0);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.11, 16, 32), accentMat);
    ring.position.set(0.65, 0.72, 0);
    ring.rotation.y = Math.PI / 4;

    group.add(plate, cylinder, ring);
    return group;
  }

  // Mặc định: nhà gỗ mẫu cho Kenchiku
  const floorMat = new THREE.MeshStandardMaterial({ color: '#c68b59', roughness: 0.75 });
  const wallMat = new THREE.MeshStandardMaterial({ color: '#f3f4f6', roughness: 0.7 });
  const postMat = new THREE.MeshStandardMaterial({ color: '#5c3a21', roughness: 0.7 });
  const roofMat = new THREE.MeshStandardMaterial({ color: '#4b5563', roughness: 0.75 });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.16, 1.9), floorMat);
  floor.position.y = 0.08;
  group.add(floor);

  const wall = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.25, 1.4), wallMat);
  wall.position.set(-0.1, 0.78, 0);
  group.add(wall);

  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.12, 1.7), floorMat);
  deck.position.set(1.15, 0.22, 0);
  group.add(deck);

  const postGeo = new THREE.BoxGeometry(0.1, 1.2, 0.1);
  [-0.7, 0.7].forEach((zPos) => {
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.set(1.38, 0.85, zPos);
    group.add(post);
  });

  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.95, 0.95, 4), roofMat);
  roof.position.set(0.05, 1.88, 0);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.15, 1, 0.9);
  group.add(roof);

  return group;
}

// --- 5. Hàm khởi tạo khung 3D モデル cho Kenchiku và Monozukuri ---
function initViewer3D(blockEl, config) {
  const container = blockEl.querySelector('.model-box');
  if (!container) return;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#000000');

  const camera = new THREE.PerspectiveCamera(
    42,
    container.clientWidth / container.clientHeight,
    0.05,
    1000
  );
  camera.position.set(4.5, 3.0, 5.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.panSpeed = 1.1;
  controls.rotateSpeed = 0.85;
  controls.zoomSpeed = 1.0;
  controls.screenSpacePanning = true;
  controls.minDistance = 0.1;
  controls.maxDistance = 200;
  controls.maxPolarAngle = Math.PI;
  controls.mouseButtons = {
    LEFT: THREE.MOUSE.PAN,
    MIDDLE: THREE.MOUSE.DOLLY,
    RIGHT: THREE.MOUSE.ROTATE
  };

  scene.add(new THREE.AmbientLight(0xffffff, 0.95));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.4);
  dirLight.position.set(8, 12, 8);
  dirLight.castShadow = true;
  scene.add(dirLight);
  const modelGroup = new THREE.Group();
  scene.add(modelGroup);

  function fitToCenter(obj, targetSize = 3.0) {
    const box = new THREE.Box3().setFromObject(obj);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = targetSize / maxDim;

    obj.scale.setScalar(scale);
    obj.position.x = -center.x * scale;
    obj.position.z = -center.z * scale;
    obj.position.y = -box.min.y * scale;

    obj.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
    });

    const fittedBox = new THREE.Box3().setFromObject(obj);
    const fittedCenter = fittedBox.getCenter(new THREE.Vector3());
    controls.target.copy(fittedCenter);
    camera.position.set(
      fittedCenter.x + targetSize * 1.45,
      fittedCenter.y + targetSize * 1.05,
      fittedCenter.z + targetSize * 1.65
    );
    controls.update();
  }

  sharedLoader.load(
    config.modelUrl,
    (gltf) => {
      fitToCenter(gltf.scene, 3.0);
      modelGroup.add(gltf.scene);
    },
    undefined,
    () => {
      const fallback = createFallbackModel(config.fallbackType);
      fitToCenter(fallback, 2.8);
      modelGroup.add(fallback);
    }
  );

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    if (!container.clientWidth || !container.clientHeight) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });
}

// --- 6. Kích hoạt toàn bộ các block trên trang ---
document.querySelectorAll('.subject-block').forEach((blockEl) => {
  const key = blockEl.dataset.subject;
  const data = SUBJECT_DATA[key];
  if (!data) return;

  initCarousel(blockEl, data.slides);

  if (key === 'it') {
    initVideoBox(blockEl, data.videoUrl);
  } else {
    initViewer3D(blockEl, data);
  }
});