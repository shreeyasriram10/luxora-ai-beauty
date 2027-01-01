import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// A studio of softboxes, seen only as reflections in the glass and gold.
function useStudio() {
  const gl = useThree((s) => s.gl);
  const env = useMemo(() => {
    const room = new THREE.Scene();
    room.background = new THREE.Color('#b9a28a');
    const light = (w, h, pos, power, color = '#fff4e4') => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
      m.position.set(...pos);
      m.lookAt(0, 0, 0);
      room.add(m);
    };
    light(4, 9, [-8, 3, 4], 8);
    light(1, 9, [8, 1, 3], 6);
    light(10, 3, [0, 9, 1], 5);
    light(8, 3, [0, -8, 3], 1.4, '#e9b878');
    const pmrem = new THREE.PMREMGenerator(gl);
    const target = pmrem.fromScene(room, 0.02);
    pmrem.dispose();
    return target;
  }, [gl]);
  useEffect(() => () => env.dispose(), [env]);
  return env.texture;
}

const Z = { photo: 0, text: 0.05, drops: 1.1, lens: 1.4 };

function Photo({ url, ratio, focus }) {
  const texture = useLoader(THREE.TextureLoader, url, (l) => l.setCrossOrigin('anonymous'));
  const { width, height } = useThree((s) => s.viewport);
  const gl = useThree((s) => s.gl);
  useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
  }, [texture, gl]);
  // Same maths as CSS object-fit: cover with object-position, so the two line up.
  const scale = Math.max(width, height * ratio);
  const w = scale;
  const h = scale / ratio;
  return (
    <mesh position={[(0.5 - focus[0]) * (w - width), (focus[1] - 0.5) * (h - height), Z.photo]}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

/** Repaints the page's own headline behind the glass so the lens can bend it. */
function Headline({ target, onReady }) {
  const { viewport, size } = useThree();
  const [sprite, setSprite] = useState(null);
  useEffect(() => {
    // On small screens the headline sits below the photo, so the page keeps its own.
    if (!window.matchMedia('(min-width: 1024px)').matches) { setSprite(null); onReady(); return undefined; }
    let live = true;
    let texture;
    (async () => {
      await document.fonts.ready;
      const el = target.current;
      if (!live || !el) return;
      const host = el.closest('section').getBoundingClientRect();
      const css = getComputedStyle(el);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const lines = [...el.querySelectorAll('[data-line]')].map((n) => ({ text: n.textContent, box: n.getBoundingClientRect() }));
      const pad = 40;
      const left = Math.min(...lines.map((l) => l.box.left)) - pad;
      const top = Math.min(...lines.map((l) => l.box.top)) - pad;
      const right = Math.max(...lines.map((l) => l.box.right)) + pad;
      const bottom = Math.max(...lines.map((l) => l.box.bottom)) + pad;
      const canvas = document.createElement('canvas');
      canvas.width = (right - left) * dpr;
      canvas.height = (bottom - top) * dpr;
      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);
      ctx.font = `${css.fontWeight} ${css.fontSize} ${css.fontFamily}`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = css.letterSpacing;
      ctx.fillStyle = css.getPropertyValue('--headline') || '#2a1a12';
      ctx.textBaseline = 'alphabetic';
      for (const { text, box } of lines) {
        const m = ctx.measureText(text);
        const ascent = m.fontBoundingBoxAscent;
        const content = ascent + m.fontBoundingBoxDescent;
        ctx.fillText(text, box.left - left, box.top - top + (box.height - content) / 2 + ascent);
      }
      texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      const unit = viewport.width / size.width;
      setSprite({
        texture,
        w: (right - left) * unit,
        h: (bottom - top) * unit,
        x: ((left + right) / 2 - host.left - size.width / 2) * unit,
        y: -((top + bottom) / 2 - host.top - size.height / 2) * unit,
      });
      onReady();
    })();
    return () => { live = false; texture?.dispose(); };
  }, [target, viewport.width, size.width, size.height, onReady]);
  if (!sprite) return null;
  // Drawn in the opaque pass (alphaTest off, blending on) so transmission sees it.
  return (
    <mesh position={[sprite.x, sprite.y, Z.text]} renderOrder={1}>
      <planeGeometry args={[sprite.w, sprite.h]} />
      <meshBasicMaterial map={sprite.texture} toneMapped={false} blending={THREE.CustomBlending} blendSrc={THREE.OneFactor} blendDst={THREE.OneMinusSrcAlphaFactor} premultipliedAlpha transparent={false} depthWrite={false} />
    </mesh>
  );
}

function Lens({ env, pointer, calm }) {
  const group = useRef();
  const { width, height } = useThree((s) => s.viewport);
  const narrow = width < height;
  const radius = narrow ? Math.min(width * 0.24, height * 0.2) : height * 0.215;
  const home = narrow ? [width * 0.08, height * 0.04] : [width * 0.12, height * 0.03];

  useFrame(({ clock }, dt) => {
    const g = group.current;
    const t = clock.elapsedTime;
    let x = home[0];
    let y = home[1];
    if (!calm) {
      if (pointer.current) {
        x = pointer.current[0] * width * 0.5;
        y = pointer.current[1] * height * 0.5;
        if (!narrow && x < -0.12 * width) y = Math.max(y, 0.1 * height); // stay on the headline, off the paragraph
      } else {
        x += Math.sin(t * 0.42) * width * (narrow ? 0.16 : 0.15);
        y += Math.sin(t * 0.63 + 1) * height * 0.09;
      }
    }
    const k = calm ? 1 : 1 - Math.exp(-dt * 3.4);
    const dx = x - g.position.x;
    const dy = y - g.position.y;
    g.position.x += dx * k;
    g.position.y += dy * k;
    // Leans into its own movement, like something with weight.
    g.rotation.y += (THREE.MathUtils.clamp(dx * 0.35, -0.5, 0.5) - g.rotation.y) * k;
    g.rotation.x += (THREE.MathUtils.clamp(-dy * 0.35, -0.5, 0.5) - g.rotation.x) * k;
  });

  return (
    <group ref={group} position={[home[0], home[1], Z.lens]}>
      <mesh scale={[radius, radius, radius * 0.34]}>
        <sphereGeometry args={[1, 96, 64]} />
        <meshPhysicalMaterial transmission={1} roughness={0} ior={1.42} thickness={radius * 1.15} dispersion={2.2} envMap={env} envMapIntensity={0.8} specularIntensity={0.9} clearcoat={1} clearcoatRoughness={0} color="#fffdf8" toneMapped={false} />
      </mesh>
      <mesh>
        <torusGeometry args={[radius * 1.005, radius * 0.032, 32, 160]} />
        <meshStandardMaterial color="#e3c48c" metalness={1} roughness={0.16} envMap={env} envMapIntensity={1.15} />
      </mesh>
    </group>
  );
}

const DROPS = [
  [-0.1, 0.27, 0.026, 0.9], [0.42, 0.2, 0.055, 0.6], [0.45, -0.19, 0.03, 1.2], [0.3, -0.31, 0.044, 0.75], [0.38, -0.39, 0.018, 1.4],
];

function Drops({ env, calm }) {
  const refs = useRef([]);
  const { width, height } = useThree((s) => s.viewport);
  useFrame(({ clock }) => {
    if (calm) return;
    const t = clock.elapsedTime;
    DROPS.forEach(([, y, r, speed], i) => {
      const m = refs.current[i];
      if (!m) return;
      m.position.y = y * height + Math.sin(t * speed + i * 2) * height * 0.018;
      const s = r * height;
      const wobble = Math.sin(t * speed * 1.7 + i) * 0.035;
      m.scale.set(s * (1 + wobble), s * (1 - wobble), s);
    });
  });
  return DROPS.map(([x, y, r], i) => (
    <mesh key={x} ref={(el) => { refs.current[i] = el; }} position={[x * width, y * height, Z.drops]} scale={r * height}>
      <sphereGeometry args={[1, 48, 32]} />
      <meshPhysicalMaterial transmission={1} roughness={0.02} ior={1.36} thickness={r * height * 2.4} attenuationColor="#e8a94e" attenuationDistance={r * height * 7} envMap={env} envMapIntensity={0.9} clearcoat={1} color="#fff6e6" toneMapped={false} />
    </mesh>
  ));
}

function Dust({ calm }) {
  const ref = useRef();
  const { width, height } = useThree((s) => s.viewport);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(70 * 3);
    for (let i = 0; i < 70; i += 1) {
      p[i * 3] = (Math.random() - 0.5) * width * 1.1;
      p[i * 3 + 1] = (Math.random() - 0.5) * height * 1.1;
      p[i * 3 + 2] = 0.2 + Math.random() * 2;
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    return g;
  }, [width, height]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(({ clock }) => {
    if (calm || !ref.current) return;
    ref.current.position.y = Math.sin(clock.elapsedTime * 0.12) * height * 0.04;
    ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.05) * 0.03;
  });
  return <points ref={ref} geometry={geometry}><pointsMaterial size={0.022} color="#fff3d6" transparent opacity={0.75} depthWrite={false} toneMapped={false} /></points>;
}

/** Watches real frame times. Too slow: lower the resolution, then hold still. */
function Governor({ onStill }) {
  const setDpr = useThree((s) => s.setDpr);
  const gl = useThree((s) => s.gl);
  const seen = useRef({ frames: 0, time: 0, step: 0 });
  useFrame((_, dt) => {
    const s = seen.current;
    if (dt > 0.6) return; // a hidden tab waking up, not a slow device
    s.frames += 1;
    s.time += dt;
    if (s.frames < 45 && s.time < 3) return;
    const slow = s.time / s.frames > 0.034;
    s.frames = 0;
    s.time = 0;
    if (!slow) return;
    s.step += 1;
    if (s.step === 1) { setDpr(1); gl.transmissionResolutionScale = 0.6; }
    if (s.step === 3) onStill();
  });
  return null;
}

function Scene({ photo, headline, pointer, calm, onReady }) {
  const env = useStudio();
  return (
    <>
      <Photo url={photo.src} ratio={photo.ratio} focus={photo.focus} />
      <Headline target={headline} onReady={onReady} />
      <Dust calm={calm} />
      <Drops env={env} calm={calm} />
      <Lens env={env} pointer={pointer} calm={calm} />
    </>
  );
}

export default function LensScene({ photo, headline, pointer, active, calm: wantsCalm, onReady }) {
  const [still, setStill] = useState(false);
  const calm = wantsCalm || still;
  return (
    <Canvas
      flat
      dpr={[1, 1.75]}
      frameloop={calm ? 'demand' : active ? 'always' : 'never'}
      camera={{ position: [0, 0, 14], fov: 24, near: 1, far: 40 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      resize={{ scroll: false }}
      style={{ pointerEvents: 'none' }}
    >
      {calm ? null : <Governor onStill={() => setStill(true)} />}
      <Scene photo={photo} headline={headline} pointer={pointer} calm={calm} onReady={onReady} />
    </Canvas>
  );
}
