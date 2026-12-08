import * as THREE from 'three';

// Each face points into a measured scan or photograph. Three.js face order:
// right, left, top, bottom, front, back.
// The 00090_000.jpg HP5 Plus scan is credited to @recycling.film in Film-Packaging.
export const filmBoxes = [
  {
    brand: 'Kodak', name: 'Ektacolor Pro 400', size: [1.84, 1.22, 1.19],
    scan: ['00667_000.jpg', 532, 650], photo: ['5ab58cf962b1.jpg', 650, 650],
    faces: [
      [369, 211, 501, 331],
      [[70, 183], [229, 232], [238, 515], [77, 432]],
      [[72, 180], [394, 128], [579, 173], [229, 227]],
      [166, 349, 370, 480, 180],
      [[235, 232], [582, 175], [574, 430], [244, 515]],
      [169, 490, 373, 613, 180]
    ]
  },
  {
    brand: 'CineStill', name: '800T', size: [1.78, 1.20, 1.18],
    scan: ['00085_000.jpg', 563, 650], photo: ['6de24045751a.jpg', 650, 650],
    faces: [
      [410, 179, 553, 314],
      [[218, 215], [362, 245], [362, 451], [217, 408]],
      [[218, 207], [452, 165], [576, 187], [365, 238]],
      [160, 332, 398, 476, 180],
      [[372, 244], [578, 190], [577, 373], [373, 451]],
      [163, 486, 397, 641, 180]
    ]
  },
  {
    brand: 'Ilford', name: 'HP5 Plus', size: [1.87, 1.22, 1.16],
    scan: ['00090_000.jpg', 531, 650], photo: ['3b7562c37ace.png', 320, 277],
    faces: [
      [385, 155, 518, 296],
      [[28, 87], [116, 127], [118, 258], [33, 208]],
      [[29, 83], [205, 15], [295, 54], [118, 125]],
      [157, 305, 374, 443, 90],
      [[121, 128], [297, 57], [289, 194], [123, 263]],
      [154, 451, 376, 593, 180]
    ]
  },
  {
    brand: 'Lucky', name: 'SHD100', size: [1.88, 1.15, 1.15],
    scan: ['00635_000.jpg', 545, 650],
    faces: [
      [394, 210, 531, 343], [12, 211, 146, 344],
      [158, 64, 382, 203], [158, 352, 390, 489, 180],
      [157, 209, 387, 346], [157, 500, 384, 626, 180]
    ]
  },
  {
    brand: 'Fujifilm', name: 'Provia 100F', size: [1.88, 1.21, 1.15],
    scan: ['00055_000.jpg', 648, 750],
    faces: [
      [466, 354, 629, 517, 90], [14, 351, 177, 516, -90],
      [184, 350, 459, 519], [192, 8, 456, 168, 180],
      [185, 526, 456, 690], [188, 174, 457, 346, 180]
    ]
  },
  {
    brand: 'Kodak', name: 'Gold 200', size: [1.88, 1.21, 1.20],
    scan: ['00080_000.jpg', 669, 750],
    faces: [
      [480, 198, 661, 366], [10, 200, 191, 365],
      [200, 8, 468, 185], [201, 380, 470, 554, 180],
      [198, 193, 471, 372], [201, 560, 470, 742, 180]
    ]
  }
];

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width);
  canvas.height = Math.round(height);
  return canvas;
}

function cropScan(image, basis, [left, top, right, bottom, degrees = 0]) {
  const sx = image.naturalWidth / basis[1];
  const sy = image.naturalHeight / basis[2];
  const sourceWidth = (right - left) * sx;
  const sourceHeight = (bottom - top) * sy;
  const turned = Math.abs(degrees) === 90;
  const canvas = makeCanvas(turned ? sourceHeight : sourceWidth, turned ? sourceWidth : sourceHeight);
  const painter = canvas.getContext('2d');
  painter.translate(canvas.width / 2, canvas.height / 2);
  painter.rotate(THREE.MathUtils.degToRad(degrees));
  painter.drawImage(image, left * sx, top * sy, sourceWidth, sourceHeight,
    -sourceWidth / 2, -sourceHeight / 2, sourceWidth, sourceHeight);
  return canvas;
}

function loadPhotoPixels(image) {
  const canvas = makeCanvas(image.naturalWidth, image.naturalHeight);
  const context = canvas.getContext('2d', {willReadFrequently: true});
  context.drawImage(image, 0, 0);
  return context.getImageData(0, 0, canvas.width, canvas.height);
}

function rectifyFace(photo, basis, corners) {
  const [a, b, c, d] = corners.map(([x, y]) => [x * photo.width / basis[1], y * photo.height / basis[2]]);
  const edgeLength = (start, end) => Math.hypot(end[0] - start[0], end[1] - start[1]);
  const canvas = makeCanvas(
    Math.min(1024, Math.max(edgeLength(a, b), edgeLength(d, c))),
    Math.min(1024, Math.max(edgeLength(a, d), edgeLength(b, c)))
  );
  const context = canvas.getContext('2d');
  const pixels = context.createImageData(canvas.width, canvas.height);
  // Project the rectangular UV grid onto four photographed corners.
  const dx1 = b[0] - c[0], dx2 = d[0] - c[0], dx3 = a[0] - b[0] + c[0] - d[0];
  const dy1 = b[1] - c[1], dy2 = d[1] - c[1], dy3 = a[1] - b[1] + c[1] - d[1];
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const h = (dx1 * dy3 - dx3 * dy1) / det;
  const ax = b[0] - a[0] + g * b[0], bx = d[0] - a[0] + h * d[0];
  const ay = b[1] - a[1] + g * b[1], by = d[1] - a[1] + h * d[1];

  for (let row = 0; row < canvas.height; row++) {
    const v = (row + .5) / canvas.height;
    for (let col = 0; col < canvas.width; col++) {
      const u = (col + .5) / canvas.width;
      const denominator = g * u + h * v + 1;
      const sx = (ax * u + bx * v + a[0]) / denominator;
      const sy = (ay * u + by * v + a[1]) / denominator;
      const x = Math.floor(sx), y = Math.floor(sy);
      const fracX = sx - x, fracY = sy - y;
      const start = 4 * (y * photo.width + x);
      const output = 4 * (row * canvas.width + col);
      for (let channel = 0; channel < 3; channel++) {
        const p = start + channel;
        const upper = THREE.MathUtils.lerp(photo.data[p], photo.data[p + 4], fracX);
        const lower = THREE.MathUtils.lerp(photo.data[p + 4 * photo.width], photo.data[p + 4 * (photo.width + 1)], fracX);
        pixels.data[output + channel] = THREE.MathUtils.lerp(upper, lower, fracY);
      }
      pixels.data[output + 3] = 255;
    }
  }
  context.putImageData(pixels, 0, 0);
  return canvas;
}

function foldedCarton(size) {
  const geometry = new THREE.BoxGeometry(...size, 16, 16, 16);
  const positions = geometry.attributes.position;
  const normals = geometry.attributes.normal;
  const radius = .023;
  const limits = new THREE.Vector3(...size.map(extent => extent / 2 - radius));
  const point = new THREE.Vector3(), core = new THREE.Vector3(), normal = new THREE.Vector3();

  for (let i = 0; i < positions.count; i++) {
    point.fromBufferAttribute(positions, i);
    core.copy(point).clamp(limits.clone().negate(), limits);
    normal.copy(point).sub(core).normalize();
    point.copy(core).addScaledVector(normal, radius);
    positions.setXYZ(i, point.x, point.y, point.z);
    normals.setXYZ(i, normal.x, normal.y, normal.z);
  }
  return geometry;
}

export function loadFilmBoxes(renderer) {
  const loader = new THREE.ImageLoader();
  const anisotropy = renderer.capabilities.getMaxAnisotropy();
  const load = ([file]) => {
    const folder = file.endsWith('_000.jpg') ? 'scans' : 'boxes';
    return loader.loadAsync(new URL('../assets/' + folder + '/' + file, import.meta.url).href);
  };

  return Promise.all(filmBoxes.map(async box => {
    const [scan, photo] = await Promise.all([load(box.scan), box.photo ? load(box.photo) : null]);
    const photoPixels = photo ? loadPhotoPixels(photo) : null;
    const faces = box.faces.map(face => {
      const texture = Array.isArray(face[0]) ? rectifyFace(photoPixels, box.photo, face) : cropScan(scan, box.scan, face);
      const map = new THREE.CanvasTexture(texture);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = anisotropy;
      return new THREE.MeshStandardMaterial({
        map, roughness: .76, transparent: true
      });
    });
    const body = new THREE.Mesh(foldedCarton(box.size), faces);
    return {body, faces};
  }));
}
