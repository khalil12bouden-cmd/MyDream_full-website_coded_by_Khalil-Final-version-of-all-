// My Dream : panier et connexion, partagé par toutes les pages
(() => {
  const KEY = "myDreamCart";
  const money = n => n.toFixed(3) + " DT";

  const load = () => {
    try {
      return (JSON.parse(localStorage.getItem(KEY)) || []).map(item => {
        const product = PRODUCTS.find(p => p.image === item.image);
        return product ? { ...item, price: parseFloat(product.price) } : item;
      });
    }
    catch { return []; }
  };
  const save = cart => {
    localStorage.setItem(KEY, JSON.stringify(cart));
    updateBadge(cart);
  };
  const updateBadge = (cart = load()) => {
    const total = cart.reduce((s, i) => s + i.qty, 0);
    document.querySelectorAll(".cart-badge").forEach(b => b.textContent = total);
  };

  function toast(message) {
    const box = document.createElement("div");
    box.setAttribute("role", "status");
    box.textContent = message;
    box.style.cssText = "position:fixed;top:24px;left:50%;transform:translateX(-50%);z-index:100;" +
      "padding:14px 24px;border-radius:12px;background:#6d28f0;color:#fff;font:600 14px Poppins,sans-serif;" +
      "box-shadow:0 0 24px rgba(139,92,246,.8);max-width:90vw;text-align:center";
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 2500);
  }

  // Boutons "Ajouter" des pages produits
  function initProducts() {
    document.querySelectorAll(".add-btn").forEach(button => {
      const label = button.innerHTML;
      button.addEventListener("click", () => {
        const card = button.closest(".product");
        const image = card.querySelector("img").getAttribute("src");
        const cart = load();
        const item = cart.find(i => i.image === image);
        if (item) item.qty = Math.min(item.qty + 1, 10);
        else cart.push({
          image,
          name: card.querySelector(".product-title").textContent.trim(),
          brand: card.querySelector(".badge").textContent.trim(),
          price: parseFloat(card.querySelector(".price-tag").textContent),
          qty: 1
        });
        save(cart);
        button.textContent = "Ajouté ✓";
        flyToCart(card.querySelector("img"));
        setTimeout(() => button.innerHTML = label, 1000);
      });
    });
  }

  const PROMOS = {
    MYDREAM10: { rate: 0.10 },
    BIENVENUE5: { rate: 0.05 },
    DREAM100: { amount: 100, min: 1000 }
  };
  const subtotalOf = cart => cart.reduce((s, i) => s + i.qty * i.price, 0);
  const discountOf = (code, sum) => {
    const p = PROMOS[code];
    if (!p || sum < (p.min || 0)) return 0;
    return p.rate ? sum * p.rate : p.amount;
  };

  function initPromotions() {
    document.querySelectorAll(".copy-code").forEach(button => {
      button.addEventListener("click", () => {
        const code = button.dataset.code;
        const failed = () => toast("Copiez ce code : " + code);
        if (!navigator.clipboard) return failed();
        navigator.clipboard.writeText(code).then(() => toast("Code " + code + " copié !"), failed);
      });
    });
  }

  // Photo et nom de l'utilisateur à côté de « Mon compte »
  const USER = "myDreamUser";
  function showUser() {
    let user = null;
    try { user = JSON.parse(localStorage.getItem(USER)); } catch {}
    const link = document.querySelector('a.info-item[href="signin.html"]');
    if (!user || !link) return;
    const img = document.createElement("img");
    img.src = user.photo;
    img.alt = "";
    img.className = "avatar";
    link.querySelector("svg, .avatar").replaceWith(img);
    link.querySelector("strong").textContent = user.name;
    link.querySelector("small").textContent = "Mon compte";
  }

  // Animations
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  // l'icône de l'onglet clignote avec un symbole
  let iconTimer;
  function flashIcon(symbol) {
    const link = document.querySelector('link[rel="icon"]');
    if (!link || calm()) return;
    const svg = (color, size) => "data:image/svg+xml," + encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="' + color +
      '"/><text x="32" y="' + (32 + size / 3) + '" font-size="' + size + '" text-anchor="middle" fill="#fff">' + symbol + '</text></svg>');
    clearInterval(iconTimer);
    let step = 0;
    iconTimer = setInterval(() => {
      link.href = step % 2 ? svg("#d946ef", 44) : svg("#16a34a", 34);
      if (++step > 7) { clearInterval(iconTimer); link.href = "images/favicon.svg"; }
    }, 220);
  }

  // la photo du produit vole jusqu'au panier
  function flyToCart(source) {
    flashIcon("✓");
    const badge = document.querySelector(".cart-badge");
    if (!badge || calm()) return;
    const from = source.getBoundingClientRect();
    const to = badge.getBoundingClientRect();
    const ghost = source.cloneNode();
    ghost.style.cssText = "position:fixed;z-index:200;pointer-events:none;object-fit:contain;background:#f5f5f5;border-radius:16px;" +
      "left:" + from.left + "px;top:" + from.top + "px;width:" + from.width + "px;height:" + from.height + "px";
    document.body.append(ghost);
    const x = to.left - from.left - from.width / 2;
    const y = Math.max(to.top, 0) - from.top - from.height / 2;
    ghost.animate([
      { transform: "none", opacity: 1 },
      { transform: "translate(" + x + "px," + y + "px) scale(.1) rotate(360deg)", opacity: .4 }
    ], { duration: 800, easing: "cubic-bezier(.5,-0.2,.7,1)" }).onfinish = () => {
      ghost.remove();
      badge.animate([{ transform: "scale(1)" }, { transform: "scale(1.8)" }, { transform: "scale(1)" }], 400);
    };
  }

  // confettis à la création du compte
  function confetti() {
    flashIcon("★");
    if (calm()) return;
    for (let i = 0; i < 90; i++) {
      const bit = document.createElement("span");
      bit.className = "confetti";
      bit.style.cssText = "position:fixed;z-index:200;pointer-events:none;top:-14px;width:9px;height:14px;left:" +
        Math.random() * 100 + "vw;background:" + ["#f0abfc", "#8b5cf6", "#d946ef", "#4ade80", "#facc15"][i % 5];
      document.body.append(bit);
      bit.animate([
        { transform: "none" },
        { transform: "translate(" + (Math.random() * 160 - 80) + "px, 105vh) rotate(" + Math.random() * 900 + "deg)" }
      ], { duration: 1200 + Math.random() * 700, delay: Math.random() * 200, fill: "forwards" }).onfinish = () => bit.remove();
    }
  }

  // Page panier
  function initCart() {
    const list = document.querySelector(".cart-items");
    if (!list) return;

    const el = (tag, cls, text) => {
      const node = document.createElement(tag);
      if (cls) node.className = cls;
      if (text) node.textContent = text;
      return node;
    };

    function totals(cart) {
      const count = cart.reduce((s, i) => s + i.qty, 0);
      const raw = subtotalOf(cart);
      const sum = money(raw);
      const code = localStorage.getItem("myDreamPromo");
      const off = discountOf(code, raw);
      document.getElementById("discount-row").hidden = !off;
      document.getElementById("discount-label").textContent = "Remise (" + code + ")";
      document.getElementById("discount").textContent = "-" + money(off);
      const words = count + (count > 1 ? " articles" : " article");
      document.getElementById("cart-count").textContent = words;
      document.getElementById("sub-label").textContent = "Sous-total (" + words + ")";
      document.getElementById("subtotal").textContent = sum;
      document.getElementById("total").textContent = money(raw - off);
    }

    function render() {
      const cart = load();
      list.replaceChildren();
      if (!cart.length) list.append(el("p", "", "Votre panier est vide."));

      cart.forEach(item => {
        const row = el("article", "cart-item");
        const photo = el("div", "cart-photo");
        const img = el("img");
        img.src = item.image;
        img.alt = item.name;
        photo.append(img);

        const info = el("div", "cart-info");
        info.append(el("span", "cart-tag", item.brand), el("span", "cart-name", item.name),
                    el("span", "cart-unit", "Prix unitaire : " + money(item.price)));

        const qtyLabel = el("label", "qty", "Quantité");
        const qty = el("input");
        Object.assign(qty, { type: "number", min: 1, max: 10, value: item.qty });
        qtyLabel.append(qty);

        const end = el("div", "cart-end");
        const line = el("span", "cart-line", money(item.price * item.qty));
        const remove = el("button", "remove", "🗑 Supprimer");
        remove.type = "button";
        end.append(line, remove);

        qty.addEventListener("change", () => {
          item.qty = Math.max(1, Math.min(10, parseInt(qty.value, 10) || 1));
          qty.value = item.qty;
          line.textContent = money(item.price * item.qty);
          save(cart);
          totals(cart);
        });
        remove.addEventListener("click", () => {
          save(load().filter(i => i.image !== item.image));
          render();
        });

        row.append(photo, info, qtyLabel, end);
        list.append(row);
      });
      totals(cart);
    }

    document.querySelector(".cart-layout").addEventListener("submit", event => {
      event.preventDefault();
      if (event.submitter && event.submitter.name === "apply") {
        const code = event.target.elements.promo.value.trim().toUpperCase();
        const sum = subtotalOf(load());
        if (!PROMOS[code]) toast("Code promo non valide.");
        else if (!discountOf(code, sum)) toast(sum ? "Ce code demande 1000 DT d'achat." : "Votre panier est vide.");
        else {
          localStorage.setItem("myDreamPromo", code);
          totals(load());
          toast("Code " + code + " appliqué.");
        }
      }
      else if (!load().length) toast("Votre panier est vide.");
      else toast("La commande en ligne n'est pas encore disponible.");
    });

    window.addEventListener("pageshow", render);
    render();
  }

  // Page connexion
  function initSignin() {
    const form = document.querySelector(".auth-form");
    if (!form) return;
    const username = form.querySelector("#username");
    username.addEventListener("input", () => username.setCustomValidity(""));
    form.querySelector(".submit").addEventListener("click", () => {
      username.setCustomValidity(username.value.trim().length < 3 ? "Au moins 3 caractères." : "");
    });
    const file = form.querySelector("#photo");
    const preview = form.querySelector(".photo-preview");
    let photo = "";
    file.addEventListener("change", () => {
      photo = "";
      preview.hidden = true;
      file.setCustomValidity("");
      if (!file.files[0]) return;
      const url = URL.createObjectURL(file.files[0]);
      const image = new Image();
      image.onload = () => {
        // réduit la photo pour qu'elle tienne dans le navigateur
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 96;
        const side = Math.min(image.width, image.height);
        canvas.getContext("2d").drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, 96, 96);
        photo = canvas.toDataURL("image/jpeg", 0.85);
        preview.src = photo;
        preview.hidden = false;
        URL.revokeObjectURL(url);
      };
      image.onerror = () => {
        file.setCustomValidity("Cette image ne peut pas être lue.");
        file.reportValidity();
        URL.revokeObjectURL(url);
      };
      image.src = url;
    });
    const account = document.querySelector(".account");
    let user = null;
    try { user = JSON.parse(localStorage.getItem(USER)); } catch {}
    // connecté : on montre les détails du compte à la place du formulaire
    if (user) {
      form.hidden = true;
      account.hidden = false;
      account.querySelector(".account-photo").src = user.photo;
      account.querySelector(".account-name").textContent = user.name;
      account.querySelector(".account-email").textContent = user.email || "Non renseignée";
      account.querySelector(".account-date").textContent = user.created || "Non renseignée";
    }
    account.querySelector(".logout").addEventListener("click", () => {
      localStorage.removeItem(USER);
      form.reset();
      location.reload();
    });
    form.addEventListener("reset", () => {
      photo = "";
      preview.hidden = true;
      username.setCustomValidity("");
      file.setCustomValidity("");
    });

    // "submit" ne se déclenche que si tous les champs sont valides
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!photo) return toast("Photo en cours de chargement, réessayez.");
      // le mot de passe n'est jamais enregistré
      localStorage.setItem(USER, JSON.stringify({
        name: username.value.trim(),
        email: form.querySelector("#email").value,
        photo,
        created: new Date().toLocaleDateString("fr-FR")
      }));
      showUser();
      confetti();
      form.querySelector(".submit").disabled = true;
      toast("✓ Compte créé. Bienvenue " + username.value.trim() + " !");
      setTimeout(() => location.href = "index.html", 2000);
    });
  }

  // Barre de recherche : liste de résultats
  // Liste des produits : à mettre à jour quand un produit change dans une page
  const PRODUCTS = [{"name": "PC Portable Gamer HP Victus 15-fa1006nk i5 13è Gén 8Go RTX 2050", "brand": "HP", "price": "2259.000 DT", "image": "images/laptop-1.png", "page": "laptops.html", "cat": "Ordinateurs portables"}, {"name": "PC Portable Gamer HP Victus 15-fa1006nk i5 13è Gén 8Go RTX 2050", "brand": "LENOVO", "price": "2399.000 DT", "image": "images/laptop-2.png", "page": "laptops.html", "cat": "Ordinateurs portables"}, {"name": "PC Portable Gamer HP Victus 15-fa1006nk i5 13è Gén 8Go RTX 2050", "brand": "ASUS", "price": "1999.000 DT", "image": "images/laptop-3.png", "page": "laptops.html", "cat": "Ordinateurs portables"}, {"name": "PC de Bureau Gamer My Dream – Boîtier RGB noir", "brand": "MY DREAM", "price": "2890.000 DT", "image": "images/desktop-1.png", "page": "desktop.html", "cat": "Ordinateurs de bureau"}, {"name": "PC de Bureau Gamer MSI – Boîtier blanc ventilateurs ARGB", "brand": "MSI", "price": "3450.000 DT", "image": "images/desktop-2.png", "page": "desktop.html", "cat": "Ordinateurs de bureau"}, {"name": "PC de Bureau Aqirys – Boîtier blanc ventilé", "brand": "AQIRYS", "price": "2390.000 DT", "image": "images/desktop-3.png", "page": "desktop.html", "cat": "Ordinateurs de bureau"}, {"name": "PC de Bureau Gamer ASUS ROG – Boîtier noir", "brand": "ASUS", "price": "5990.000 DT", "image": "images/desktop-4.png", "page": "desktop.html", "cat": "Ordinateurs de bureau"}, {"name": "Ordinateur Tout-en-un blanc", "brand": "TOUT-EN-UN", "price": "5490.000 DT", "image": "images/desktop-5.png", "page": "desktop.html", "cat": "Ordinateurs de bureau"}, {"name": "Configuration Gamer MSI – Boîtier rouge et composants", "brand": "MSI", "price": "4290.000 DT", "image": "images/desktop-6.png", "page": "desktop.html", "cat": "Ordinateurs de bureau"}, {"name": "PC de Bureau Gamer – Boîtier noir ARGB", "brand": "PC GAMER", "price": "2150.000 DT", "image": "images/desktop-7.png", "page": "desktop.html", "cat": "Ordinateurs de bureau"}, {"name": "Ordinateur Tout-en-un avec clavier et souris", "brand": "TOUT-EN-UN", "price": "2790.000 DT", "image": "images/desktop-8.png", "page": "desktop.html", "cat": "Ordinateurs de bureau"}, {"name": "Console Xbox Series X avec manette", "brand": "XBOX", "price": "1899.000 DT", "image": "images/consoles-1.png", "page": "consoles.html", "cat": "Consoles de jeux"}, {"name": "Pack PlayStation 5 Slim avec jeu de football", "brand": "PLAYSTATION", "price": "2199.000 DT", "image": "images/consoles-2.png", "page": "consoles.html", "cat": "Consoles de jeux"}, {"name": "Console Nintendo Switch 2", "brand": "NINTENDO", "price": "2099.000 DT", "image": "images/consoles-3.png", "page": "consoles.html", "cat": "Consoles de jeux"}, {"name": "Console Xbox blanche avec manette", "brand": "XBOX", "price": "899.000 DT", "image": "images/consoles-4.png", "page": "consoles.html", "cat": "Consoles de jeux"}, {"name": "Console PlayStation 5 avec manette", "brand": "PLAYSTATION", "price": "1949.000 DT", "image": "images/consoles-5.png", "page": "consoles.html", "cat": "Consoles de jeux"}, {"name": "Console portable rétro X6", "brand": "GAME BOX", "price": "249.000 DT", "image": "images/consoles-6.png", "page": "consoles.html", "cat": "Consoles de jeux"}, {"name": "Pack PlayStation 5 Slim – Fortnite", "brand": "PLAYSTATION", "price": "2149.000 DT", "image": "images/consoles-7.png", "page": "consoles.html", "cat": "Consoles de jeux"}, {"name": "Pack PlayStation 5 Slim – Astro Bot", "brand": "PLAYSTATION", "price": "2149.000 DT", "image": "images/consoles-8.png", "page": "consoles.html", "cat": "Consoles de jeux"}, {"name": "Samsung Galaxy A55 5G", "brand": "SAMSUNG", "price": "1299.000 DT", "image": "images/phones-1.png", "page": "phones.html", "cat": "Téléphones"}, {"name": "Apple iPhone – Noir", "brand": "IPHONE", "price": "5499.000 DT", "image": "images/phones-2.png", "page": "phones.html", "cat": "Téléphones"}, {"name": "Smartphone Xiaomi noir", "brand": "XIAOMI", "price": "649.000 DT", "image": "images/phones-3.png", "page": "phones.html", "cat": "Téléphones"}, {"name": "Xiaomi Redmi 15C – Bleu", "brand": "XIAOMI", "price": "499.000 DT", "image": "images/phones-4.png", "page": "phones.html", "cat": "Téléphones"}, {"name": "Apple iPhone – Blanc", "brand": "IPHONE", "price": "3999.000 DT", "image": "images/phones-5.png", "page": "phones.html", "cat": "Téléphones"}, {"name": "Smartphone Honor orange avec écouteurs sans fil", "brand": "HONOR", "price": "1199.000 DT", "image": "images/phones-6.png", "page": "phones.html", "cat": "Téléphones"}, {"name": "Montre connectée – Bracelet gris", "brand": "MONTRE", "price": "249.000 DT", "image": "images/phones-7.png", "page": "phones.html", "cat": "Téléphones"}, {"name": "Montre connectée rose et écouteurs sans fil", "brand": "PACK", "price": "199.000 DT", "image": "images/phones-8.png", "page": "phones.html", "cat": "Téléphones"}, {"name": "Imprimante Epson à réservoirs d'encre", "brand": "EPSON", "price": "699.000 DT", "image": "images/tv-1.png", "page": "printers.html", "cat": "Imprimantes"}, {"name": "Imprimante multifonction HP à réservoirs d'encre", "brand": "HP", "price": "649.000 DT", "image": "images/tv-2.png", "page": "printers.html", "cat": "Imprimantes"}, {"name": "Imprimante multifonction G&G", "brand": "G&G", "price": "899.000 DT", "image": "images/tv-3.png", "page": "printers.html", "cat": "Imprimantes"}, {"name": "Imprimante HP grise à réservoirs d'encre", "brand": "HP", "price": "579.000 DT", "image": "images/tv-4.png", "page": "printers.html", "cat": "Imprimantes"}, {"name": "Imprimante HP blanche à réservoirs d'encre", "brand": "HP", "price": "549.000 DT", "image": "images/tv-5.png", "page": "printers.html", "cat": "Imprimantes"}, {"name": "Imprimante Epson noire à réservoirs d'encre", "brand": "EPSON", "price": "529.000 DT", "image": "images/tv-6.png", "page": "printers.html", "cat": "Imprimantes"}, {"name": "Imprimante Epson noire compacte", "brand": "EPSON", "price": "449.000 DT", "image": "images/tv-7.png", "page": "printers.html", "cat": "Imprimantes"}, {"name": "Imprimante multifonction G&G blanche", "brand": "G&G", "price": "799.000 DT", "image": "images/tv-8.png", "page": "printers.html", "cat": "Imprimantes"}, {"name": "Mini caméras de surveillance sans fil", "brand": "CAMÉRA", "price": "89.000 DT", "image": "images/security-1.png", "page": "security.html", "cat": "Réseaux et sécurité"}, {"name": "Caméra Wi-Fi sur douille d'ampoule", "brand": "CAMÉRA", "price": "119.000 DT", "image": "images/security-2.png", "page": "security.html", "cat": "Réseaux et sécurité"}, {"name": "Kit sonnette et lecteur de badge", "brand": "ACCÈS", "price": "279.000 DT", "image": "images/security-3.png", "page": "security.html", "cat": "Réseaux et sécurité"}, {"name": "Caméra Wi-Fi intérieure blanche", "brand": "CAMÉRA", "price": "129.000 DT", "image": "images/security-4.png", "page": "security.html", "cat": "Réseaux et sécurité"}, {"name": "Caméra dôme de surveillance blanche", "brand": "CAMÉRA", "price": "149.000 DT", "image": "images/security-5.png", "page": "security.html", "cat": "Réseaux et sécurité"}, {"name": "Caméra Wi-Fi rotative Imou", "brand": "CAMÉRA", "price": "139.000 DT", "image": "images/security-6.png", "page": "security.html", "cat": "Réseaux et sécurité"}, {"name": "Pointeuse biométrique Dahua à empreinte", "brand": "ACCÈS", "price": "549.000 DT", "image": "images/security-7.png", "page": "security.html", "cat": "Réseaux et sécurité"}, {"name": "Coffre-fort électronique à clés", "brand": "COFFRE-FORT", "price": "329.000 DT", "image": "images/security-8.png", "page": "security.html", "cat": "Réseaux et sécurité"}];

  function initSearch() {
    const form = document.querySelector(".search");
    if (!form) return;
    const input = form.querySelector("input");
    const list = document.createElement("div");
    list.className = "search-results";
    list.hidden = true;
    form.append(list);
    input.autocomplete = "off";
    const clean = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    function show() {
      const words = clean(input.value).split(/\s+/).filter(Boolean);
      list.replaceChildren();
      list.hidden = !words.length;
      if (!words.length) return;
      const found = PRODUCTS.filter(p => {
        const text = clean(p.name + " " + p.brand + " " + p.cat);
        return words.every(w => text.includes(w));
      });
      if (!found.length) list.textContent = "Aucun produit trouvé.";
      found.forEach(p => {
        const link = document.createElement("a");
        link.href = p.page + "#" + encodeURIComponent(p.image);
        const img = document.createElement("img");
        img.src = p.image;
        img.alt = "";
        const text = document.createElement("span");
        text.textContent = p.name;
        const info = document.createElement("small");
        info.textContent = p.brand + " · " + p.price;
        text.append(info);
        link.append(img, text);
        link.addEventListener("click", () => list.hidden = true);
        list.append(link);
      });
    }

    input.addEventListener("input", show);
    input.addEventListener("focus", show);
    document.addEventListener("click", e => { if (!form.contains(e.target)) list.hidden = true; });
    form.addEventListener("keydown", e => { if (e.key === "Escape") list.hidden = true; });
    form.addEventListener("submit", e => {
      e.preventDefault();
      show();
      const first = list.querySelector("a");
      if (first) first.click();
    });
  }

  // Montre le produit choisi dans la recherche
  function showSelected() {
    const image = decodeURIComponent(location.hash.slice(1));
    const img = [...document.querySelectorAll(".product img")].find(i => i.getAttribute("src") === image);
    if (!img) return;
    document.querySelector(".layout").reset();
    const card = img.closest(".product");
    card.scrollIntoView({ block: "center" });
    card.style.outline = "3px solid #f0abfc";
    setTimeout(() => card.style.outline = "", 2500);
  }

  // Fiche détaillée d'un produit (stock : data-stock="oui" ou "non" sur chaque <article>)
  function initDetails() {
    const cards = document.querySelectorAll(".product");
    if (!cards.length) return;
    const dialog = document.createElement("dialog");
    dialog.className = "details";
    dialog.innerHTML = '<button type="button" class="details-close" aria-label="Fermer">×</button>' +
      '<img alt=""><div><span class="details-brand"></span><h2></h2><p class="details-desc"></p>' +
      '<p class="stock"></p><p class="price-tag"></p><button type="button" class="btn details-add"></button></div>';
    document.body.append(dialog);
    const q = s => dialog.querySelector(s);
    let current;

    q(".details-close").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
    q(".details-add").addEventListener("click", () => {
      current.querySelector(".add-btn").click();
      q(".details-add").textContent = "Ajouté ✓";
      setTimeout(() => q(".details-add").textContent = "Ajouter au panier", 1000);
    });

    cards.forEach(card => {
      const inStock = card.dataset.stock !== "non";
      const title = card.querySelector(".product-title");
      const add = card.querySelector(".add-btn");
      if (!inStock) { add.disabled = true; add.textContent = "Rupture de stock"; }

      const open = e => {
        e.preventDefault();
        current = card;
        const text = s => card.querySelector(s).textContent.trim();
        q("img").src = card.querySelector("img").getAttribute("src");
        q("img").alt = text(".product-title");
        q(".details-brand").textContent = text(".badge");
        q("h2").textContent = text(".product-title");
        q(".details-desc").textContent = text(".product-desc");
        q(".price-tag").textContent = text(".price-tag");
        q(".stock").textContent = inStock ? "● En stock" : "● Rupture de stock";
        q(".stock").classList.toggle("out", !inStock);
        q(".details-add").disabled = !inStock;
        q(".details-add").textContent = inStock ? "Ajouter au panier" : "Indisponible";
        dialog.showModal();
      };
      title.addEventListener("click", open);
      const art = card.querySelector(".product-art");
      art.style.cursor = "pointer";
      art.addEventListener("click", open);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initDetails();
    initPromotions();
    showUser();
    initSearch();
    showSelected();
    window.addEventListener("hashchange", showSelected);
    updateBadge();
    initProducts();
    initCart();
    initSignin();
  });
  window.addEventListener("pageshow", () => updateBadge());
})();
