// Distances in metres. Both wheel faces and the road use this odometer.
const radius = .295;
const axleGap = 2.476;
const TAU = Math.PI * 2;
const wrap = (value, period) => ((value % period) + period) % period;

export function projectRoad(frontX, frontY, dx, dy, horizon, width) {
  // At z = 1 the near axle touches the road at frontX, frontY.
  const distance = Math.max(width + 540 - frontX, (frontY - horizon) * dx / dy);
  const vanishingX = frontX + distance;
  return {
    distance, vanishingX,
    near: distance / vanishingX,
    far: distance / (vanishingX - width),
    depthPerMetre: dx / ((distance - dx) * axleGap)
  };
}

function surface(x) {
  return .98 * Math.sin(x * 1.36) + .47 * Math.cos(x * 2.58) + .19 * Math.sin(x * 4.65);
}

// A slightly faster camera at the start settles into a parallel tracking shot.
// Scaling about the road's vanishing point keeps the tyres on their lane.
export function followCamera(metres, depthPerMetre) {
  const lag = .38 * Math.exp(-metres / 2.45) + .086 * Math.sin(metres * .247)
    + .043 * Math.sin(metres * .507);
  return 1 / (1 + lag * depthPerMetre);
}

export function runningGear(metres) {
  const front = surface(metres);
  const rear = surface(metres - axleGap);
  return {
    // The car is facing left. The contact patch moves right relative to the camera.
    angle: -wrap(metres / radius, TAU),
    lift: (front + rear) / 2,
    pitch: Math.atan2(rear - front, 486.5) * 360 / TAU
  };
}

// Ellipses measured on the original 1400 × 840 configurator render.
// The sedan is mirrored inside a 1200 × 724 SVG viewBox offset by (160,36).
const wheels = {
  front: { x:683, y:601.5, rx:52.5, ry:78, skew:-.046 },
  rear: { x:196.5, y:549, rx:37.5, ry:69, skew:-.023 }
};

function prepareWheel(holder, photo) {
  const wheel = wheels[holder.dataset.wheel];
  const { x, y, rx, ry, skew } = wheel;
  const canvas = holder.querySelector('canvas');
  const paint = canvas.getContext('2d');
  if (!paint) return null;
  const r = canvas.width / 2;
  const face = document.createElement('canvas');
  face.width = face.height = r * 2;
  const ctx = face.getContext('2d');
  if (!ctx) return null;
  // Reverse the viewing angle first. Spinning a raw ellipse would make it wobble.
  ctx.translate(r,r);
  ctx.transform(-r / rx, 0, -skew * r / rx, r / ry, 0, 0);
  ctx.drawImage(photo, -x, -y);

  // Integrate over a short shutter interval once. Only the small rotor turns
  // on subsequent frames, leaving the sidewall and the reflected sky fixed.
  paint.translate(r,r);
  const samples = 19;
  for (let i=0; i<samples; i++) {
    paint.save();
    paint.rotate((i / (samples-1) - .5) * .52);
    paint.globalAlpha = 1/(i+1);
    paint.drawImage(face,-r,-r);
    paint.restore();
  }
  const aspect = ry / rx;
  Object.assign(holder.style, {
    left: (1400 - x - 160) / 12 + '%',
    top: (y - 36) / 7.24 + '%',
    width: 2 * rx / 12 + '%',
    transform: 'translate(-50%, -50%) matrix(1,0,' + skew * aspect + ',' + aspect + ',0,0)'
  });
  return { holder, canvas };
}

export function createTrackingShot(stage) {
  const sprung = stage.querySelector('.suspension');
  const glass = stage.querySelector('.glass-streak');
  const paint = stage.querySelector('.paint-streak');
  const layers = [...stage.querySelectorAll('[data-scroll]')].map(el => ({
    element: el, factor: Number(el.dataset.scroll)
  }));
  const rims = [];
  let rolling = false;
  const photo = new Image();
  photo.onload = () => {
    for (const holder of stage.querySelectorAll('[data-wheel]')) {
      const rim = prepareWheel(holder,photo);
      if (rim) {
        rims.push(rim);
        holder.hidden = !rolling;
      }
    }
  };
  photo.src = stage.querySelector('#sedan').getAttribute('href');

  function update(metres, isMoving) {
    if (rolling !== isMoving) {
      rolling = isMoving;
      for (const {holder} of rims) holder.hidden = !rolling;
    }
    const { angle, lift, pitch } = runningGear(metres);
    for (const {canvas} of rims) canvas.style.transform = 'rotate(' + angle + 'rad)';
    sprung.setAttribute('transform','translate(0 ' + lift + ') rotate(' + pitch + ' 960 572)');
    for (const {element, factor} of layers) {
      element.style.transform = 'translate3d(' + wrap(metres * factor,1540) + 'px,0,0)';
    }
    // A passing lamp reflects first in the windshield and then along the doors.
    const sweep = wrap(metres * 47 + 155, 770) / 770;
    glass.setAttribute('transform','translate(' + (155 + sweep * 1210) + ' 0)');
    paint.setAttribute('transform','translate(' + (60 + sweep * 1470) + ' 0)');
  }
  return update;
}
