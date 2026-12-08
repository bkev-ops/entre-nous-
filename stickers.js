// Autocollants : dessinés par l'application (aucune image à télécharger), envoyés comme un petit texte « [[s:code]] ».
// Les autocollants « Mes photos » sont de petites images créées à partir d'une photo du téléphone.
(function () {
  const PACKS = [
    { id: "amour", icone: "💕", nom: "Amour", items: [
      ["jtm", "😍", "Je t'aime", "#ff7aa8", "#d6336c"], ["bisou", "😘", "Bisou", "#ff8fab", "#c9184a"], ["calin", "🤗", "Gros câlin", "#ffb36b", "#e8590c"],
      ["coeur", "❤️", "Mon cœur", "#ff6b81", "#c92a2a"], ["manques", "🥺", "Tu me manques", "#b197fc", "#7048e8"], ["bebe", "🥰", "Bébé", "#ffa8c5", "#d6336c"],
      ["monamour", "💞", "Mon amour", "#f783ac", "#a61e4d"], ["love", "💌", "Pour toi", "#fcc2d7", "#e64980"], ["foudre", "💘", "Coup de foudre", "#ff6b9d", "#9c1d4d"],
      ["ensemble", "👫", "Ensemble", "#74c0fc", "#1c7ed6"], ["fleur", "🌹", "Une rose", "#ff8787", "#c92a2a"], ["etoile", "🌟", "Mon étoile", "#ffe066", "#f59f00"]] },
    { id: "humeur", icone: "😄", nom: "Humeur", items: [
      ["mdr", "😂", "Mdr", "#ffe066", "#f08c00"], ["content", "😊", "Content(e)", "#ffd43b", "#f76707"], ["triste", "😢", "Triste", "#74c0fc", "#1864ab"],
      ["fache", "😠", "Fâché(e)", "#ff8787", "#c92a2a"], ["fatigue", "😴", "Fatigué(e)", "#b197fc", "#5f3dc4"], ["gene", "😳", "Gêné(e)", "#ffa8a8", "#e03131"],
      ["surpris", "😲", "Waouh", "#ffd8a8", "#e8590c"], ["ok", "👌", "D'accord", "#8ce99a", "#2b8a3e"], ["bravo", "👏", "Bravo", "#ffe066", "#e67700"],
      ["oups", "🙈", "Oups", "#ffc9c9", "#e03131"], ["boude", "😒", "Je boude", "#ced4da", "#495057"], ["pleure", "😭", "Je pleure", "#a5d8ff", "#1971c2"]] },
    { id: "jour", icone: "☀️", nom: "Quotidien", items: [
      ["bonjour", "☀️", "Bonjour", "#ffe066", "#f08c00"], ["nuit", "🌙", "Bonne nuit", "#748ffc", "#364fc7"], ["appetit", "🍽️", "Bon appétit", "#ffc078", "#d9480f"],
      ["dodo", "🛌", "Je dors", "#9775fa", "#5f3dc4"], ["boulot", "💼", "Au travail", "#a5d8ff", "#1c7ed6"], ["appelle", "📞", "Je t'appelle", "#69db7c", "#2b8a3e"],
      ["arrive", "🏃", "J'arrive", "#ffa94d", "#e8590c"], ["pluie", "🌧️", "Il pleut", "#91a7ff", "#3b5bdb"], ["table", "🍲", "À table", "#ffc078", "#e8590c"],
      ["cafe", "☕", "Un café ?", "#d0a97a", "#6f4e37"], ["present", "📍", "Je suis là", "#ff8787", "#e03131"], ["journee", "🌈", "Bonne journée", "#63e6be", "#0ca678"]] },
    { id: "fete", icone: "🎉", nom: "Fête", items: [
      ["anniv", "🎂", "Joyeux anniversaire", "#ff8fab", "#c2255c"], ["felicit", "🎉", "Félicitations", "#ffd43b", "#f08c00"], ["champagne", "🥂", "Santé !", "#ffe066", "#e67700"],
      ["cadeau", "🎁", "Un cadeau", "#ff6b6b", "#c92a2a"], ["fete", "🥳", "On fait la fête", "#da77f2", "#9c36b5"], ["courage", "💪", "Courage", "#ffa94d", "#d9480f"],
      ["chance", "🍀", "Bonne chance", "#69db7c", "#2b8a3e"], ["merci", "🙏", "Merci", "#74c0fc", "#1971c2"], ["gateau", "🍰", "Un gâteau", "#fcc2d7", "#d6336c"],
      ["trophee", "🏆", "Champion(ne)", "#ffe066", "#e67700"], ["feu", "🔥", "En feu", "#ff922b", "#c92a2a"], ["voyage", "✈️", "On voyage ?", "#66d9e8", "#0c8599"]] },
    { id: "chaud", icone: "😏", nom: "Complices", items: [
      ["clin", "😉", "Clin d'œil", "#ffd43b", "#e67700"], ["hmm", "😏", "Hmm...", "#ffa94d", "#d9480f"], ["rdv", "🌙", "Rendez-vous ce soir ?", "#845ef7", "#5f3dc4"],
      ["calinsoir", "🫂", "Câlin ce soir", "#f783ac", "#a61e4d"], ["massage", "💆", "Un massage ?", "#63e6be", "#087f5b"], ["manque2", "🔥", "Tu me rends fou/folle", "#ff6b6b", "#a61e4d"],
      ["bisous", "💋", "Bisous partout", "#ff6b81", "#c2255c"], ["lit", "🛏️", "Viens près de moi", "#b197fc", "#5f3dc4"], ["diable", "😈", "Petit(e) coquin(e)", "#cc5de8", "#862e9c"]] }
  ];
  // Packs d'images : un petit fichier st-XX.js par pack, chargé seulement quand on l'ouvre
  const MINIS = {"lo": "data:image/webp;base64,UklGRhYDAABXRUJQVlA4WAoAAAAQAAAAKwAAKwAAQUxQSD0BAAABkENbt2lnO7adyk5Kq0pn2yht252tUpWN37ZtuzJ2ccfd7+6wjYgJgD2vmTzRXeirsDvcriAi/j1VrbYLrO+i6Jo93wwSz2txJf2kYCNXDpJvaTF1096Z8eg+or0257H+Rvtqx2Mrw5o8T+B/Wi/wZiM9l6lShmSmVtp3N6Y5WhcwL5Mem3HNkkKAV1Eh6j9hVlEiVyV5eYGSkslHsdMqILEx6FhZgTDvh9iHBjWJDIzA3VkQ/RepxRKlTRqd9QcwjH+G5Nua0iTOyKdmB048Q1l3vCXQslN3Cut8jlL+XAlVlEXXP37jN0p+MluLpjaJvNczlQhKA8i+aSEW9p8Pr1qITOFuXFcXGAV82hXYLlAqxd35PxkAjG7sEryqApCGu/W3P8DqrsERKPm2e97Z3sBdXHl6N937tZuOuABWUDggsgEAAFAJAJ0BKiwALAA+qUqdTCYkIqInKkjAFQljAAUQIZx47tQbozehKvJbwkv5mBDKkErgm0NPH0tyKdjhrg91yBG7LMhF8bI0lNKG+Bh+PZX8qnUAAP78XjaYogNEz7YcRLmH/+GXiGL44wzRQgnO/xT8UH/a+F8d/vUVWSjaA1uHdX+CXNQxLalj3io1plAcD3PKSbeFfsgwbeJu0ZixOktXRbaaVJsBJb5ndbQjO0DwirXsm9Lw0ql7TPAYLzP/PG2f/2BwOlVAgo8bBvhwZtt4hokcCMxBfa4GtoJOTn/SXMGNwiDXec83bkRoH+PTeY0zkck7DNC0i+eydlKxRsIFt5qSdLlpCjf3d6VEb0mp4Hm2PqjPA7cCs9LRnAbZOLC8vWAAqlSSTn+9dV5ymwXbkwPuVZLI+0mPsg56fyyxXtmKsPbBoy8hHk9vYPP8xv93GtS0ee9iEcoKi0W8yd/lmBDX5jg5j+xJSiQVMWmwh9yG8xs/5z92JRHyTtjR8Vp9fNU/68yPiTgyYUASfhcIk0zY7/LJBddfXqyQAUDnz+Z4slWiySE2u0KS6dM7gAAA", "vv": "data:image/webp;base64,UklGRuACAABXRUJQVlA4INQCAABQDACdASosACwAPqlInUqmJCKhpyyQwBUJagCdM5y79/GrWt1/NeG3zHZUzzEoHKwZ8HqotMr8rPLpRW7Oc65rPIOGnplvhYQzHXohs+307JBrAcRH9BPxwICxzqOJsutURTYrmuM6N2VgAAD++7fffKGmv7yRX0ppG5DbodjCN3q1G+N/GphwDYsmqMnhKT56LVwf9Eg3XdSVwI4wQeogE6I4FVQbaXZCps4mcYBt3izAV/yx/EzQ4ewkhlHH6goLI3aM0fFczOKU8XFGfdB3wi3NAXodzTTsACukLK3RxWmoT0rNidBdef9W9fvrVYuwUpEKQrQ6LfgmWm7g1v4ostd0IqOWtR/nkGPcoSfn/LdFQ7Cz5lNxCIT1NufjWo55fzW77kym6+ftundYJdNmTYSrrtgO9MRTHWLe+ICJytL1Rk3M8FPcmrcQ8//KBVEgaGg6s7RqD0RX/B6Id5BJ/JHvKsVMxjfDyRDFNf72C4CibB18tX+eWg5y7qHDwv8FZzWp1KJKTHG/0WfNFUcvsNG5syqhhlvw+1kXHRimiu+DrKDNig+RVp3KTCIX4dST8BwfBgEESBkTrbTtELxfidx1z0uUs8TmAt2fDoW+OHs/HAqX3EZe/oMcXf3w+yPsuF0/x13D/I6BsL0mnM2UyK0YOz/UO1d8aVnTLlaXOXwd07QywU5a/LVAiKgrqW5hR+OKamZIrlbymQTWvynxD5BaqbXuqqdamy60z+6eW58Y5dCzcCYRn9F+XSp3/My1vN3DQUVyUIqq2uVCfRXeMAgBRYXN9tr7nyRipjggK0lrCe24DMnEDwyPExVKR2cPcjcUXHnUFBCP7zlrwatNUd+UUd3GWhJWhc0wxaDGVxmVWiYar5kibNGx2x5EnZYO8hkc2Ys/NPtck8/MVL/uH7hOwnO0JPz/5WYuF/ALPTywYJu1D4lKh60eKjDVmEGagAAA", "mo": "data:image/webp;base64,UklGRioCAABXRUJQVlA4IB4CAADQCgCdASosACwAPqlInEqmJCKhqrVdUMAVCWQAwf/PvthSxd30mrF/BSWNi+Wvjx5YhhbWXp3qiwpZ+JbZyD75aaL2xbsi/u8Uq+NMCNw+ODseeJeo5AwOOUOOM8E/QAD+/SrfW4C96p6cNtIK/pNe0F8fuZsgH1+vFh5m2waElE0u3w5VdyqwZURLvkEv8o6A2sEBToojZ8eELRzCp6IQ5Jwy68OdVj55GUC99n88aaC6XmNTrzRpF09Ox53HJ1b9/TDZ5fbv+mfzk2SxICPRtrU71QBmoYQkZrDUXfyPGE/2QMYSpYwza1UMXNcL0wcPBUWrBjFzxKT+HWhFXU+mZIVw8cBJGlqM7B6OfpOcV7Ix2aSHr5w10R9NWHSm8vkDCi2kLWEV3arcTwSB/22ChJpGkEMnHqkVA4LnZwrKup6VrAgH8+NsugVz6YLyt4j8l0HOi837MxU65HEWhQ/loHxNmQiYizahBvCkoCq2KbjaaOupWCWix2wTjH3S+ka49J1kM9FR/t+Z/Fe2eq9jYufmvJyZira8jDW+ZAiFMZJCBwyCQo9ineeFpQHQ4NKlK7DdSdgScKyOsfbvnLNF0COQSUJ7yaipq2uZ7021Qnajvt6zWcYvH/7/GN3kzi+GYHE2xVTbLTXZUFSc6D2f+gdJJYCiFByd5ofvDgH1f5WF1cddgJCcanfWyAr8eHa7R62tADjRINNRhNIAAA==", "gg": "data:image/webp;base64,UklGRpwDAABXRUJQVlA4WAoAAAAQAAAAKwAAKwAAQUxQSDYBAAABkHNtt2nXymecyrY627Zt220qo7WNKrVzbdvobNuYV3uOzBkREwBENaugkpaunp6ujrbWSl8jYNTJHD/5+CsSP985OJ7nYbAtBuWXcVu/3Vurd83zp6k03kLGL/i1iqLSh9xXtQlZyP7NW0l1Px/GKend4TtvqGT8iOtHrxkomz7hOgVU02dcSySz51y9JPMXXKUki5dcSSTLV1wRJKvXXMEkmzdMv4JItm8l2b+X5PiRK5Dk/JUrklSF3AMU1T1sF9QJru/ZfuQTupD/ga/STQH4MEXhjQT8PmIlCPHptAMAvBKCeC8c4IUYfOIET+Tgito9QV98LwrCjjlJRxJ+CrqrtizoCZiclvMWwOqomB0AEC7lgjkAhAp55w4AECbkqZGkZ6b/hAh5afKPXtfggMDBZnUAVlA4IEACAAAwCwCdASosACwAPqk+m0kmIyKhLjgOYMAVCWYArDBayONgMKqZrPa2MagaFYs0Xyb2hyeZNA2YUrE5brExN1vvVHK31T6e51r3MO935HhKYXiBm0juv/TzCvxZSQk3acz0AAD+/K39Avk8KtyuhrtOtgewtdgG/ZZz+xfabMkiXGCahADw8h6+8sEyJd82eVmCqMzg3c0v/jNTZMl1e/hUr0fpAuFnuohq6xG/wl4rXptn+Y08bwK7n/594sVNuwyD0sV6cAngS4u8+hy22eTYBO3uKcLOP/L6/ChWzQtL/+LaffsIa7O6ILw4o3Ps6kIEchD2pWBu5uJvJetnNWHKJ8oqcHQnLAes+S3SaxQDezFPNiOcZCOiWdfYRqUFhpKg28ouv/ElmLvPOwSitN1ULwfmPornej7oXBUYUpvUiSbIZC0RONAr6qUezxwYq9jdhJyUIsYeGDRd4cytsAImd8gN1LaWS2AnmTUmZpo90gP7F+fR6cIuUTl/6LTGCUw+FRnASjJ+cev2uNFxV3ObVZpF98fjWK9AMTUD7m59eYod5yim0sYGKo3QFihxhN4vwi/qz3fA7xorFGn1pKFT+S9PTeft4Kk7ba4b9PJqT5/59Xxxod0iHOYcEWk4Nxa+2m91exXym6DfozHwpsiwSDJo/kkht3lvYbyXT5eCXeMziAd6yocRx2/7153zKym5t/ZsE2zkQlSt1VXCaUvcLVXUpauI1jUBztZuzW9LN1g+2LqMQuUvpu10zBFnAAA=", "bv": "data:image/webp;base64,UklGRhIBAABXRUJQVlA4IAYBAACQBgCdASosACwAPqlKoEsmJCMhqrVaqMAVCWkABRAe3h5GtxO5n5aBMj6gh9ubkbmooIEtjun0pWnEOsnQAP781Dz3WBucvj0lEHwvvX60homXwihNL4UtRRPobnqkqafsg8koeeXpRN2OHn/o/hkfjWdZQ9QetP070F2Yf5v1wbhq5clE+di59ti51YH7riz1Mwj+EbdznUgdVqH4pN0yvI/Cs3VuadeYoaHp6HVJzGvQdyiakYhfmnnPS7MjNMoXnTYXaD/tYjqC/2v+Ad7wnvF/HorcwXKA/0l/QZQaZCmBbwUSKR48Yoy7/HP0reMv7uu1JEzcOByqQAV1TWC0YkogAAAA", "bk": "data:image/webp;base64,UklGRqwCAABXRUJQVlA4WAoAAAAQAAAAKwAAKwAAQUxQSE4AAAABcFtr29J8HVaxDR2TMIC7wwA+BRsxgSdZwj3vSZkiIibAPOxgD3lyBq5ipPK/WoHUSXHQQ6xpFMtEpEKMDD10IGbx17kQyxPliDAIRARWUDggOAIAANAKAJ0BKiwALAA+qUSdSSYjoqEquq1QwBUJYwC4Y38D49JxmynY5G19vN6p7S8E/aQVeRzk98JXC742GrSB9vAh9wZKe5UoiJI1sMQBxCdSxYrpb0TB8+28cd4tMXswAP77V1/QsUgWt2yp9Avitov5SvvYtYvZnr/wt8RE55zzD2E8xs1+vomwWqAEepfl47qHfMdafKw/4TRbqnKbs1a5VsXAXRl4oKD9/xAln8cgrYK8NrxKgz/QbxFD0P9PiXHRnsGvr0ombmsoB6m7C7Hh/G7pBR9zI8mX8eAebzqnOc27aCXEacSM/g7eFlouru5bsmdanCZ/lc3T4ibU519HjPVbp8JTKFUuRYTGL8eeonvhQsBRlWmn4IDCMiAh51ltvrWxmPXJyTqEt1wLpk/Kh7Ly8GjH2eg8hLIXfqpqw03GUiS08CCskhtdPk/mqE/nlqOlOTT5lpGdV0VjnJPY0Vy962Yt1Z7TLVj7Lo91xvFW+boHWfLrywJ+IGEofHdNGfs079eLhsYwqhtz/3h/JmxFtqs4UfFHXDb92pwS7Xf3fAv//tEu6v9u+0/Qp98h/OBhtIwLI/dHzBox962baqf+WqGV+657bsPS+hj8Lx+HNAr9+zsCLvQJ0PWdKXulU5g3Z66pXhtOsQMsbTG6uDe/p+8iv6gevZVgLcuANiLd8yMPGjpwFRClL2Q+0Mfu/1j2etwOXUJtwAixG+MvwMHd012qmzhHYdpEPLWMqJQrwAMAAAA="};
  [["lo", "LO", 124], ["vv", "VV", 170], ["mo", "Mo", 148], ["gg", "GG", 122], ["bv", "BV", 130], ["bk", "BK", 131]].forEach(([c, nom, n]) => {
    PACKS.push({ id: "img" + c, icone: nom, mini: MINIS[c], nom: "Pack " + nom, image: true, code: c, items: Array.from({ length: n }, (_, i) => [c + String(i + 1).padStart(3, "0")]) });
  });
  const index = {};
  PACKS.forEach((p) => p.items.forEach(([id, e, l, c1, c2]) => { index[id] = p.image ? { id, img: true, l: "Autocollant" } : { id, e, l, c1, c2 }; }));

  // Toucher un autocollant dans le chat l'affiche en grand
  document.addEventListener("click", (e) => {
    const cible = e.target.closest && e.target.closest(".autocollant");
    if (!cible || cible.closest("#plateauStickers")) return;
    const ima = cible.querySelector("img"), s = cible.querySelector(".sticker");
    const fond = document.createElement("div"); fond.className = "st-zoom"; fond.setAttribute("role", "dialog"); fond.setAttribute("aria-label", "Autocollant en grand");
    if (ima && ima.src) { const g = document.createElement("img"); g.src = ima.src; g.alt = ""; fond.append(g); }
    else if (s) { const g = s.cloneNode(true); g.style.transform = "scale(2)"; g.style.animation = "none"; fond.append(g); }
    else return;
    fond.onclick = () => fond.remove(); document.body.append(fond);
  });
  const css = document.createElement("style");
  css.textContent = `
  .st-zoom { position:fixed; inset:0; z-index:200; background:rgba(0,0,0,.82); display:flex; align-items:center; justify-content:center; cursor:zoom-out; }
  .st-zoom > img { width:min(88vw,380px); height:auto; max-height:80vh; object-fit:contain; border-radius:16px; image-rendering:auto; }
  #plateauStickers .st-mini { width:30px; height:30px; border-radius:8px; object-fit:cover; display:block; }
  #plateauStickers .st-item { position:relative; }
  #plateauStickers .st-item .st-x { position:absolute; top:2px; right:2px; width:24px; height:24px; border-radius:50%; background:#d6336c; color:#fff; font:700 13px/24px system-ui,sans-serif; text-align:center; }
  .sticker.st-img { width:128px; padding:0; background:none; box-shadow:none; border-radius:0; }
  .sticker.st-img img { width:100%; height:auto; display:block; }
  .sticker { width:132px; padding:12px 8px 10px; border-radius:26px; background:linear-gradient(145deg,var(--c1),var(--c2)); color:#fff; text-align:center; box-shadow:0 8px 18px -10px #0008; transform:rotate(var(--r,0deg)); animation:autocollant .45s cubic-bezier(.3,1.6,.5,1) both; }
  .sticker .st-e { display:block; font-size:54px; line-height:1.1; filter:drop-shadow(0 3px 2px #0003); }
  .sticker .st-l { display:block; margin-top:4px; font:800 14px/1.15 system-ui,sans-serif; text-shadow:0 1px 2px #0006; }
  @keyframes autocollant { from { transform:scale(.3) rotate(-14deg); opacity:0; } to { transform:rotate(var(--r,0deg)); opacity:1; } }
  .bulle.autocollant, #messages .bulle.autocollant { background:none !important; box-shadow:none !important; padding:2px 0 0 !important; }
  .bulle.autocollant { color:#6b4a5a !important; }
  .bulle.autocollant .meta, .bulle.autocollant small { opacity:.8; }
  .bulle.autocollant img.moi { width:140px; max-width:100%; height:auto; border-radius:22px; display:block; }
  #plateauStickers { background:#fff; border-radius:20px 20px 0 0; box-shadow:0 -8px 24px -14px #0006; padding:8px 8px 6px; margin:0 -2px; }
  [data-theme=sombre] #plateauStickers { background:#251a21; }
  #plateauStickers .st-onglets { display:flex; gap:4px; overflow-x:auto; padding-bottom:6px; }
  #plateauStickers .st-onglets button { min-height:38px; min-width:44px; padding:0 10px; border-radius:14px; font-size:20px; background:none; border:0; cursor:pointer; flex:none; }
  #plateauStickers .st-onglets button.actif { background:#00000014; }
  #plateauStickers .st-grille { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; max-height:34vh; overflow-y:auto; padding:2px; }
  #plateauStickers .st-grille button.st-item { background:none; border:0; padding:0; cursor:pointer; min-height:0; border-radius:20px; }
  #plateauStickers .sticker { width:100%; padding:8px 4px 6px; animation:none; --r:0deg; }
  #plateauStickers .sticker .st-e { font-size:36px; } #plateauStickers .sticker .st-l { font-size:11px; }
  #plateauStickers .st-vide { grid-column:1/-1; text-align:center; opacity:.65; padding:16px 8px; font-size:14px; }
  #plateauStickers .st-mien { position:relative; } #plateauStickers .st-mien img { width:100%; border-radius:18px; display:block; }
  #plateauStickers .st-mien .st-x { position:absolute; top:-4px; right:-4px; width:24px; min-height:24px; height:24px; padding:0; border-radius:50%; background:#c92a2a; color:#fff; font-size:12px; }
  #plateauStickers .st-creer { grid-column:1/-1; min-height:44px; border-radius:16px; background:var(--a,#b4235a); color:#fff; border:0; font:600 14px system-ui,sans-serif; cursor:pointer; }
  `;
  document.head.append(css);

  const lire = (cle, defaut) => { try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch { return defaut; } };
  const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); return true; } catch { return false; } };
  const turn = (id) => { let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 7; return (h - 3) * 1.6 + "deg"; };

  // Les images d'un pack sont dans un seul petit fichier st-XX.js, chargé seulement quand on en a besoin
  const charges = {};
  function donnees(id, fin) {
    if (window.STICKERS_DATA && window.STICKERS_DATA[id]) return fin();
    const c = id.slice(0, 2);
    if (!charges[c]) { charges[c] = []; const sc = document.createElement("script"); sc.src = "st-" + c + ".js"; sc.onload = () => { charges[c].splice(0).forEach((f) => f()); }; sc.onerror = () => { delete charges[c]; }; document.head.append(sc); }
    charges[c].push(fin);
  }
  function rendre(id) {
    const s = index[id]; if (!s) return null;
    const d = document.createElement("div"); d.className = "sticker"; d.setAttribute("role", "img"); d.setAttribute("aria-label", "Autocollant : " + s.l);
    if (s.img) { d.classList.add("st-img"); const im = document.createElement("img"); im.alt = ""; im.decoding = "async"; donnees(id, () => { im.src = window.STICKERS_DATA[id]; }); d.append(im); return d; }
    d.style.setProperty("--c1", s.c1); d.style.setProperty("--c2", s.c2); d.style.setProperty("--r", turn(id));
    const e = document.createElement("span"); e.className = "st-e"; e.textContent = s.e;
    const l = document.createElement("span"); l.className = "st-l"; l.textContent = s.l;
    d.append(e, l); return d;
  }
  const code = (texte) => { const m = /^\[\[s:([a-z0-9]{2,12})\]\]$/.exec(texte || ""); return m && index[m[1]] ? m[1] : null; };
  const estMien = (m) => m && m.genre === "image" && m.texte === "[[mine]]";

  // Petite image carrée aux coins arrondis, faite à partir d'une photo du téléphone
  function creerDepuisPhoto(fichier) {
    return new Promise((ok, ko) => {
      const url = URL.createObjectURL(fichier), img = new Image();
      img.onload = () => {
        const t = 168, c = document.createElement("canvas"); c.width = c.height = t; const g = c.getContext("2d");
        const cote = Math.min(img.width, img.height);
        g.beginPath(); g.roundRect ? g.roundRect(0, 0, t, t, 34) : g.rect(0, 0, t, t); g.clip();
        g.drawImage(img, (img.width - cote) / 2, (img.height - cote) / 2, cote, cote, 0, 0, t, t);
        URL.revokeObjectURL(url);
        let sortie = c.toDataURL("image/webp", 0.8); if (!sortie.startsWith("data:image/webp")) sortie = c.toDataURL("image/jpeg", 0.8);
        ok(sortie);
      };
      img.onerror = () => { URL.revokeObjectURL(url); ko(new Error("image")); };
      img.src = url;
    });
  }

  // Plateau d'autocollants : opts.envoyerCode(code), opts.envoyerPhoto(dataUrl)
  function plateau(opts) {
    const zone = document.createElement("div"); zone.id = "plateauStickers"; zone.hidden = true;
    const onglets = document.createElement("div"); onglets.className = "st-onglets"; onglets.setAttribute("role", "tablist");
    const grille = document.createElement("div"); grille.className = "st-grille";
    let courant = lire("stickersRecents", []).length ? "recents" : "amour", gerer = false;
    const caches = () => lire("stickersCaches", []);
    const noter = (id) => ecrire("stickersRecents", [id, ...lire("stickersRecents", []).filter((x) => x !== id)].slice(0, 12));
    const peindre = () => {
      onglets.replaceChildren(); grille.replaceChildren();
      const liste = [["recents", "🕘", "Récents"], ...PACKS.map((p) => [p.id, p.icone, p.nom, p.mini]), ["mes", "🖼️", "Mes photos"]];
      liste.forEach(([id, icone, nom, mini]) => {
        const b = document.createElement("button"); b.type = "button";
        if (mini) { const im = document.createElement("img"); im.src = mini; im.alt = nom; im.className = "st-mini"; b.append(im); } else b.textContent = icone; b.setAttribute("aria-label", nom); b.title = nom;
        if (id === courant) b.className = "actif"; b.onclick = () => { courant = id; peindre(); }; onglets.append(b);
      });
      const gerant = document.createElement("button"); gerant.type = "button"; gerant.textContent = gerer ? "✔️" : "🗑️"; gerant.title = gerant.ariaLabel = gerer ? "Terminer" : "Supprimer des autocollants"; gerant.className = gerer ? "actif" : "";
      gerant.onclick = () => { gerer = !gerer; peindre(); }; onglets.append(gerant);
      const pastille = (id) => {
        const b = document.createElement("button"); b.type = "button"; b.className = "st-item"; b.append(rendre(id));
        if (gerer) { const x = document.createElement("span"); x.className = "st-x"; x.textContent = "✕"; b.append(x); b.onclick = () => { ecrire("stickersCaches", [...caches(), id]); peindre(); }; }
        else b.onclick = () => { noter(id); opts.envoyerCode(id); zone.hidden = true; };
        return b;
      };
      if (gerer && caches().length) { const r = document.createElement("button"); r.type = "button"; r.className = "st-creer"; r.textContent = "↩️ Remettre les " + caches().length + " supprimés"; r.onclick = () => { ecrire("stickersCaches", []); peindre(); }; grille.append(r); }
      if (courant === "recents") {
        const r = lire("stickersRecents", []).filter((id) => index[id] && !caches().includes(id));
        if (!r.length) { const p = document.createElement("p"); p.className = "st-vide"; p.textContent = "Tes autocollants récents apparaîtront ici."; grille.append(p); }
        r.forEach((id) => grille.append(pastille(id)));
      } else if (courant === "mes") {
        const mes = lire("mesStickers", []);
        const nouveau = document.createElement("button"); nouveau.type = "button"; nouveau.className = "st-creer"; nouveau.textContent = "➕ Créer avec une photo";
        const fichier = document.createElement("input"); fichier.type = "file"; fichier.accept = "image/*"; fichier.hidden = true;
        nouveau.onclick = () => fichier.click();
        fichier.onchange = async () => {
          const f = fichier.files[0]; fichier.value = ""; if (!f) return;
          try { const url = await creerDepuisPhoto(f); if (mes.length >= 20) mes.pop(); mes.unshift(url); if (!ecrire("mesStickers", mes)) { mes.shift(); alert("Plus de place sur le téléphone."); } peindre(); } catch { alert("Cette image ne peut pas être utilisée."); }
        };
        grille.append(nouveau, fichier);
        if (!mes.length) { const p = document.createElement("p"); p.className = "st-vide"; p.textContent = "Choisis une photo de toi, de lui/elle, d'un souvenir : elle devient un autocollant."; grille.append(p); }
        mes.forEach((url, i) => {
          const b = document.createElement("button"); b.type = "button"; b.className = "st-item st-mien";
          const im = document.createElement("img"); im.src = url; im.alt = "Mon autocollant"; b.append(im);
          const x = document.createElement("button"); x.type = "button"; x.className = "st-x"; x.textContent = "✕"; x.setAttribute("aria-label", "Supprimer cet autocollant");
          x.onclick = (e) => { e.stopPropagation(); mes.splice(i, 1); ecrire("mesStickers", mes); peindre(); };
          b.append(x); b.onclick = () => { opts.envoyerPhoto(url); zone.hidden = true; }; grille.append(b);
        });
      } else {
        PACKS.find((p) => p.id === courant).items.filter(([id]) => !caches().includes(id)).forEach(([id]) => grille.append(pastille(id)));
      }
    };
    zone.append(onglets, grille); peindre();
    zone.rafraichir = peindre;
    return zone;
  }

  window.Stickers = { PACKS, rendre, code, estMien, plateau };
})();
