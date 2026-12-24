import { createTrackingShot, projectRoad, followCamera } from './driving.js';

// Same coordinates as the skyline SVG. The rail ends at y = 441.
const W = 1540, H = 720, rail = 442, horizon = 417;

export function initRoad() {
  const canvas = document.getElementById('drive');
  const stage = canvas?.closest('.stage');
  const car = stage?.querySelector('.vehicle');
  const ctx = canvas?.getContext('2d');
  if (!ctx || !car) return;

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const trackingShot = createTrackingShot(stage);
  const rig = car.querySelector('.tracking-rig');
  const toggle = stage.querySelector('#drive-toggle');
  let paused = reduced.matches, visible = false, raf = 0, last = 0, time = 0, metres = 0;
  let night = Number(stage.classList.contains('night')), light = night;
  let frontX, frontY, vanishingX, distance, near, far, hoodX, scale, depthPerMetre;

  // Gradients are painted in local coordinates so the same brush can stretch
  // along the road at every depth without blurring the entire canvas.
  function brush(color, feather) {
    const g = feather ? ctx.createLinearGradient(0, 0, 1, 0) : ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    g.addColorStop(0, feather ? color + '00' : color);
    if (feather) {
      g.addColorStop(feather, color);
      g.addColorStop(1 - feather, color);
    } else g.addColorStop(.48, color + '75');
    g.addColorStop(1, color + '00');
    return g;
  }
  const paint = brush('#f7fcff', .052), glint = brush('#effbff', .46), grain = brush('#27366a', .48);
  const sun = brush('#fff6dc'), ice = brush('#58eaff'), violet = brush('#785eff'), ember = brush('#ff5395');

  // Seed the asphalt once. The flecks travel with the painted lines.
  let seed = 23;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const flecks = Array.from({length: 176}, () => ({
    z: rand(), y: 28 + rand() * 305, length: .006 + rand() ** 2 * .082,
    width: .4 + rand() ** 3 * 2.8, alpha: .065 + rand() * .21, fill: rand() < .46 ? grain : glint
  }));

  function glow(fill, x, y, w, h, alpha) {
    if (alpha <= 0) return;
    ctx.save();
    ctx.transform(w, -w * .085, 0, h, x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  // A strip at constant lateral offset projects to a tapered quadrilateral.
  function strip(z, length, offset, width, fill, alpha) {
    const a = 1 / z, b = 1 / (z + length);
    const y = horizon + offset * a;
    if (horizon + (offset - width) * b > H || y + width * a < rail) return;
    ctx.save();
    ctx.transform(distance * (a - b), offset * (b - a), 0, width / 2, vanishingX - distance * a, y);
    ctx.fillStyle = fill;
    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.moveTo(0, -a);
    ctx.lineTo(1, -b);
    ctx.lineTo(1, b);
    ctx.lineTo(0, a);
    ctx.fill();
    ctx.restore();
  }

  function draw() {
    if (!scale) return;
    ctx.clearRect(0, rail, W, H - rail);
    const travel = metres * depthPerMetre;
    trackingShot(metres, !paused);
    const zoom = (paused && !metres) ? 1 : followCamera(metres,depthPerMetre);
    rig.style.transform = 'scale(' + zoom + ')';
    const shimmer = Math.sin(time * .74);
    glow(sun, hoodX + 80 + 96 * shimmer, 515, 580, 126, (1 - light) * .34);
    glow(violet, frontX + 265, frontY + 12, 565, 132, .065 + light * .24);

    const span = far - near + .16;
    for (const f of flecks) {
      const z = near - .16 + (f.z * span + travel) % span;
      strip(z, f.length, f.y, f.width, f.fill, f.alpha * (1 - .54 * light));
    }
    strip(near, far - near, 47, 3.7, '#e9f6ff', .53 - light * .32);
    // Each three-metre dash passes the tyres at the same speed as the rims.
    const dash = 3 * depthPerMetre;
    const spacing = dash * 3;
    const start = Math.max(.035,near - dash);
    for (let z = start + (travel + spacing) % spacing; z < far; z += spacing) {
      strip(z, dash, frontY - horizon + 48, 14 * scale, paint, .85 - light * .36);
      strip(z, dash, 85, 5, paint, .62 - light * .32);
    }

    // Low, wide pools of light spread out ahead of the mirrored headlamps.
    glow(ice, hoodX - 35, frontY - 9, 386 * scale, 80, light * .53);
    glow(ice, hoodX + 55, frontY + 8, 260 * scale, 23, light * (.28 + .04 * shimmer));
    glow(ember, frontX + 435 * scale, frontY - 49, 184 * scale, 55, light * .39);
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    const box = car.getBoundingClientRect();
    if (!bounds.width || !bounds.height || !box.width || !box.height) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2, 2304 / bounds.width);
    canvas.width = Math.round(bounds.width * ratio);
    canvas.height = Math.round(bounds.height * ratio);
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.beginPath();
    ctx.rect(0, rail, W, H - rail);
    ctx.clip();

    // Wheel contact points in the 1200 × 724 Granta viewBox define the
    // vanishing point even when the mobile panorama is stretched.
    const sx = box.width * W / bounds.width / 1200;
    const sy = box.height * H / bounds.height / 724;
    scale = Math.min(1.3, sx / .71);
    hoodX = (box.left - bounds.left) * W / bounds.width + 62 * sx;
    frontX = hoodX + 495 * sx;
    frontY = (box.bottom - bounds.top) * H / bounds.height - 56 * sy;
    ({distance,vanishingX,near,far,depthPerMetre} = projectRoad(frontX,frontY,486.5*sx,71*sy,horizon,W));
    const vx = (vanishingX * bounds.width / W + bounds.left - box.left);
    const vy = (horizon * bounds.height / H + bounds.top - box.top);
    rig.style.transformOrigin = vx + 'px ' + vy + 'px';
    draw();
    stage.querySelector('.road-fallback')?.setAttribute('display', 'none');
  }

  function animate(now) {
    const dt = last ? Math.min(.05, (now - last) / 1000) : 0;
    last = now;
    time += dt;
    metres += dt * (4.72 + .47 * Math.sin(time * .55) + .21 * Math.sin(time * 1.2));
    light += Math.sign(night - light) * Math.min(Math.abs(night - light), dt / .42);
    draw();
    raf = requestAnimationFrame(animate);
  }

  function sync() {
    cancelAnimationFrame(raf);
    last = 0;
    night = Number(stage.classList.contains('night'));
    if (!visible || document.hidden || paused) {
      light = night;
      if (visible && !document.hidden) draw();
    } else raf = requestAnimationFrame(animate);
  }

  const size = new ResizeObserver(resize);
  size.observe(canvas);
  size.observe(car);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(canvas);
  new MutationObserver(sync).observe(stage, {attributes: true, attributeFilter: ['class']});
  document.addEventListener('visibilitychange', sync);
  function setPaused(next) {
    paused = next;
    toggle.classList.toggle('stopped', paused);
    toggle.title = paused ? 'Включить движение' : 'Приостановить движение';
    toggle.setAttribute('aria-label', toggle.title);
    sync();
  }
  toggle.hidden = false;
  toggle.addEventListener('click', () => setPaused(!paused));
  reduced.addEventListener('change', () => setPaused(reduced.matches));
  setPaused(paused);
}
