// ---- item builder: turns an ITEMS entry into a THREE.Group; materials by kind
function itemMat(col, kind) {
  if (kind === 'glow') return new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(1.5), toneMapped: false });
  if (kind === 'glass') return new THREE.MeshStandardMaterial({ color: col, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.55, emissive: col, emissiveIntensity: 0.12 });
  const o = kind === 'metal' ? { metalness: 0.6, roughness: 0.38 } : kind === 'gloss' ? { roughness: 0.2, metalness: 0.05 } : kind === 'matte' ? { roughness: 0.95 } : kind === 'food' ? { roughness: 0.55, emissive: col, emissiveIntensity: 0.06 } : { roughness: 0.62 };
  return mat(col, o);
}
function buildItem(name) {
  const def = ITEMS[name]; if (!def) return null; const g = new THREE.Group();
  for (const [sh, col, dm, pos, op = {}] of def.parts) {
    const m = itemMat(col, op.m); let mesh;
    if (sh === 'b') mesh = rb(dm[0], dm[1], dm[2], Math.min(dm[0], dm[1], dm[2]) * 0.28, m);
    else if (sh === 'c') mesh = cyl(dm[0], dm[1], dm[2], 18, m);
    else if (sh === 'o') mesh = new THREE.Mesh(new THREE.SphereGeometry(dm[0], 20, 14), m);
    else if (sh === 't') mesh = new THREE.Mesh(new THREE.TorusGeometry(dm[0], dm[1], 8, 24), m);
    else if (sh === 'k') mesh = new THREE.Mesh(new THREE.ConeGeometry(dm[0], dm[1], 18), m);
    else if (sh === 'e') { mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), m); mesh.scale.set(dm[0], dm[1], dm[2]); }
    else mesh = new THREE.Mesh(new THREE.PlaneGeometry(dm[0], dm[1]), m);
    mesh.position.set(pos[0], pos[1], pos[2]); if (op.r) mesh.rotation.set(op.r[0], op.r[1], op.r[2]);
    if (op.s !== undefined && sh !== 'e') { if (typeof op.s === 'number') mesh.scale.setScalar(op.s); else mesh.scale.set(op.s[0], op.s[1], op.s[2]); }
    if (op.m !== 'glow') { mesh.castShadow = true; mesh.receiveShadow = true; } else mesh.userData.noAO = true;
    g.add(mesh);
  }
  return g;
}
const itemScaleFor = (name) => (ITEMS[name] && ITEMS[name].hold && ITEMS[name].hold.s) || 1;
