// ------------------------------------------------------------ materials
const mats = {};
const mat = (c, o = {}) => { const k = c + JSON.stringify(o); return mats[k] || (mats[k] = new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.78, metalness: 0 }, o))); };
const glow = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
const rb = (w, h, d, r, m) => new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 7, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001)), m);
const put = (parent, mesh, x = 0, y = 0, z = 0) => { mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh; };
const capsule = (r, len, m) => new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 8, 20), m);
const cyl = (rt, rb_, h, seg, m) => new THREE.Mesh(new THREE.CylinderGeometry(rt, rb_, h, seg), m);
const ball = (r, m, seg = 14) => new THREE.Mesh(new THREE.SphereGeometry(r, Math.max(seg, 24), 18), m);

