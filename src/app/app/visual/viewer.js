import { meshLabel } from "./atlas";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export async function createViewer(canvas, organ, pick, signal) {
  const response = await fetch("/anatomy/" + organ.file + ".glb", { signal });
  if (!response.ok) throw Error("Missing model");
  const { scene: model } = await new GLTFLoader().parseAsync(await response.arrayBuffer(), "");
  signal.throwIfAborted();
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, .01, 80);
  const bounds = new THREE.Box3().setFromObject(model);
  const pivot = new THREE.Group();
  model.position.sub(bounds.getCenter(new THREE.Vector3()));
  pivot.add(model);
  pivot.scale.setScalar(2 / Math.max(...bounds.getSize(new THREE.Vector3()).toArray()));
  const light = new THREE.DirectionalLight(0xfff8ef, 2.3);
  light.position.set(-3, 5, 4);
  const edge = new THREE.DirectionalLight(0xffddc4, 2.5);
  edge.position.set(2, 2, -3);
  scene.add(pivot, new THREE.HemisphereLight(0xfffaf6, 0xc3adac, 1.45), light, edge);
  const meshes = [];
  const parts = [];
  const colors = ["#a24539","#ca7260","#924153","#e59a72","#946059","#af7160"];
  const fullScale = pivot.scale.x;
  model.traverse(mesh => {
    if (!mesh.isMesh) return;
    let path = "";
    for (let node = mesh; node; node = node.parent) path += "/" + node.name;
    const group = organ.items ? organ.parts.find(([,file])=>mesh.name===file)
      : organ.parts?.find(([,pattern])=>path.includes(pattern));
    let index = organ.items ? organ.parts.indexOf(group) : group ? parts.indexOf(group) : -1;
    if (organ.items) {
      if (!group) throw Error("Unknown body structure");
      parts[index] = group;
    } else if (index < 0) {
      index = parts.length;
      parts.push(group || [meshLabel(mesh.name), mesh.name, colors[index % colors.length]]);
    }
    mesh.userData.part = index;
    mesh.material.dispose();
    mesh.material = new THREE.MeshStandardMaterial({color: parts[index]?.[2] || "#bb7767", roughness:.62, side: THREE.DoubleSide});
    meshes.push(mesh);
  });
  camera.position.set(0, 0, organ.items ? 4.1 : 4.9);
  const orbit = new OrbitControls(camera, canvas);
  orbit.enablePan = false;
  orbit.minDistance = 1.65;
  orbit.maxDistance = 9;
  const draw = () => renderer.render(scene, camera);
  orbit.addEventListener("change", draw);
  const resize = () => {
    const {clientWidth:w, clientHeight:h} = canvas;
    if (!w || !h) return;
    camera.aspect = w/h;
    camera.zoom = Math.min(1, w/h * (organ.items ? 1.65 : 1));
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
    draw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  let start;
  const down = e => { start = e.isPrimary ? [e.clientX,e.clientY] : null; };
  const up = e => {
    if (!start || Math.hypot(e.clientX-start[0],e.clientY-start[1]) > 5) return;
    const box = canvas.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera({x:2*(e.clientX-box.left)/box.width-1,y:1-2*(e.clientY-box.top)/box.height},camera);
    const hit = ray.intersectObjects(meshes.filter(m => m.visible && m.material.opacity > .15), false)[0];
    if (hit?.object.userData.part >= 0) pick(hit.object.userData.part);
  };
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointerup", up);
  return {
    parts,
    highlight(index, solo, system, outline) {
      pivot.position.set(0, 0, 0);
      pivot.scale.setScalar(fullScale);
      pivot.updateMatrixWorld(true);
      const selected = new THREE.Box3();
      for (const mesh of meshes) {
        const dim = index !== null && mesh.userData.part !== index;
        const item = organ.items?.[mesh.userData.part];
        const shell = item?.key === "skin" && mesh.userData.part !== index && system !== "Integumentary";
        mesh.visible = (!solo || !dim) && (shell ? outline : !item || !system || item.system === system);
        if (solo && mesh.visible) selected.expandByObject(mesh);
        mesh.material.transparent = dim || shell;
        mesh.material.depthWrite = !dim && !shell;
        mesh.material.opacity = shell ? .115 : dim ? .09 : 1;
        mesh.material.needsUpdate = true;
      }
      if (!selected.isEmpty()) {
        const factor = 2 / Math.max(...selected.getSize(new THREE.Vector3()).toArray());
        pivot.scale.multiplyScalar(factor);
        selected.getCenter(pivot.position).multiplyScalar(-factor);
      }
      draw();
    },
    move(key) {
      if (key === "Home") return orbit.reset();
      const pos = new THREE.Spherical().setFromVector3(camera.position);
      if (key === "+" || key === "-") pos.radius *= key === "+" ? .82 : 1/.82;
      if (key === "ArrowLeft" || key === "ArrowRight") pos.theta += key === "ArrowLeft" ? .33 : -.33;
      if (key === "ArrowUp" || key === "ArrowDown") pos.phi += key === "ArrowUp" ? -.25 : .25;
      pos.phi = THREE.MathUtils.clamp(pos.phi, .01, Math.PI-.01);
      camera.position.setFromSpherical(pos);
      orbit.update();
    },
    dispose() {
      observer.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointerup", up);
      orbit.dispose();
      meshes.forEach(m => { m.geometry.dispose(); m.material.dispose(); });
      renderer.dispose();
    },
  };
}
