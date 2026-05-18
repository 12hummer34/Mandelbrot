const canvas = document.getElementById('mapCanvas');
const ctx = canvas.getContext('2d');
const postBtn = document.getElementById('postBtn');
const autoBtn = document.getElementById('autoBtn');
const contentInput = document.getElementById('contentInput');
const strengthInput = document.getElementById('strengthInput');
const feedList = document.getElementById('feedList');

const width = canvas.width;
const height = canvas.height;
const events = [];
let selected = { x: width * 0.5, y: height * 0.5 };
let autoTimer = null;

const rand = (a, b) => a + Math.random() * (b - a);

function mandelbrotIter(cx, cy, max = 60) {
  let x = 0, y = 0, i = 0;
  while (x * x + y * y <= 4 && i < max) {
    const xt = x * x - y * y + cx;
    y = 2 * x * y + cy;
    x = xt;
    i++;
  }
  return i;
}

function drawBase() {
  const img = ctx.createImageData(width, height);
  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) {
      const x0 = (px / width) * 3.4 - 2.5;
      const y0 = (py / height) * 2.0 - 1.0;
      const m = mandelbrotIter(x0, y0);
      const idx = (py * width + px) * 4;
      const t = m / 60;
      img.data[idx + 0] = Math.floor(10 + 80 * t);
      img.data[idx + 1] = Math.floor(20 + 150 * t);
      img.data[idx + 2] = Math.floor(35 + 200 * t);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function heatColor(v) {
  const t = Math.max(0, Math.min(1, v));
  if (t < 0.33) return [30, 90 + t * 250, 180 + t * 80];
  if (t < 0.66) return [90 + t * 180, 220, 80];
  return [255, 220 - t * 180, 40];
}

function drawOverlay() {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const e of events) {
    const age = (Date.now() - e.time) / 1000;
    const life = Math.max(0, 1 - age / 20);
    if (life <= 0) continue;
    const pulse = 1 + 0.25 * Math.sin(age * 4);
    const radius = e.strength * 9 * pulse;
    const alpha = 0.45 * life;
    const [r, g, b] = heatColor(e.strength / 10);
    const grad = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, radius * 2.5);
    grad.addColorStop(0, `rgba(${r},${g},${b},${alpha})`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(e.x, e.y, radius * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(selected.x, selected.y, 8, 0, Math.PI * 2);
  ctx.stroke();
}

function render() {
  drawBase();
  drawOverlay();
  for (let i = events.length - 1; i >= 0; i--) {
    if ((Date.now() - events[i].time) > 20000) events.splice(i, 1);
  }
  requestAnimationFrame(render);
}

function pushEvent(label, strength, x, y) {
  events.push({ label, strength, x, y, time: Date.now() });
  const li = document.createElement('li');
  li.textContent = `${new Date().toLocaleTimeString('de-DE')} – ${label} @ (${Math.round(x)}, ${Math.round(y)})`;
  feedList.prepend(li);
  while (feedList.children.length > 24) feedList.removeChild(feedList.lastChild);
}

canvas.addEventListener('click', (ev) => {
  const rect = canvas.getBoundingClientRect();
  selected = {
    x: ((ev.clientX - rect.left) / rect.width) * width,
    y: ((ev.clientY - rect.top) / rect.height) * height,
  };
});

postBtn.addEventListener('click', () => {
  const label = contentInput.value.trim() || 'Neues Ereignis';
  const strength = Number(strengthInput.value);
  pushEvent(label, strength, selected.x, selected.y);
  contentInput.value = '';
});

autoBtn.addEventListener('click', () => {
  if (autoTimer) {
    clearInterval(autoTimer);
    autoTimer = null;
    autoBtn.textContent = 'Auto-Feed starten';
    return;
  }
  autoBtn.textContent = 'Auto-Feed stoppen';
  autoTimer = setInterval(() => {
    pushEvent('Trend-Impuls', rand(2, 10), rand(0, width), rand(0, height));
  }, 900);
});

render();
