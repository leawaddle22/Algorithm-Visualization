import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { BAR_COLORS } from '../utils/constants.js';

export const BAR_DEPTH = 1.35;
export const BAR_LIGHT_LAYER = 1;

export function getBarSpacing(count) {
  return Math.min(0.9, 9.6 / count);
}

export function getBarWidth(count) {
  return Math.min(0.9, getBarSpacing(count) * 0.98);
}

export function getBarHeight(value, values) {
  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  return maximum === minimum ? 1.8 : 0.65 + ((value - minimum) / (maximum - minimum)) * 2.95;
}

export function createBarGeometry(width, height, depth) {
  const radius = Math.min(width * 0.15, height / 2, depth / 2);
  const geometry = new RoundedBoxGeometry(width, height, depth, 3, radius);
  const positions = geometry.getAttribute('position');
  const normals = geometry.getAttribute('normal');
  const shades = [];

  for (let index = 0; index < positions.count; index += 1) {
    const normalX = normals.getX(index);
    const normalY = normals.getY(index);
    const normalZ = normals.getZ(index);
    const heightRatio = positions.getY(index) / height + 0.5;
    const frontShade = normalZ > 0 ? 0.97 + heightRatio * 0.06 : 0.86;
    const verticalShade = normalY > 0 ? 1.08 : 0.88;
    const sideShade = normalX < 0 ? 0.9 : 0.8;
    const shade = normalX ** 2 * sideShade
      + normalY ** 2 * verticalShade
      + normalZ ** 2 * frontShade;

    shades.push(shade, shade, shade);
  }

  geometry.setAttribute('color', new THREE.Float32BufferAttribute(shades, 3));
  return geometry;
}

export function createBarMaterial(color) {
  return new THREE.MeshPhysicalMaterial({
    color,
    vertexColors: true,
    roughness: 0.62,
    metalness: 0,
    clearcoat: 0.06,
    clearcoatRoughness: 0.78
  });
}

export function createVisualization(stage, { pixelRatio = 2, shadowType = THREE.VSMShadowMap } = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xfff9fc);

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 3.4, 12);
  camera.lookAt(0, 1.35, 0);
  camera.layers.enable(BAR_LIGHT_LAYER);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, pixelRatio));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = shadowType;
  stage.appendChild(renderer.domElement);
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';

  scene.add(new THREE.HemisphereLight(0xffd9e7, 0x39263a, 2));
  const lamp = new THREE.DirectionalLight(0xffffff, 3);
  lamp.position.set(-5, 9, 7);
  lamp.castShadow = true;
  lamp.shadow.intensity = 0.28;
  lamp.shadow.radius = 3;
  lamp.shadow.blurSamples = 12;
  scene.add(lamp);

  const barFill = new THREE.DirectionalLight(0xfff8fc, 0.35);
  barFill.position.set(-4, 7, 6);
  barFill.layers.set(BAR_LIGHT_LAYER);
  scene.add(barFill);

  const barAmbient = new THREE.HemisphereLight(0xfffaff, 0xb39bab, 0.42);
  barAmbient.layers.set(BAR_LIGHT_LAYER);
  scene.add(barAmbient);

  const floor = new THREE.Mesh(
    new THREE.BoxGeometry(13, 0.25, 3),
    new THREE.MeshStandardMaterial({ color: 0xd8bdcc, roughness: 0.7 })
  );
  floor.position.y = -0.12;
  floor.receiveShadow = true;
  scene.add(floor);

  return { scene, camera, renderer };
}

export function createValueTexture(value, style, renderer) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = style === 'insertion' ? 512 : 256;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Unable to create the value-label canvas context.');

  if (style === 'insertion') {
    context.imageSmoothingEnabled = true;
    context.shadowColor = 'rgba(63, 28, 54, 0.75)';
    context.shadowBlur = 12;
    context.shadowOffsetY = 4;
    context.lineWidth = 12;
    context.strokeStyle = '#6f3f5d';
    context.fillStyle = '#ffffff';
    context.font = 'bold 190px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.strokeText(value, 256, 256);
    context.fillText(value, 256, 256);

    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    texture.needsUpdate = true;
    return texture;
  }

  const text = String(value);
  const fontSize = Math.max(54, Math.min(150, 1000 / text.length));
  context.fillStyle = '#ffffff';
  context.font = `bold ${fontSize}px Arial`;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(text, 256, 132, 480);
  return new THREE.CanvasTexture(canvas);
}

function createBarOutline(width, height, depth, radius) {
  const halfWidth = width / 2;
  const halfHeight = height / 2;
  const shape = new THREE.Shape();

  shape.moveTo(-halfWidth + radius, -halfHeight);
  shape.lineTo(halfWidth - radius, -halfHeight);
  shape.absarc(halfWidth - radius, -halfHeight + radius, radius, -Math.PI / 2, 0);
  shape.lineTo(halfWidth, halfHeight - radius);
  shape.absarc(halfWidth - radius, halfHeight - radius, radius, 0, Math.PI / 2);
  shape.lineTo(-halfWidth + radius, halfHeight);
  shape.absarc(-halfWidth + radius, halfHeight - radius, radius, Math.PI / 2, Math.PI);
  shape.lineTo(-halfWidth, -halfHeight + radius);
  shape.absarc(-halfWidth + radius, -halfHeight + radius, radius, Math.PI, Math.PI * 1.5);

  const points = shape.getPoints(8).map(({ x, y }) => new THREE.Vector3(x, y, depth / 2 + 0.008));
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  return new THREE.LineLoop(
    geometry,
    new THREE.LineBasicMaterial({ color: 0xffe6f0, transparent: true, opacity: 0.95 })
  );
}

export function createComparisonBars(scene, values, renderer) {
  const spacing = getBarSpacing(values.length);
  const width = getBarWidth(values.length);

  return values.map((value, index) => {
    const height = getBarHeight(value, values);
    const material = createBarMaterial(BAR_COLORS[index % BAR_COLORS.length]);
    const bar = new THREE.Mesh(createBarGeometry(width, height, BAR_DEPTH), material);
    bar.layers.enable(BAR_LIGHT_LAYER);
    bar.castShadow = true;
    bar.position.set((index - (values.length - 1) / 2) * spacing, height / 2 + 0.1, 0);
    bar.userData = { value, height, id: index };

    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(width * 0.82, Math.min(0.7, height * 0.5)),
      new THREE.MeshBasicMaterial({ map: createValueTexture(value, 'insertion', renderer), transparent: true })
    );
    label.position.z = BAR_DEPTH / 2 + 0.006;
    bar.add(label);

    const outline = createBarOutline(width, height, BAR_DEPTH, Math.min(width * 0.15, height / 2, BAR_DEPTH / 2));
    outline.visible = false;
    outline.renderOrder = 2;
    bar.add(outline);
    bar.userData.outline = outline;
    scene.add(bar);
    return bar;
  });
}

export function getBarX(index, count) {
  return (index - (count - 1) / 2) * getBarSpacing(count);
}

export function resizeVisualization(stage, renderer, camera, fitWidth = false) {
  if (!stage.clientWidth || !stage.clientHeight) return false;
  renderer.setSize(stage.clientWidth, stage.clientHeight, false);
  camera.aspect = stage.clientWidth / stage.clientHeight;

  if (fitWidth) {
    camera.position.z = Math.max(
      12,
      10.4 / (2 * Math.tan(THREE.MathUtils.degToRad(34 / 2)) * camera.aspect)
    );
    camera.lookAt(0, 1.35, 0);
  }

  camera.updateProjectionMatrix();
  return true;
}

export function disposeBars(scene, bars) {
  bars.forEach((bar) => {
    scene.remove(bar);
    bar.traverse((object) => {
      object.geometry?.dispose();
      if (Array.isArray(object.material)) {
        object.material.forEach((material) => {
          material.map?.dispose();
          material.dispose();
        });
      } else if (object.material) {
        object.material.map?.dispose();
        object.material.dispose();
      }
    });
  });
}
