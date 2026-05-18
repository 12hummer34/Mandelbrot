import init, { mandelbrot_escape, decay_intensity, color_band } from "../wasm/pkg/mandelbrot_map_wasm.js";

const canvas = document.getElementById("mapCanvas");
const ctx = canvas.getContext("2d");
const halfLifeSlider = document.getElementById("halfLife");
const maxIterSlider = document.getElementById("maxIter");
const addPulseBtn = document.getElementById("addPulse");

const pulses = [];

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function addPulse() {
  pulses.push({
    x: rand(0.05, 0.95),
    y: rand(0.05, 0.95),
    createdAt: performance.now(),
    weight: rand(0.5, 1.0),
  });
}

addPulseBtn.addEventListener("click", addPulse);

function drawBackground(maxIter) {
  const { width, height } = canvas;
  const image = ctx.createImageData(width, height);
  const data = image.data;

  for (let py = 0; py < height; py++) {
    for (let px = 0; px < width; px++) {
      const nx = (px / width) * 3.5 - 2.5;
      const ny = (py / height) * 2.0 - 1.0;
      const it = mandelbrot_escape(nx, ny, maxIter);
      const t = it / maxIter;

      const idx = (py * width + px) * 4;
      data[idx] = color_band(t * 0.3);
      data[idx + 1] = color_band(t * 0.45);
      data[idx + 2] = color_band(0.8 - t * 0.6);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);
}

function drawPulses(now, halfLife) {
  const { width, height } = canvas;

  for (const pulse of pulses) {
    const age = (now - pulse.createdAt) / 1000;
    const intensity = decay_intensity(age, halfLife, pulse.weight);
    if (intensity < 0.01) continue;

    const x = pulse.x * width;
    const y = pulse.y * height;
    const radius = 12 + intensity * 70;

    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, `rgba(255, 90, 30, ${Math.min(1, intensity)})`);
    gradient.addColorStop(1, "rgba(255, 90, 30, 0)");

    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function loop() {
  const halfLife = Number(halfLifeSlider.value);
  const maxIter = Number(maxIterSlider.value);
  const now = performance.now();

  drawBackground(maxIter);
  drawPulses(now, halfLife);
  requestAnimationFrame(loop);
}

async function start() {
  await init();
  for (let i = 0; i < 15; i++) addPulse();
  loop();
}

start();
