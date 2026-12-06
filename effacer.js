// Supprime les données Cercle d'un compte (utilisé aussi à la suppression du compte)
export async function effacerCercle(F, db, moi) {
  await F.deleteDoc(F.doc(db, "presenceCercle", moi)).catch(() => {});
  const profil = await F.getDoc(F.doc(db, "profils", moi));
  const statuts = await F.getDocs(F.collection(db, "profils", moi, "statuts"));
  for (const s of statuts.docs) {
    const reponses = await F.getDocs(F.collection(db, "profils", moi, "statuts", s.id, "reponses"));
    for (const r of reponses.docs) await F.deleteDoc(F.doc(db, "profils", moi, "statuts", s.id, "reponses", r.id));
    const vues = await F.getDocs(F.collection(db, "profils", moi, "statuts", s.id, "vues"));
    for (const v of vues.docs) await F.deleteDoc(F.doc(db, "profils", moi, "statuts", s.id, "vues", v.id));
    await F.deleteDoc(F.doc(db, "profils", moi, "statuts", s.id));
  }
  const liens = await F.getDocs(F.query(F.collection(db, "relations"), F.where("membres", "array-contains", moi)));
  const mesMessages = async (...chemin) => {
    const r = await F.getDocs(F.query(F.collection(db, ...chemin), F.where("uid", "==", moi)));
    for (const d of r.docs) await F.deleteDoc(F.doc(db, ...chemin, d.id));
  };
  for (const l of liens.docs) await mesMessages("discussions", l.id, "messages");
  const groupes = await F.getDocs(F.query(F.collection(db, "groupes"), F.where("membres", "array-contains", moi)));
  for (const g of groupes.docs) {
    if (g.data().createur === moi) {
      const tous = await F.getDocs(F.collection(db, "groupes", g.id, "messages"));
      for (const d of tous.docs) await F.deleteDoc(F.doc(db, "groupes", g.id, "messages", d.id));
      await F.deleteDoc(F.doc(db, "groupes", g.id));
    } else {
      await mesMessages("groupes", g.id, "messages");
      await F.updateDoc(F.doc(db, "groupes", g.id), { membres: g.data().membres.filter((u) => u !== moi) });
    }
  }
  for (const l of liens.docs) await F.deleteDoc(F.doc(db, "relations", l.id));
  const blocs = await F.getDocs(F.collection(db, "blocs", moi, "liste"));
  for (const b of blocs.docs) await F.deleteDoc(F.doc(db, "blocs", moi, "liste", b.id));
  if (profil.exists()) {
    await F.deleteDoc(F.doc(db, "codes", profil.data().code));
    await F.deleteDoc(F.doc(db, "profils", moi));
  }
}
