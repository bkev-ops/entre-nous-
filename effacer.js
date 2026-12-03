// Supprime les données Cercle d'un compte (utilisé aussi à la suppression du compte)
export async function effacerCercle(F, db, moi) {
  const profil = await F.getDoc(F.doc(db, "profils", moi));
  const statuts = await F.getDocs(F.collection(db, "profils", moi, "statuts"));
  for (const s of statuts.docs) {
    const reponses = await F.getDocs(F.collection(db, "profils", moi, "statuts", s.id, "reponses"));
    for (const r of reponses.docs) await F.deleteDoc(F.doc(db, "profils", moi, "statuts", s.id, "reponses", r.id));
    await F.deleteDoc(F.doc(db, "profils", moi, "statuts", s.id));
  }
  const liens = await F.getDocs(F.query(F.collection(db, "relations"), F.where("membres", "array-contains", moi)));
  for (const l of liens.docs) await F.deleteDoc(F.doc(db, "relations", l.id));
  const blocs = await F.getDocs(F.collection(db, "blocs", moi, "liste"));
  for (const b of blocs.docs) await F.deleteDoc(F.doc(db, "blocs", moi, "liste", b.id));
  if (profil.exists()) {
    await F.deleteDoc(F.doc(db, "codes", profil.data().code));
    await F.deleteDoc(F.doc(db, "profils", moi));
  }
}
