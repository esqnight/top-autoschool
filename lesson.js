const lamps = ['red', 'amber', 'green'];
const colors = ['#ff3349', '#ffb325', '#10f99a'];
const running = new Set(['red', 'amber', 'green']);

// The distant windows are generated once, and stay put when the layout changes.
function skyline() {
  let seed = 117;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  let city = '';
  for (let layer = 0; layer < 2; layer++) {
    for (let x = 0; x < 960; ) {
      const w = Math.round(21 + 39 * random());
      const h = Math.round(30 + (1 - layer * .5) * (42 + 106 * random()));
      const y = 430 - h;
      city += '<g transform="translate(' + x + ',' + y + ')">';
      city += '<path fill="' + (layer ? '#121936' : '#354576') +
        '" d="M0 ' + h + 'V0h6v-4h12v4h' + (w - 18) + 'v' + h + 'Z"/>';
      for (let row = 9; row < h; row += 8) {
        for (let col = 4; col + 4 < w; col += 7) {
          if (random() < .83) continue;
          city += '<rect x="' + col + '" y="' + row + '" width="3.5" height="4" fill="' +
            (random() < .28 ? '#ffd39c' : '#cbe1ff') + '" opacity="' + (.4 + random() * .52).toFixed(2) + '"/>';
        }
      }
      city += '</g>';
      x += w + 1 + random() * 8;
    }
  }
  return '<svg class="lesson-city" viewBox="0 0 960 430" preserveAspectRatio="none" aria-hidden="true">' + city +
    '<g fill="none" stroke="#101837" stroke-width="2"><path d="M-10 112Q460 328 985 80M-10 130Q460 346 985 98"/>' +
    '<path stroke-width="6" d="M910 430V148q0-23-24-23h-56M388 430V262q0-15-14-15h-43"/></g>' +
    '<path stroke="#b4f8ff" stroke-width="4" d="M830 125h28M331 247h19"/></svg>';
}

// The same procedural LED pattern serves as the fallback and as a 3D texture.
function makeLens(i, lit) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const color = colors[i];
  const glow = ctx.createRadialGradient(128, 110, 0, 128, 128, 130);
  glow.addColorStop(0, lit ? color : '#1e2d44');
  glow.addColorStop(.83, lit ? color + 'be' : '#131b29');
  glow.addColorStop(1, '#080d19');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = lit ? '#fffde4' : color + '40';
  if (lit) {
    ctx.shadowColor = color;
    ctx.shadowBlur = 5;
  }
  for (let ring = 0; ring <= 12; ring++) {
    const n = Math.max(1, ring * 6);
    for (let j = 0; j < n; j++) {
      const angle = (j / n) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(128 + ring * 9.5 * Math.cos(angle), 128 + ring * 9.5 * Math.sin(angle), lit ? 2.7 : 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.shadowBlur = 0;
  const glass = ctx.createLinearGradient(68, 40, 138, 210);
  glass.addColorStop(0, '#deedff49');
  glass.addColorStop(.45, '#9bd5ff09');
  glass.addColorStop(.46, '#0a112024');
  glass.addColorStop(1, '#6989dc19');
  ctx.fillStyle = glass;
  ctx.fillRect(0, 0, 256, 256);
  return canvas;
}

function mountSignal(THREE, panel, holder, lenses) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.domElement.className = 'lesson-canvas';
  holder.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, .1, 30);
  camera.position.z = 12.4;
  const head = new THREE.Group();
  scene.add(head);
  const material = (color, metalness, roughness) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, side: THREE.DoubleSide });
  const body = material(0x222e42, .46, .38);
  const face = material(0x111a2b, .27, .6);
  const rim = material(0x8092aa, .62, .45);
  const steel = material(0x596983, .57, .29);
  const visor = material(0x263447, .5, .35);
  const add = (geometry, paint, x, y, z, group = head) => {
    const part = new THREE.Mesh(geometry, paint);
    part.position.set(x, y, z);
    group.add(part);
    return part;
  };
  const shell = (w, h, r, depth, bevel) => {
    const x = w / 2, y = h / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-x + r, -y);
    shape.lineTo(x - r, -y);
    shape.quadraticCurveTo(x, -y, x, -y + r);
    shape.lineTo(x, y - r);
    shape.quadraticCurveTo(x, y, x - r, y);
    shape.lineTo(-x + r, y);
    shape.quadraticCurveTo(-x, y, -x, y - r);
    shape.lineTo(-x, -y + r);
    shape.quadraticCurveTo(-x, -y, -x + r, -y);
    return new THREE.ExtrudeGeometry(shape, {
      depth, steps: 1, bevelSegments: 4, bevelThickness: bevel, bevelSize: bevel
    });
  };
  add(new THREE.CylinderGeometry(.158, .17, 3, 32), steel, 0, -3.92, -.17);
  add(new THREE.CylinderGeometry(.34, .26, .34, 32), body, 0, -2.86, -.17);
  add(new THREE.CylinderGeometry(.23, .23, .15, 32), steel, 0, -3.07, -.17);
  add(shell(1.9, 5.22, .35, .78, .13), body, 0, 0, -.57);
  add(shell(2.04, 5.38, .38, .042, .034), steel, 0, 0, .32);
  add(shell(1.93, 5.28, .35, .07, .041), face, 0, 0, .37);
  for (const x of [-.78, .78]) {
    for (const y of [-2.41, -.86, .86, 2.41]) {
      const stud = add(new THREE.CylinderGeometry(.047, .047, .04, 6), rim, x, y, .49);
      stud.rotation.x = Math.PI / 2;
    }
  }
  const signals = lamps.map((key, i) => {
    const y = (1 - i) * 1.71;
    const ring = (r, thickness, z, paint) => add(new THREE.TorusGeometry(r, thickness, 10, 64), paint, 0, y, z);
    ring(.74, .091, .525, body);
    ring(.682, .045, .575, steel);
    ring(.646, .023, .593, face);
    const maps = lenses[i].map(source => {
      const map = new THREE.CanvasTexture(source);
      map.colorSpace = THREE.SRGBColorSpace;
      return map;
    });
    const glass = new THREE.MeshBasicMaterial({ map: maps[0] });
    const lens = add(new THREE.SphereGeometry(.65, 48, 30), glass, 0, y, .546);
    lens.scale.z = .23;
    // Project the circular array of diodes along the optical axis.
    const { uv, position } = lens.geometry.attributes;
    for (let j = 0; j < uv.count; j++) {
      uv.setXY(j, .5 + position.getX(j) / 1.3, .5 + position.getY(j) / 1.3);
    }
    // Open visor with an extended lip over the upper half of the lens.
    const arc = new THREE.CylinderGeometry(.78, .825, .49, 48, 1, true, Math.PI * .5, Math.PI);
    arc.rotateX(Math.PI / 2);
    const points = arc.attributes.position;
    for (let j = 0; j < points.count; j++) {
      if (points.getZ(j) > 0) points.setZ(j, points.getZ(j) + points.getY(j) * .36);
    }
    arc.computeVertexNormals();
    add(arc, visor, 0, y, .77);
    const border = [];
    for (let j = 0; j <= 48; j++) {
      const angle = j * Math.PI / 48, height = .78 * Math.sin(angle);
      border.push(new THREE.Vector3(.78 * Math.cos(angle), y + height, 1.015 + height * .36));
    }
    add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(border), 48, .018, 6, false), rim, 0, 0, 0);
    const bulb = new THREE.PointLight(colors[i], 0, 2.5);
    bulb.position.set(0, y, 1.14);
    head.add(bulb);
    return { glass, bulb, key, maps };
  });
  scene.add(new THREE.HemisphereLight(0xe3ebff, 0x8291de, 1.65));
  for (const [x,y,z,color,intensity] of [[-3,4,3,0xe6faff,3.4],[4,1,-2,0x54e6ff,6],[-2,-1,-3,0xa684ff,5]]) {
    const light = new THREE.DirectionalLight(color, intensity);
    light.position.set(x,y,z);
    scene.add(light);
  }
  let frame = 0, dx = 0, dy = 0;
  const render = () => {
    frame = 0;
    head.rotation.set(-.1 + dy * .07, -.31 + dx * .24, -.063);
    renderer.render(scene, camera);
  };
  const update = () => { if (!frame) frame = requestAnimationFrame(render); };
  const resize = () => {
    const { clientWidth: width, clientHeight: height } = holder;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    update();
  };
  resize();
  new ResizeObserver(resize).observe(holder);
  const allow = matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');
  panel.addEventListener('pointermove', e => {
    if (!allow.matches || panel.dataset.running === 'true') return;
    const bounds = panel.getBoundingClientRect();
    dx = (e.clientX - bounds.left) / bounds.width - .5;
    dy = (e.clientY - bounds.top) / bounds.height - .5;
    update();
  });
  panel.addEventListener('pointerleave', () => { dx = dy = 0; update(); });
  renderer.domElement.addEventListener('webglcontextlost', () => holder.classList.remove('lesson-ready'));
  renderer.domElement.addEventListener('webglcontextrestored', () => {
    render();
    holder.classList.add('lesson-ready');
  });
  return signal => {
    for (const { glass, bulb, key, maps } of signals) {
      glass.map = maps[Number(key === signal)];
      bulb.intensity = key === signal ? 1.9 : 0;
    }
    dx = dy = 0;
    cancelAnimationFrame(frame);
    render();
    holder.classList.add('lesson-ready');
  };
}

export function initLesson() {
  const root = document.getElementById('practice');
  if (!root || root.querySelector('.lesson-panel')) return;
  root.innerHTML = `
    <div class="lesson-panel" data-light="red" data-running="false">
      <div class="lesson-backdrop" aria-hidden="true">
        ${skyline()}
        <div class="lesson-model">
          <div class="lesson-fallback"><span></span><span></span><span></span></div>
        </div>
      </div>
      <div class="lesson-copy">
        <div class="lesson-label"><svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" stroke-width="1.7" stroke-linecap="round" stroke="currentColor" fill="none"><circle cx="12" cy="14" r="8"/><path d="M12 14l3-4M9 2h6m-3 0v4m6 2 2-2"/></svg>Тренажёр реакции</div>
        <h2 class="lesson-title">Поймайте зелёный</h2>
        <p class="lesson-info" id="lesson-info">Проверьте скорость реакции. После старта дождитесь зелёного сигнала и&nbsp;нажмите кнопку или пробел.</p>
        <div class="lesson-row">
          <button type="button" class="lesson-key" aria-describedby="lesson-info" aria-keyshortcuts="Space">
            <span>Начать</span>
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor" fill="none"><path d="M4 12h16M14 6l6 6-6 6"/></svg>
          </button>
          <span class="lesson-result" role="status" aria-atomic="true"></span>
        </div>
      </div>
    </div>`;
  const panel = root.querySelector('.lesson-panel');
  const holder = root.querySelector('.lesson-model');
  const button = root.querySelector('.lesson-key');
  const caption = button.querySelector('span');
  const message = root.querySelector('.lesson-result');
  const fallback = [...holder.querySelectorAll('.lesson-fallback span')];
  const lenses = lamps.map((_, i) => [makeLens(i, false), makeLens(i, true)]);
  fallback.forEach((slot, index) => slot.append(...lenses[index]));
  let state = 'idle', greenTime = 0, timer = 0, mark = 0, activate = null, drawSignal = null;
  function setState(next, label, text) {
    const light = lamps.includes(next) ? next : (next === 'success' ? 'green' : 'red');
    state = next;
    panel.dataset.running = String(running.has(state));
    panel.dataset.light = light;
    caption.textContent = label;
    message.textContent = text;
    if (activate && !running.has(next)) {
      activate();
    } else if (drawSignal) {
      drawSignal(light);
    }
  }
  function cancel() {
    if (!running.has(state)) return;
    clearTimeout(timer);
    setState('idle', 'Начать', '');
  }
  function press(timestamp) {
    clearTimeout(timer);
    if (!running.has(state)) {
      setState('red', 'Ждите', 'Красный');
      timer = setTimeout(() => {
        setState('amber', 'Ждите', 'Жёлтый');
        timer = setTimeout(() => {
          setState('green', 'Нажмите!', 'Зелёный!');
          greenTime = performance.now();
        }, 650 + Math.random() * 2100);
      }, 1050 + Math.random() * 950);
      return;
    }
    if (state !== 'green' || timestamp < greenTime) {
      setState('early', 'Ещё раз', 'Фальстарт');
      return;
    }
    setState('success', 'Ещё раз', Math.round(timestamp - greenTime) + ' мс');
  }
  button.addEventListener('pointerdown', e => {
    if (e.isPrimary && e.button === 0) mark = performance.now();
  });
  button.addEventListener('pointercancel', () => { mark = 0; });
  button.addEventListener('click', e => {
    const timestamp = e.detail && mark ? mark : performance.now();
    mark = 0;
    press(timestamp);
  });
  button.addEventListener('keydown', e => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (!e.repeat) press(performance.now());
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) cancel(); });
  if (!('IntersectionObserver' in window)) return;
  new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) cancel(); }).observe(panel);
  const preload = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    preload.disconnect();
    if (!window.WebGL2RenderingContext || navigator.connection?.saveData) return;
    import('./assets/vendor/three.module.min.js').then(THREE => {
      activate = () => {
        activate = null;
        try {
          drawSignal = mountSignal(THREE, panel, holder, lenses);
          drawSignal(panel.dataset.light);
        } catch {
          drawSignal = null;
          holder.querySelector('canvas.lesson-canvas')?.remove();
          holder.classList.remove('lesson-ready');
        }
      };
      if (!running.has(state)) activate();
    }).catch(() => {});
  }, { rootMargin: '350px' });
  preload.observe(panel);
}
