// ------------------------------------------------------------ sets
function ground(g, w, d, color, y = 0, rough = 0.95, kind = null, rx = 1, ry = 1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), kind ? surf(kind, rx, ry, { color, rough }) : mat(color, { roughness: rough })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; g.add(m); return m; }

