// 🧱 Entre Nous Life · vrais modèles 3D (.glb) chargés à la demande. Si un modèle manque ou en mode léger : on garde la forme simple.
(function () {
  const cache = {}; let lib = null;
  const chargerLib = () => lib || (lib = new Promise((ok, ko) => {
    if (THREE.GLTFLoader) return ok();
    const urls = ["https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js", "https://unpkg.com/three@0.128.0/examples/js/loaders/GLTFLoader.js"];
    const essayer = (i) => { if (i >= urls.length) return ko(new Error("loader")); const s = document.createElement("script"); s.src = urls[i]; s.onload = ok; s.onerror = () => { s.remove(); essayer(i + 1); }; document.head.append(s); };
    essayer(0);
  }));
  // charge un modèle et renvoie une copie, mise à l'échelle : taille = plus grande dimension au sol (en mètres du jeu), posée sur le sol, centrée
  function obtenir(fichier, taille) {
    if (!cache[fichier]) cache[fichier] = chargerLib().then(() => new Promise((ok, ko) => new THREE.GLTFLoader().load(fichier, (g) => ok(g.scene), undefined, ko)));
    return cache[fichier].then((src) => {
      const m = src.clone(true), b = new THREE.Box3().setFromObject(m), s = new THREE.Vector3(); b.getSize(s);
      const k = taille / Math.max(s.x, s.z, 0.001), c = new THREE.Vector3(); b.getCenter(c);
      const g = new THREE.Group(); m.position.set(-c.x, -b.min.y, -c.z); g.add(m); g.scale.setScalar(k);
      g.traverse((o) => { if (o.isMesh) { o.castShadow = true; if (o.material && o.material.isMeshStandardMaterial) { o.material.roughness = 0.9; o.material.metalness = 0; if (o.material.map) { o.material.map.encoding = THREE.LinearEncoding; o.material.map.needsUpdate = true; o.material.needsUpdate = true; } if (o.material.color) o.material.color.multiplyScalar(1.15); } } });
      return g;
    });
  }
  // remplace le contenu d'un groupe « forme simple » par le vrai modèle (s'il se charge)
  function remplacer(groupe, fichier, taille, rot) {
    if (window.LifeModeles.leger) return;
    obtenir(fichier, taille).then((m) => { if (rot) m.rotation.y = rot; const vieux = groupe.children.slice(); vieux.forEach((c) => groupe.remove(c)); groupe.add(m); }).catch(() => {});
  }
  window.LifeModeles = { obtenir, remplacer, leger: false };
})();
