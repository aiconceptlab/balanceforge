import React, { useEffect, useRef, useState } from "react";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

const pi = Math.PI;
function add(parent, g, m, x = 0, y = 0, z = 0) {
  const obj = new T.Mesh(g, m);
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
const solid = (color) => new T.MeshBasicMaterial({ color });
function box(p, m, x, y, z, w, h, d, r = 0) {
  return add(
    p,
    r ? new RoundedBoxGeometry(w, h, d, 1, r) : new T.BoxGeometry(w, h, d),
    m,
    x,
    y,
    z,
  );
}
function texture(draw, size = 512) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d"), size);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
function batch(group) {
  const groups = new Map();
  for (const obj of [...group.children]) {
    if (!obj.isMesh) continue;
    obj.updateMatrix();
    let g = obj.geometry.index
      ? obj.geometry.toNonIndexed()
      : obj.geometry.clone();
    g.applyMatrix4(obj.matrix);
    if (!groups.has(obj.material)) groups.set(obj.material, []);
    groups.get(obj.material).push(g);
    obj.geometry.dispose();
    obj.removeFromParent();
  }
  for (const [m, list] of groups) {
    add(group, mergeGeometries(list), m);
    list.forEach((g) => g.dispose());
  }
}
function buildCar(info, scene, shadow) {
  const car = new T.Group();
  scene.add(car);
  const heavy = info.armour >= 16,
    light = info.speed > 80;
  const coat = (color, metalness = 0.46, roughness = 0.29) =>
    new T.MeshStandardMaterial({ color, metalness, roughness });
  const body = coat(info.color, 0.33),
    glass = coat(0x12263a, 0.72, 0.16),
    rubber = coat(0x10131c, 0.1, 0.76),
    black = coat(0x21293a),
    metal = coat(0x7d90a6),
    white = solid("#edffff"),
    neon = solid(info.color),
    red = solid("#ff3057");
  const width = heavy ? 1.06 : light ? 0.86 : 0.95,
    rad = heavy ? 0.51 : light ? 0.395 : 0.455;
  const panel = (m, x, y, z, w, h, d, r = 0.04) =>
    box(car, m, x, y, z, w, h, d, r);
  panel(rubber, 0, 0.39, 0, 1.65, 0.34, 3.8, 0.13);
  panel(body, 0, 0.65, 0, width * 1.76, 0.49, 3.66, 0.15);
  panel(glass, 0, 0.97, -0.32, width * 1.54, 0.56, 1.98, 0.25);
  panel(body, 0, 1.26, -0.46, width * 1.22, 0.11, 1.11, 0.055);
  panel(glass, 0, 1.04, 0.38, width * 1.36, 0.1, 0.91).rotation.x = 0.54;
  panel(body, 0, 0.795, 1.16, width * 1.52, 0.25, 1.46, 0.085).rotation.x =
    0.115;
  panel(black, 0, 0.53, 1.89, width * 1.71, 0.31, 0.16);
  panel(black, 0, 0.27, 1.94, width * 1.94, 0.085, 0.29);
  panel(neon, 0, 0.32, 2.079, 1.2, 0.027, 0.02, 0);
  for (let n = -4; n <= 4; n++)
    panel(metal, n * 0.08, 0.52, 1.98, 0.019, 0.17, 0.025, 0);
  for (const s of [-1, 1]) {
    panel(body, s * 0.75 * width, 1.035, 0.33, 0.079, 0.084, 0.91).rotation.x =
      0.55;
    panel(body, s * 0.87 * width, 0.78, 0, 0.27, 0.39, 1.91);
    panel(black, s * width, 0.4, 0, 0.14, 0.2, 1.48);
    panel(neon, s * 1.073 * width, 0.42, 0, 0.03, 0.046, 1.39, 0);
    panel(black, s * 0.57 * width, 0.686, 1.86, 0.52, 0.2, 0.17);
    panel(white, s * 0.57 * width, 0.7, 1.956, 0.43, 0.075, 0.025, 0.01);
    panel(red, s * 0.61 * width, 0.71, -1.84, 0.49, 0.09, 0.04);
    panel(black, s * 0.62 * width, 1.045, -1.55, 0.09, 0.55, 0.13);
    if (light || info.name === "Rift")
      panel(body, s * 1.02, 1.34, -1.61, 0.08, 0.28, 0.59);
    if (heavy) {
      panel(white, s * 0.162, 0.923, 1.28, 0.15, 0.014, 1.16, 0).rotation.x =
        0.115;
      panel(white, s * 0.162, 1.319, -0.46, 0.15, 0.012, 1.01, 0);
    } else
      panel(black, s * 0.38, 0.934, 1.02, 0.16, 0.04, 0.62).rotation.x = 0.115;
    for (const z of [-1.23, 1.22]) {
      const x = s * width;
      const cyl = (r, depth, offset, m) => {
        const a = add(
          car,
          new T.CylinderGeometry(r, r, depth, 24),
          m,
          x + s * offset,
          rad,
          z,
        );
        a.rotation.z = pi / 2;
      };
      cyl(rad, 0.415, 0, rubber);
      cyl(rad * 0.77, 0.435, 0, black);
      cyl(rad * 0.69, 0.44, 0, metal);
      cyl(rad * 0.61, 0.46, 0, rubber);
      cyl(rad * 0.25, 0.49, 0, body);
      for (let k = 0; k < 6; k++) {
        let a = (k * pi) / 3;
        panel(
          black,
          x + s * 0.238,
          rad + rad * 0.4 * Math.cos(a),
          z + rad * 0.4 * Math.sin(a),
          0.035,
          0.31 * rad,
          0.065,
          0,
        ).rotation.x = a;
      }
      const ring = add(
        car,
        new T.TorusGeometry(rad * 0.75, 0.019, 5, 32),
        neon,
        x + s * 0.24,
        rad,
        z,
      );
      ring.rotation.y = pi / 2;
      if (!light)
        panel(
          body,
          s * width * 0.91,
          rad * 2 + 0.025,
          z,
          0.51,
          0.137,
          1.02,
          0.06,
        );
      if (heavy)
        for (let k = 0; k < 4; k++)
          panel(
            black,
            x * 0.92,
            rad * 2 + 0.098,
            z - 0.19 + k * 0.12,
            0.3,
            0.012,
            0.048,
            0,
          );
    }
    for (let k = 0; k < 4; k++)
      panel(
        black,
        s * 1.025 * width,
        0.76,
        -0.38 + k * 0.13,
        0.04,
        0.27,
        0.061,
        0,
      ).rotation.x = -0.44;
  }
  panel(black, 0, 1.33, -1.61, 2.02, 0.11, 0.44);
  panel(body, 0, 1.395, -1.61, 2.02, 0.028, 0.38, 0.01);
  if (info.name === "Bolt" || info.name === "Vega")
    panel(body, 0, 1.37, -0.83, 0.083, 0.32, 0.71).rotation.x = 0.25;
  batch(car);
  function pool(color, opacity, w, h, y, z = 0) {
    let p = add(
      car,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({
        map: shadow,
        color,
        opacity,
        transparent: true,
        depthWrite: false,
        blending: color === 0 ? T.NormalBlending : T.AdditiveBlending,
      }),
      0,
      y,
      z,
    );
    p.rotation.x = -pi / 2;
  }
  pool(0, 0.98, 4.6, 6.6, 0.01);
  pool(info.color, 0.39, 3.8, 5.9, 0.021);
  pool("#adffff", 0.28, 2.9, 3.5, 0.024, 2);
  const flash = new T.PointLight(info.color, 0, 6);
  flash.position.set(0, 1.7, 1);
  car.add(flash);
  return { car, flash };
}

function stadium(scene, shadow) {
  const steel = new T.MeshStandardMaterial({
    color: 0x182439,
    metalness: 0.55,
    roughness: 0.48,
  });
  const blue = solid("#40838e"),
    ice = solid("#c5ffff"),
    dark = solid("#223044");
  const track = texture((c, s) => {
    c.fillStyle = "#192533";
    c.fillRect(0, 0, s, s);
    for (let i = 0; i < 130000; i++) {
      c.fillStyle = i % 2 ? "#ffffff0d" : "#0000001a";
      c.fillRect(Math.random() * s, Math.random() * s, 2, 2);
    }
    for (let i = 0; i < s; i += s / 16) {
      c.fillStyle = "#060b14";
      c.fillRect(i, 0, 3, s);
      c.fillRect(0, i, s, 3);
      c.fillStyle = "#526478";
      c.fillRect(i + 3, 0, 1, s);
      c.fillRect(0, i + 3, s, 1);
    }
    c.translate(s / 2, s / 2);
    for (const [r, w, col, dash] of [
      [152, 2, "#90a4ae", []],
      [315, 5, "#546679", []],
      [334, 23, "#435565", [4, 18]],
      [500, 4, "#7596a4", []],
      [526, 3, "#83ffff", []],
      [550, 16, "#57848d", [56, 14]],
      [860, 4, "#478897", []],
    ]) {
      c.setLineDash(dash);
      c.strokeStyle = col;
      c.lineWidth = w;
      c.beginPath();
      c.arc(0, 0, r, 0, pi * 2);
      c.stroke();
    }
    c.setLineDash([]);
    c.font = "italic 900 106px Arial";
    c.fillStyle = "#607382";
    c.textAlign = "center";
    c.fillText("BF", 0, 35);
    for (let i = 0; i < 24; i++) {
      c.rotate(pi / 12);
      c.fillStyle = "#718395";
      c.fillRect(-2, 364, 4, i % 3 === 0 ? 99 : 28);
    }
  }, 2048);
  track.anisotropy = 4;
  const ground = add(
    scene,
    new T.PlaneGeometry(34, 34),
    new T.MeshStandardMaterial({ map: track, metalness: 0.31, roughness: 0.6 }),
  );
  ground.rotation.x = -pi / 2;
  const stands = new T.Group();
  scene.add(stands);
  for (let i = 0; i < 48; i++) {
    const a = (i * pi) / 24;
    const wall = (r, y, w, h, d, m, offset = 0) => {
      const b = box(
        stands,
        m,
        r * Math.sin(a) + offset * Math.cos(a),
        y,
        r * Math.cos(a) - offset * Math.sin(a),
        w,
        h,
        d,
      );
      b.rotation.y = a;
      return b;
    };
    wall(11, 0.49, 1.42, 0.98, 0.3, steel);
    wall(10.82, 0.81, 1.31, 0.044, 0.035, ice);
    wall(10.82, 0.19, 1.4, 0.05, 0.035, blue);
    wall(13, 1.7, 1.64, 1.43, 0.2, dark);
    for (let k = 0; k < 20; k++)
      wall(
        12.8,
        1.14 + Math.random() * 1.23,
        0.041,
        0.045,
        0.03,
        k % 5 === 0 ? ice : blue,
        Math.random() * 1.62 - 0.81,
      );
    if (i % 4 === 0) {
      wall(13, 2.25, 0.42, 4.5, 0.63, steel);
      wall(12.65, 3, 0.087, 2, 0.07, blue);
      for (let j = 0; j < 6; j++)
        wall(12.53, 4.3, 0.24, 0.21, 0.08, ice, (j - 2.5) * 0.315);
    }
  }
  batch(stands);
  for (const s of [-1, 1]) {
    const glow = add(
      scene,
      new T.PlaneGeometry(18, 9),
      new T.MeshBasicMaterial({
        map: shadow,
        transparent: true,
        opacity: 0.5,
        color: s < 0 ? "#3565bd" : "#168caa",
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
      s * 6,
      3,
      -10,
    );
    glow.rotation.y = -s * 0.32;
  }
}
function createScene(el, pair, getState) {
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
  el.appendChild(renderer.domElement);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(29, 1, 0.1, 80);
  scene.background = new T.Color("#0b1425");
  scene.fog = new T.FogExp2("#10213a", 0.038);
  const env = texture((c, s) => {
    c.fillStyle = "#152037";
    c.fillRect(0, 0, s, s);
    c.fillStyle = "#c6dcff";
    c.fillRect(0, 25, s, 150);
    c.fillStyle = "#ffffff";
    for (let i = 0; i < 5; i++) c.fillRect(i * 102, 166, 43, 80);
  });
  env.mapping = T.EquirectangularReflectionMapping;
  scene.environment = env;
  const shadow = texture((c, s) => {
    const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    g.addColorStop(0, "white");
    g.addColorStop(0.38, "#ffffffc0");
    g.addColorStop(1, "#ffffff00");
    c.fillStyle = g;
    c.fillRect(0, 0, s, s);
  });
  scene.add(new T.HemisphereLight("#cfdeff", "#6088ab", 1.45));
  const light = new T.DirectionalLight("#fff1dd", 2.55);
  light.position.set(-5, 9, 5);
  scene.add(light);
  const rim = new T.DirectionalLight("#7dcfff", 3.3);
  rim.position.set(2, 4, -5);
  scene.add(rim);
  stadium(scene, shadow);
  const cars = pair.map((info) => {
    const { car, flash } = buildCar(info, scene, shadow);
    const ray = add(
      scene,
      new T.CylinderGeometry(0.036, 0.073, 1, 8),
      solid(info.color),
    );
    const wave = add(
      scene,
      new T.TorusGeometry(1, 0.025, 5, 48),
      solid(info.color),
    );
    wave.rotation.x = -pi / 2;
    const sparks = Array.from({ length: 14 }, () =>
      box(scene, solid(info.color), 0, 0, 0, 0.037, 0.13, 0.04),
    );
    return { car, flash, ray, wave, sparks };
  });
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = el;
    if (w && h) {
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.fov =
        (2 * Math.atan(Math.max(0.259, 0.532 / camera.aspect)) * 180) / pi;
      camera.updateProjectionMatrix();
      last = 0;
    }
  };
  const observer = new ResizeObserver(resize);
  observer.observe(el);
  let id,
    last = 0,
    spin = 0,
    drag = null,
    tilt = 0,
    lastMode = "";
  resize();
  const down = (e) => {
    drag = e.clientX;
    el.setPointerCapture(e.pointerId);
  };
  const move = (e) => {
    if (drag !== null) {
      tilt += (e.clientX - drag) * 0.006;
      drag = e.clientX;
    }
  };
  const up = () => {
    drag = null;
  };
  el.onpointerdown = down;
  el.onpointermove = move;
  el.onlostpointercapture = up;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let visible = true;
  const view = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
  });
  view.observe(el);
  function draw(ms) {
    id = requestAnimationFrame(draw);
    if (!visible) return;
    const { time, frames, mode, winner } = getState(),
      play = mode === "live",
      done = mode === "done";
    if (
      ms - last < (play ? 15 : 48) ||
      (!play &&
        reduced &&
        last > 0 &&
        lastMode === mode &&
        drag === null &&
        Math.abs(spin - tilt) < 0.001)
    )
      return;
    last = ms;
    lastMode = mode;
    const t = time * 0.12,
      seconds = ms * 0.001;
    spin += (tilt - spin) * 0.12;
    const angle =
      spin +
      (play
        ? 0.24 * Math.sin(t * 1.3)
        : reduced
          ? 0
          : 0.095 * Math.sin(seconds * 0.65));
    const zoom = 9.85 + (play ? 0.45 + 0.24 * Math.sin(t * 2) : 0);
    const height = play ? 5.35 : 3.15;
    camera.position.set(
      Math.sin(angle) * zoom,
      height + Math.max(0, zoom - 12) * 0.165,
      Math.cos(angle) * zoom,
    );
    camera.lookAt(0, 0.72, 0);
    cars.forEach(({ car }, i) => {
      const s = i === 0 ? -1 : 1,
        pace = pair[i].speed / 80;
      const pos = play ? Math.sin(t * pace * 3) : 0;
      car.position.set(
        s * (2.77 + 0.39 * pos),
        0,
        play ? 1.23 * Math.sin(2 * t * pace + s) : 0,
      );
      car.rotation.y =
        -s * (play ? 1.26 + 0.54 * Math.cos(t * pace * 2 + s) : 0.89);
      car.rotation.z = play ? 0.06 * pos : 0;
    });
    cars.forEach(({ car, flash, ray, wave, sparks }, i) => {
      const target = cars[1 - i].car.position,
        dt = time - Math.floor(time);
      const damage = frames[Math.floor(time)]?.damage[i];
      ray.visible = play && damage != null && dt < 0.88;
      if (ray.visible) {
        const start = car.position.clone();
        start.y = 0.91;
        const end = target.clone();
        end.y = damage ? 1 : 2.45;
        ray.position.lerpVectors(start, end, 0.5);
        ray.scale.y = start.distanceTo(end);
        ray.quaternion.setFromUnitVectors(
          new T.Vector3(0, 1, 0),
          end.sub(start).normalize(),
        );
      }
      let age = 100;
      for (let k = 0; k < 4; k++)
        if (frames[Math.floor(time) - k]?.damage[1 - i]) {
          age = dt + k;
          break;
        }
      const lost = done && winner !== i;
      flash.intensity = play && age < 1 ? 14 : lost ? 4 : 0;
      wave.visible = (play && age < 2) || lost;
      wave.position.copy(car.position);
      wave.position.y = 0.08;
      wave.scale.setScalar(lost ? 2.16 : 1 + age);
      sparks.forEach((v, j) => {
        v.visible = wave.visible;
        if (v.visible) {
          let p = lost ? (seconds * 1.6 + j * 0.132) % 1 : age * 0.5;
          v.position.copy(car.position);
          v.position.x += Math.cos(j * 2.4) * (1 + p);
          v.position.z += Math.sin(j * 2.4) * (1 + p);
          v.position.y = 0.55 + 4 * p * (1 - p) * (1 + (j % 3) * 0.55);
          v.rotation.z = j + p;
        }
      });
    });
    renderer.render(scene, camera);
  }
  id = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(id);
    observer.disconnect();
    view.disconnect();
    el.onpointerdown = el.onpointermove = el.onlostpointercapture = null;
    scene.traverse((o) => {
      o.geometry?.dispose();
      o.material?.map?.dispose();
      o.material?.dispose();
    });
    env.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
export default function Arena({ pair, state }) {
  const ref = useRef(),
    data = useRef(state),
    [failed, setFailed] = useState(false);
  data.current = state;
  useEffect(() => {
    try {
      return createScene(ref.current, pair, () => data.current);
    } catch (e) {
      console.error(e);
      setFailed(true);
    }
  }, [pair[0].name, pair[1].name]);
  return (
    <div ref={ref} className="canvas">
      {failed && (
        <p>3D needs WebGL 2. Predictions and simulations still work.</p>
      )}
    </div>
  );
}
