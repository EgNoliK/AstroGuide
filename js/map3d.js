import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// ==========================================
// 1. ИНИЦИАЛИЗАЦИЯ СЦЕНЫ
// ==========================================
const container = document.getElementById('threejs-container');
const width = container.clientWidth;
const height = container.clientHeight || 600;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x05080f);

const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 5000);
camera.position.set(0, 0, 600);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(width, height);
renderer.setPixelRatio(window.devicePixelRatio);
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.autoRotate = false;
controls.minDistance = 50;   // Ближе 50 не подпустит
controls.maxDistance = 2500; // Дальше 2500 не отпустит

// ==========================================
// 2. ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
// ==========================================
function raDecToCartesian(raHours, decDegrees, distance = 800) {
  const raRad = (raHours * 15) * (Math.PI / 180); 
  const decRad = decDegrees * (Math.PI / 180);
  const x = distance * Math.cos(decRad) * Math.cos(raRad);
  const y = distance * Math.sin(decRad);
  const z = distance * Math.cos(decRad) * Math.sin(raRad);
  return new THREE.Vector3(x, y, z);
}

// Текстура для свечения звезд
function createGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0.0, 'rgba(255, 255, 255, 1)');
  gradient.addColorStop(0.2, 'rgba(255, 255, 255, 0.8)');
  gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.2)');
  gradient.addColorStop(1.0, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

// Подписи к звезде
function createTextSprite(text, color = '#ffffff', fontSize = 24) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  ctx.font = `bold ${fontSize}px Arial`;
  const metrics = ctx.measureText(text);
  const width = metrics.width + 40;
  const height = fontSize + 40;
  
  canvas.width = width;
  canvas.height = height;
  
  ctx.font = `bold ${fontSize}px Arial`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.9)';
  ctx.shadowBlur = 8;
  ctx.fillText(text, width / 2, height / 2);
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  
  const material = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: false, // Чтобы текст всегда был виден поверх
    depthWrite: false
  });
  
  const sprite = new THREE.Sprite(material);
  const scale = 1.5; 
  sprite.scale.set(width * scale, height * scale, 1);
  
  return sprite;
}

// ==========================================
// 3. ЗВЁЗДЫ
// ==========================================
const starData = [
  { name: 'Сириус', ra: 6.752, dec: -16.716, color: 0xaaccff, size: 3 },
  { name: 'Канопус', ra: 6.399, dec: -52.696, color: 0xfff4e8, size: 2.5 },
  { name: 'Арктур', ra: 14.261, dec: 19.182, color: 0xffccaa, size: 2.5 },
  { name: 'Вега', ra: 18.615, dec: 38.784, color: 0xaaccff, size: 2.5 },
  { name: 'Капелла', ra: 5.278, dec: 45.998, color: 0xfff4e8, size: 2.5 },
  { name: 'Ригель', ra: 5.242, dec: -8.202, color: 0xaaccff, size: 2.5 },
  { name: 'Процион', ra: 7.655, dec: 5.225, color: 0xfff4e8, size: 2 },
  { name: 'Бетельгейзе', ra: 5.919, dec: 7.407, color: 0xff8866, size: 3 },
  { name: 'Альтаир', ra: 19.846, dec: 8.868, color: 0xfff4e8, size: 2 },
  { name: 'Альдебаран', ra: 4.599, dec: 16.509, color: 0xffaa66, size: 2 },
  { name: 'Антарес', ra: 16.490, dec: -26.432, color: 0xff6644, size: 2.5 },
  { name: 'Спика', ra: 13.420, dec: -11.161, color: 0xaaccff, size: 2 },
  { name: 'Поллукс', ra: 7.755, dec: 28.026, color: 0xffccaa, size: 2 },
  { name: 'Фомальгаут', ra: 22.961, dec: -29.622, color: 0xffffff, size: 2 },
  { name: 'Денеб', ra: 20.690, dec: 45.280, color: 0xaaccff, size: 2 },
  { name: 'Регул', ra: 10.139, dec: 11.967, color: 0xaaccff, size: 2 }
];

const starGlowTexture = createGlowTexture();
const starSprites = [];

starData.forEach(star => {
  const pos = raDecToCartesian(star.ra, star.dec, 800);
  
  const material = new THREE.SpriteMaterial({
    map: starGlowTexture,
    color: star.color,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
    transparent: true
  });

  const sprite = new THREE.Sprite(material);
  sprite.position.copy(pos);
  
  // Задаем размер
  const baseScale = star.size * 15;
  sprite.scale.set(baseScale, baseScale, 1);
  
  sprite.renderOrder = 1;
  sprite.userData.starInfo = star; 
  sprite.userData.originalScale = baseScale; // ВАЖНО для ховера
  
  scene.add(sprite);
  starSprites.push(sprite);

  const label = createTextSprite(star.name, '#ffffff', 24);
  label.position.copy(pos);
  label.position.y += star.size * 6 + 10;
  scene.add(label);
});

// ==========================================
// 3.5. СОЗВЕЗДИЕ ОРИОНА
// ==========================================
const orionStars = [
  { ra: 5.919, dec: 7.407 },  // Бетельгейзе
  { ra: 5.418, dec: 6.349 },  // Беллатрикс
  { ra: 5.533, dec: -0.299 }, // Альнилам
  { ra: 5.242, dec: -8.202 }, // Ригель
  { ra: 5.679, dec: -1.942 }, // Минтака
  { ra: 5.795, dec: -9.669 }  // Сайф
];

// Соединяем по индексам (как рисовать линии)
const orionLines = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [1, 5]];

const orionPoints = orionStars.map(s => raDecToCartesian(s.ra, s.dec, 800));
const lineMaterial = new THREE.LineBasicMaterial({ color: 0x4a7dff, transparent: true, opacity: 0.5 });

orionLines.forEach(([start, end]) => {
  const geometry = new THREE.BufferGeometry().setFromPoints([
    orionPoints[start],
    orionPoints[end]
  ]);
  const line = new THREE.Line(geometry, lineMaterial);
  scene.add(line);
});

// Добавим подпись Ориону
const orionCenter = orionPoints[2]; // Берем центральную звезду (Альнилам)
const orionLabel = createTextSprite('Орион', '#4a7dff', 20);
orionLabel.position.copy(orionCenter);
orionLabel.position.y += 40;
scene.add(orionLabel);
// ==========================================
// 4. ПЛАНЕТЫ И ЛУНА
// ==========================================
const date = new Date();
const observer = new Astronomy.Observer(55.75, 37.61, 0);
const planetGroup = new THREE.Group();

const planets = [
  { name: 'Меркурий', body: Astronomy.Body.Mercury, color: 0xaaaaaa, size: 5 },
  { name: 'Венера', body: Astronomy.Body.Venus, color: 0xffcc88, size: 7 },
  { name: 'Марс', body: Astronomy.Body.Mars, color: 0xff6644, size: 6 },
  { name: 'Юпитер', body: Astronomy.Body.Jupiter, color: 0xddccaa, size: 9 },
  { name: 'Сатурн', body: Astronomy.Body.Saturn, color: 0xeeddaa, size: 8 }
];

planets.forEach(planet => {
  const eq = Astronomy.Equator(planet.body, date, observer, true, true);
  const position = raDecToCartesian(eq.ra, eq.dec, 600);
  
  const geometry = new THREE.SphereGeometry(planet.size, 16, 16);
  const material = new THREE.MeshBasicMaterial({ color: planet.color });
  const sphere = new THREE.Mesh(geometry, material);
  sphere.position.copy(position);
  
  planetGroup.add(sphere);
  
  const label = createTextSprite(planet.name, '#ffcc88', 28);
  label.position.copy(position);
  label.position.y += planet.size * 3 + 15;
  planetGroup.add(label);
});
scene.add(planetGroup);

// Луна
const moonEq = Astronomy.Equator(Astronomy.Body.Moon, date, observer, true, true);
const moonPos = raDecToCartesian(moonEq.ra, moonEq.dec, 550);
const moonMesh = new THREE.Mesh(
  new THREE.SphereGeometry(8, 16, 16),
  new THREE.MeshBasicMaterial({ color: 0xcccccc })
);
moonMesh.position.copy(moonPos);
scene.add(moonMesh);

// ==========================================
// 5. МЛЕЧНЫЙ ПУТЬ
// ==========================================
function createMilkyWay() {
  const geometry = new THREE.SphereGeometry(2000, 64, 64);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    uniforms: {},
    vertexShader: `
      varying vec3 vPosition;
      void main() {
        vPosition = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vPosition;
      float hash(vec3 p) {
        p = fract(p * 0.3183099 + .1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }
      void main() {
        vec3 dir = normalize(vPosition);
        float lat = asin(dir.y);
        float band = exp(-abs(lat) * 15.0); 
        float noise = hash(dir * 50.0) * 0.5 + 0.5;
        noise *= hash(dir * 100.0) * 0.3 + 0.7;
        vec3 coreColor = vec3(0.3, 0.4, 0.7); 
        vec3 dustColor = vec3(0.6, 0.5, 0.4);
        vec3 color = mix(coreColor, dustColor, noise * 0.4);
        float intensity = band * (0.1 + noise * 0.3); 
        intensity += 0.01; 
        gl_FragColor = vec4(color * intensity, intensity);
      }
    `
  });
  const milkyWay = new THREE.Mesh(geometry, material);
  scene.add(milkyWay);
}
createMilkyWay();

// ==========================================
// 6. ИНТЕРАКТИВНОСТЬ (RAYCASTER)
// ==========================================
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const canvas = renderer.domElement;

// Обновляем позицию мыши
canvas.addEventListener('mousemove', (event) => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
});

// Клик
const starModal = new bootstrap.Modal(document.getElementById('starModal'));
const modalTitle = document.getElementById('starModalTitle');
const modalRa = document.getElementById('starModalRa');
const modalDec = document.getElementById('starModalDec');

canvas.addEventListener('click', () => {
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(starSprites);
  
  if (intersects.length > 0) {
    const hitSprite = intersects[0].object;
    if (hitSprite.userData && hitSprite.userData.starInfo) {
      const starInfo = hitSprite.userData.starInfo;
      
      // Заполняем модальное окно данными
      modalTitle.textContent = starInfo.name;
      modalRa.textContent = `${starInfo.ra}h`;
      modalDec.textContent = `${starInfo.dec}°`;
      
      // Показываем окно
      starModal.show();
    }
  }
});
// Наведение (Hover)
function checkHover() {
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(starSprites);
  
  // Сбрасываем размер
  starSprites.forEach(s => {
    if(s.userData.originalScale) {
      s.scale.set(s.userData.originalScale, s.userData.originalScale, 1);
    }
  });
  
  if (intersects.length > 0) {
    const hovered = intersects[0].object;
    if(hovered.userData.originalScale) {
      const scale = hovered.userData.originalScale * 1.5; // Увеличиваем в 1.5 раза при наведении
      hovered.scale.set(scale, scale, 1);
    }
    document.body.style.cursor = 'pointer';
  } else {
    document.body.style.cursor = 'default';
  }
}

// ==========================================
// 7. УПРАВЛЕНИЕ UI И АНИМАЦИЯ
// ==========================================
document.getElementById('autoRotate').addEventListener('change', (e) => {
  controls.autoRotate = e.target.checked;
});

function animate() {
  requestAnimationFrame(animate);
  
  controls.update();
  checkHover(); // Проверка наведения мышью (для увеличения звезд)
  renderer.render(scene, camera);
}

animate();

// ==========================================
// 8. РЕСАЙЗ ОКНА
// ==========================================
window.addEventListener('resize', () => {
  const newWidth = container.clientWidth;
  const newHeight = container.clientHeight || 600;
  camera.aspect = newWidth / newHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(newWidth, newHeight);
});