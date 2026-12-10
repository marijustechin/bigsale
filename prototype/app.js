/* BigSale prototype v2 — Modern Pop. Demo data only. */

const CATEGORIES = [
  { id: "virtuve", label: "Virtuvė", image: "assets/products/pan.jpg" },
  { id: "namai", label: "Namai", image: "assets/products/lamp.jpg" },
  { id: "technika", label: "Technika", image: "assets/products/vacuum.jpg" },
  { id: "drabuziai", label: "Drabužiai", image: "assets/products/jacket.jpg" },
  { id: "avalynes", label: "Avalynė", image: "assets/products/sneakers.jpg" },
  { id: "aksesuarai", label: "Aksesuarai", image: "assets/products/handbag.jpg" }
];

const CONDITION_CLASS = {
  "Nauja": "condition-new",
  "Kaip nauja": "condition-like",
  "Labai gera": "condition-good",
  "Gera": "condition-good",
  "Patenkinama": "condition-fair",
  "Su trūkumais": "condition-defect"
};

const CATEGORY_COPY = {
  virtuve: { desc: "Praktiška virtuvės prekė kasdieniam naudojimui.", features: ["Patvari konstrukcija", "Lengva prižiūrėti", "Tinka kasdieniam naudojimui"] },
  namai: { desc: "Namų prekė, kurią lengva pritaikyti prie savo erdvės.", features: ["Universalus dizainas", "Tinka įvairioms erdvėms", "Lengva prižiūrėti"] },
  technika: { desc: "Technikos prekė, skirta naudoti namuose.", features: ["Komplektas pagal aprašymą", "Kompaktiška konstrukcija", "Tinka namams"] },
  drabuziai: { desc: "Drabužis, kurį lengva derinti kasdien.", features: ["Dydis nurodytas", "Universalus stilius", "Tinka kasdien"] },
  avalynes: { desc: "Avalynė, skirta kasdieniam nešiojimui.", features: ["Dydis nurodytas", "Padas pagal nuotrauką", "Tinka kasdien"] },
  aksesuarai: { desc: "Aksesuaras, papildantis kasdienį stilių.", features: ["Universalus dizainas", "Tinka kasdien", "Komplektacija pagal aprašymą"] }
};

const DEFAULT_PHOTOS = [
  { label: "Pagrindinė", position: "center", zoom: 1 },
  { label: "Detalė", position: "center 35%", zoom: 1.35 },
  { label: "Artinys", position: "center 70%", zoom: 1.7 }
];

const P = (id, brand, name, category, price, oldPrice, condition, reason, stock, extra = {}) => {
  const included = extra.included || "Prekė ir priedai pagal nuotrauką";
  const copy = CATEGORY_COPY[category] || { desc: "", features: [] };
  return {
    id,
    brand,
    name,
    category,
    categoryLabel: CATEGORIES.find((c) => c.id === category)?.label || category,
    price,
    oldPrice,
    condition,
    conditionClass: CONDITION_CLASS[condition] || "condition-good",
    reason,
    stock,
    image: `assets/products/${id}.jpg`,
    checks: extra.checks || ["Vizualiai apžiūrėta", "Komplektacija pagal nuotrauką", "Būklė atitinka aprašymą"],
    testStatus: extra.testStatus || "visual",
    included,
    defects: extra.defects || "Nėra",
    defectImportant: extra.defectImportant || false,
    description: extra.description || `${name} – ${condition.toLowerCase()} būklė. ${copy.desc}`,
    features: extra.features || copy.features,
    photos: extra.photos || DEFAULT_PHOTOS,
    delivery: extra.delivery || "gruodžio 12 d."
  };
};

const PRODUCTS = [
  P("pan", "TEFAL", "Keptuvė 24 cm", "virtuve", 1200, 3500, "Gera", "Naudota", 3, {
    checks: ["Danga be gilių įbrėžimų", "Rankena tvirta", "Išvalyta"],
    included: "Keptuvė",
    defects: "Dangoje matomi naudojimo ženklai",
    defectImportant: true
  }),
  P("kettle", "GIMEX", "Virdulys 1,7 l", "virtuve", 900, 2500, "Labai gera", "Naudota", 4, {
    checks: ["Rankena tvirta", "Dangtis pridedamas", "Išvalytas"],
    included: "Virdulys, dangtis",
    defects: "Nedideli naudojimo ženklai"
  }),
  P("blender", "DELONGHI", "Espreso aparatas", "virtuve", 8900, 19900, "Labai gera", "Naudota", 1, {
    checks: ["Įjungtas", "Kavos aparatas veikia", "Komplektacija pilna"],
    testStatus: "tested",
    included: "Aparatas, vandens bakelis, filtrų dėklas",
    defects: "Nedideli naudojimo ženklai"
  }),
  P("coffee-maker", "LAVAZZA", "Kavos pupelės, 1 kg", "virtuve", 600, 1500, "Nauja", "Sandėlio likutis", 8, {
    checks: ["Sandariai supakuota", "Galiojimas ilgas", "100 % arabika"],
    included: "1 kg kavos pupelių"
  }),
  P("plates", "IKEA", "Dubenėliai, 4 vnt.", "virtuve", 800, 2400, "Kaip nauja", "Pažeista pakuotė", 2, {
    checks: ["Nenaudoti", "Be įbrėžimų", "Komplektas pilnas"],
    included: "4 dubenėliai",
    defects: "Atidaryta pakuotė"
  }),
  P("knives", "ZWILLING", "Peilių rinkinys, 5 vnt.", "virtuve", 1800, 4900, "Nauja", "Sandėlio likutis", 3, {
    checks: ["Nauji", "Ašmenys aštrūs", "Komplektas pilnas"],
    included: "5 peiliai, dėklas"
  }),

  P("lamp", "NORDLUX", "Stalinė lempa", "namai", 800, 2400, "Nauja", "Sandėlio likutis", 12, {
    checks: ["Nauja", "Pakuotė sveika", "Veikia"],
    included: "Lampa, instrukcija"
  }),
  P("armchair", "IKEA", "Krėslas su porankiais", "namai", 4500, 12000, "Labai gera", "Naudota", 1, {
    checks: ["Stabilus", "Apšuvimas tvarkingas", "Komplektacija pilna"],
    included: "Krėslas",
    defects: "Nedideli naudojimo ženklai"
  }),
  P("vase", "IKEA", "Sofa 2 vietų", "namai", 14900, 39900, "Labai gera", "Naudota", 1, {
    checks: ["Karkasas tvirtas", "Apšuvimas tvarkingas", "Išmatuota"],
    included: "Sofa",
    defects: "Nedidelis įbrėžimas ant kojos",
    defectImportant: true
  }),
  P("rug", "HOME", "Kilimas 160×230", "namai", 3900, 9900, "Nauja", "Sandėlio likutis", 2, {
    checks: ["Naujas", "Be defektų", "Švarus"],
    included: "Kilimas"
  }),
  P("bookshelf", "IKEA", "Knygų lentyna", "namai", 5500, 14000, "Patenkinama", "Naudota", 1, {
    checks: ["Stabili", "Lentynos vientisos", "Surinkta"],
    included: "Lentyna",
    defects: "Matomi naudojimo ženklai, viena lentyna įbrėžta",
    defectImportant: true
  }),
  P("cushion", "H&M HOME", "Dekoratyvinė pagalvė", "namai", 500, 1500, "Nauja", "Sandėlio likutis", 10, {
    checks: ["Nauja", "Užvalkalas nuimamas", "Švari"],
    included: "Pagalvė"
  }),

  P("vacuum", "XIAOMI", "Robotinis dulkių siurblys", "technika", 9900, 24900, "Labai gera", "Naudota", 1, {
    checks: ["Įjungtas", "Siurbia", "Bazė veikia"],
    testStatus: "tested",
    included: "Siurblys, bazė, adapteris",
    defects: "Nedideli kosmetiniai įbrėžimai"
  }),
  P("headphones", "SONY", "Ausinės", "technika", 1900, 4900, "Kaip nauja", "Sandėlio likutis", 5, {
    checks: ["Garsas veikia", "Kabelis patikrintas", "Komplektacija pilna"],
    testStatus: "tested",
    included: "Ausinės, kabelis, dėžutė"
  }),
  P("laptop", "APPLE", "Nešiojamas kompiuteris 14″", "technika", 24900, 49900, "Gera", "Naudota", 1, {
    checks: ["Įjungiamas", "Baterija laiko", "Klaviatūra veikia"],
    testStatus: "tested",
    included: "Kompiuteris, kroviklis",
    defects: "Nedideli naudojimo ženklai"
  }),
  P("camera", "CANON", "Fotoaparatas su objektyvu", "technika", 17900, 39900, "Labai gera", "Naudota", 1, {
    checks: ["Įjungiamas", "Autofokusas veikia", "Objektyvas švarus"],
    testStatus: "tested",
    included: "Fotoaparatas, objektyvas, kroviklis",
    defects: "Nedideli naudojimo ženklai"
  }),
  P("speaker", "JBL", "Nešiojama kolonėlė", "technika", 3500, 8900, "Kaip nauja", "Sandėlio likutis", 2, {
    checks: ["Įjungta", "Bluetooth veikia", "Komplektacija pilna"],
    testStatus: "tested",
    included: "Kolonėlė, kabelis"
  }),
  P("smartwatch", "APPLE", "Išmanusis laikrodis", "technika", 5900, 14900, "Gera", "Naudota", 1, {
    checks: ["Įjungiamas", "Ekranas tvarkingas", "Kroviklis yra"],
    testStatus: "tested",
    included: "Laikrodis, kroviklis",
    defects: "Nedideli naudojimo ženklai"
  }),

  P("jacket", "LEVI'S", "Odinė striukė, M", "drabuziai", 4500, 12000, "Gera", "Naudota", 1, {
    checks: ["Užtrauktukas veikia", "Siūlės tvirtos", "Išmatuota"],
    included: "Striukė",
    defects: "Nedideli naudojimo ženklai"
  }),
  P("dress", "ZARA", "Suknelė, S", "drabuziai", 2500, 7900, "Labai gera", "Naudota", 1, {
    checks: ["Užtrauktukas veikia", "Siūlės tvirtos", "Išmatuota"],
    included: "Suknelė"
  }),
  P("tshirt", "H&M", "Marškinėliai, L", "drabuziai", 400, 1200, "Nauja", "Sandėlio likutis", 6, {
    checks: ["Nauji", "Be defektų", "Išmatuota"],
    included: "Marškinėliai"
  }),
  P("jeans", "LEVI'S", "Džinsai, 32/32", "drabuziai", 1200, 3900, "Gera", "Naudota", 1, {
    checks: ["Užtrauktukas veikia", "Siūlės tvirtos", "Išmatuota"],
    included: "Džinsai",
    defects: "Nedideli naudojimo ženklai"
  }),
  P("sweater", "STOCK", "Marškinėliai su grafika, M", "drabuziai", 600, 1800, "Kaip nauja", "Grąžinta prekė", 2, {
    checks: ["Nenaudoti", "Be defektų", "Išmatuota"],
    included: "Marškinėliai"
  }),
  P("coat", "MANGO", "Paltas, M", "drabuziai", 3900, 11000, "Labai gera", "Naudota", 1, {
    checks: ["Sagos tvirtos", "Siūlės tvirtos", "Išmatuota"],
    included: "Paltas",
    defects: "Nedideli naudojimo ženklai"
  }),
  P("scarf", "HOME", "Drabužių kabykla", "namai", 2000, 6000, "Gera", "Naudota", 1, {
    checks: ["Stabili", "Kabliukai tvirti", "Išvalyta"],
    included: "Kabykla",
    defects: "Nedideli naudojimo ženklai"
  }),

  P("sneakers", "NIKE", "Sportbačiai, 42", "avalynes", 2900, 9000, "Gera", "Naudota", 1, {
    checks: ["Padas tvirtas", "Siūlės tvirtos", "Išvalyti"],
    included: "Sportbačiai",
    defects: "Nedidelis susidėvėjimas pade"
  }),
  P("leather-shoes", "ECCO", "Odiniai batai, 43", "avalynes", 3500, 10000, "Labai gera", "Naudota", 1, {
    checks: ["Padas tvirtas", "Oda tvarkinga", "Išvalyti"],
    included: "Batai",
    defects: "Nedideli naudojimo ženklai"
  }),
  P("boots", "RED WING", "Auliniai batai, 41", "avalynes", 4900, 13000, "Gera", "Naudota", 1, {
    checks: ["Padas tvirtas", "Siūlės tvirtos", "Išvalyti"],
    included: "Batai",
    defects: "Nedideli naudojimo ženklai"
  }),
  P("slippers", "BIRKENSTOCK", "Šlepetės, 40", "avalynes", 800, 2500, "Kaip nauja", "Grąžinta prekė", 2, {
    checks: ["Nenaudotos", "Padas tvarkingas", "Išvalytos"],
    included: "Šlepetės"
  }),
  P("sandals", "CLARKS", "Odiniai bateliai, 42", "avalynes", 2200, 6500, "Gera", "Naudota", 1, {
    checks: ["Padas tvirtas", "Oda tvarkinga", "Išvalyti"],
    included: "Batai",
    defects: "Nedideli naudojimo ženklai"
  }),
  P("kids-shoes", "NIKE", "Sportbačiai, 38", "avalynes", 1500, 4500, "Gera", "Naudota", 1, {
    checks: ["Padas tvirtas", "Siūlės tvirtos", "Išvalyti"],
    included: "Sportbačiai",
    defects: "Nedideli naudojimo ženklai"
  }),

  P("handbag", "GUESS", "Rankinė, raudona", "aksesuarai", 3900, 12000, "Labai gera", "Naudota", 1, {
    checks: ["Užtrauktukas veikia", "Rankena tvirta", "Išvalyta"],
    included: "Rankinė",
    defects: "Nedideli naudojimo ženklai"
  }),
  P("backpack", "HERSCHEL", "Kuprinė, juoda", "aksesuarai", 1800, 5500, "Kaip nauja", "Sandėlio likutis", 2, {
    checks: ["Nauja", "Užtrauktukai veikia", "Komplektacija pilna"],
    included: "Kuprinė"
  }),
  P("sunglasses", "RAY-BAN", "Saulės akiniai", "aksesuarai", 1200, 3500, "Nauja", "Sandėlio likutis", 4, {
    checks: ["Nauji", "Lęšiai be įbrėžimų", "Dėklas yra"],
    included: "Akiniai, dėklas"
  }),
  P("wallet", "FOSSIL", "Piniginė, odinė", "aksesuarai", 1000, 3000, "Gera", "Naudota", 1, {
    checks: ["Užtrauktukas veikia", "Oda tvarkinga", "Išvalyta"],
    included: "Piniginė",
    defects: "Nedideli naudojimo ženklai"
  }),
  P("perfume", "CHANEL", "Kvepalai N°5, 50 ml", "aksesuarai", 6900, 12000, "Nauja", "Sandėlio likutis", 1, {
    checks: ["Nauji", "Sandariai supakuoti", "Originali pakuotė"],
    included: "Kvepalai, dėžutė"
  })
];

const DEAL_IDS = new Set(["pan", "kettle", "lamp", "headphones", "sneakers", "handbag", "dress", "backpack"]);
PRODUCTS.forEach((p) => { p.deal = DEAL_IDS.has(p.id); });

const FREE_SHIPPING = 3000;
const SHIPPING = 249;
const BUNDLE_MIN = 3;

const state = {
  cart: [],
  wishlist: new Set(),
  category: "visos",
  condition: "visos",
  brand: "visos",
  budget: null,
  maxPrice: null,
  search: "",
  sort: "featured"
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const icon = (name, cls = "icon") => `<svg class="${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const money = (cents) => new Intl.NumberFormat("lt-LT", { style: "currency", currency: "EUR" }).format(cents / 100);
const productById = (id) => PRODUCTS.find((p) => p.id === id);
const discountOf = (p) => (p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0);
const cartCount = () => state.cart.reduce((n, i) => n + i.qty, 0);

function filteredProducts() {
  let list = [...PRODUCTS];

  if (state.category !== "visos") list = list.filter((p) => p.category === state.category);
  if (state.condition !== "visos") list = list.filter((p) => p.condition === state.condition);
  if (state.brand !== "visos") list = list.filter((p) => p.brand === state.brand);
  if (state.budget != null) {
    if (state.budget === "new") list = list.filter((p) => p.condition === "Nauja" || p.condition === "Kaip nauja");
    else if (state.budget === "used") list = list.filter((p) => p.condition !== "Nauja" && p.condition !== "Kaip nauja");
    else if (state.budget === "deal") list = list.filter((p) => p.deal);
    else list = list.filter((p) => p.price <= Number(state.budget) * 100);
  }
  if (state.maxPrice != null) list = list.filter((p) => p.price <= Number(state.maxPrice) * 100);
  if (state.search.trim()) {
    const q = state.search.trim().toLowerCase();
    list = list.filter((p) => `${p.brand} ${p.name} ${p.categoryLabel} ${p.condition} ${p.reason}`.toLowerCase().includes(q));
  }

  if (state.sort === "price-asc") list.sort((a, b) => a.price - b.price);
  if (state.sort === "price-desc") list.sort((a, b) => b.price - a.price);
  if (state.sort === "discount") list.sort((a, b) => discountOf(b) - discountOf(a));
  return list;
}

function cardHTML(p) {
  const wished = state.wishlist.has(p.id);
  return `
    <article class="product-card" data-id="${p.id}">
      <button class="card-hit" data-open-product="${p.id}" aria-label="Atidaryti ${p.brand} ${p.name}"></button>
      <div class="product-media">
        <img src="${p.image}" alt="${p.brand} ${p.name}" loading="lazy">
        <span class="condition ${p.conditionClass}">${p.condition}</span>
        <span class="discount-pill">−${discountOf(p)} %</span>
        <span class="stock-pill">${p.stock === 1 ? "1 vnt." : `${p.stock} vnt.`}</span>
        <button class="fav ${wished ? "is-active" : ""}" data-wish="${p.id}" aria-label="${wished ? "Pašalinti iš mėgstamų" : "Įdėti į mėgstamas"}" aria-pressed="${wished}">
          ${icon("heart")}
        </button>
      </div>
      <div class="product-info">
        <span class="product-brand">${p.brand}</span>
        <h3 class="product-name">${p.name}</h3>
        <div class="price-row">
          <span class="price">${money(p.price)}</span>
          <span class="old-price">${money(p.oldPrice)}</span>
        </div>
      </div>
    </article>`;
}

function feedPromoHTML() {
  return `
    <div class="feed-promo" id="sale">
      <div class="feed-promo-copy">
        <p class="eyebrow">Demo akcija</p>
        <h3>Išpardavimas<br><span>iki −70 %</span></h3>
        <p>Sandėlio likučiai, paskutiniai dydžiai ir pažeistos pakuotės. Kol yra.</p>
        <button class="btn btn-dark" data-collection="sale">Savaitės akcijos <svg class="icon"><use href="#i-arrow"/></svg></button>
      </div>
      <div class="feed-promo-art">
        <img src="assets/big-sale-girls.webp" alt="BigSale pirkėjos šnabžda apie išpardavimą" loading="lazy">
      </div>
    </div>`;
}

function renderGrid() {
  const list = filteredProducts();
  const grid = $("#productGrid");
  const noFilters = state.category === "visos" && state.condition === "visos" && state.brand === "visos" && state.budget == null && state.maxPrice == null && !state.search.trim();
  const showPromo = noFilters && list.length >= 10;
  grid.innerHTML = list.length
    ? list.map((p, i) => cardHTML(p) + (showPromo && i === 9 ? feedPromoHTML() : "")).join("")
    : `<div class="empty-state"><h3>Nieko neradome</h3><p>Pabandyk kitą kategoriją arba išvalyk filtrus.</p><button class="btn btn-primary" data-clear="all" style="margin-top:14px">Išvalyti filtrus</button></div>`;
  renderFilterChips();
  renderOfferChips();
}

function renderFilterChips() {
  const chips = [];
  if (state.category !== "visos") chips.push({ type: "category", label: CATEGORIES.find((c) => c.id === state.category)?.label || state.category });
  if (state.condition !== "visos") chips.push({ type: "condition", label: state.condition });
  if (state.brand !== "visos") chips.push({ type: "brand", label: state.brand });
  if (state.budget != null) {
    const labels = { 5: "Iki 5 €", 10: "Iki 10 €", 20: "Iki 20 €", new: "Nauja", used: "Naudota", deal: "Savaitės akcijos" };
    chips.push({ type: "budget", label: labels[state.budget] || "" });
  }
  if (state.maxPrice != null) chips.push({ type: "price", label: `Iki ${state.maxPrice} €` });
  if (state.search.trim()) chips.push({ type: "search", label: `„${state.search.trim()}“` });

  $("#filterChips").innerHTML = chips
    .map((c) => `<span class="filter-chip">${c.label}<button data-clear="${c.type}" aria-label="Pašalinti filtrą">${icon("close")}</button></span>`)
    .join("");
}

function renderCategories() {
  const counts = {};
  PRODUCTS.forEach((p) => (counts[p.category] = (counts[p.category] || 0) + 1));
  const all = `<button class="cat-chip ${state.category === "visos" ? "is-active" : ""}" data-cat="visos"><span class="cat-dot"></span><span>Visos</span><em>${PRODUCTS.length}</em></button>`;
  $("#categoryChips").innerHTML = all + CATEGORIES.map((c) => `
    <button class="cat-chip ${state.category === c.id ? "is-active" : ""}" data-cat="${c.id}">
      <img src="${c.image}" alt="">
      <span>${c.label}</span>
      <em>${counts[c.id] || 0}</em>
    </button>`).join("");
}

function renderOfferChips() {
  $$("[data-budget]").forEach((b) => b.classList.toggle("is-active", state.budget === b.dataset.budget));
}

function renderCollections() {
  const dealCount = PRODUCTS.filter((p) => p.deal).length;
  const under10 = PRODUCTS.filter((p) => p.price <= 1000).length;
  const brandCount = new Set(PRODUCTS.map((p) => p.brand)).size;
  const cards = [
    { key: "sale", label: "Savaitės akcijos", count: `${dealCount} prekės`, note: "Kuruota savaitės atranka", cls: "collection-sale" },
    { key: "under10", label: "Iki 10 €", count: `${under10} prekės`, note: "Biudžeto prekės", cls: "collection-under" },
    { key: "newest", label: "Naujausios prekės", count: `${PRODUCTS.length} prekės`, note: "Ką tik įkelta", cls: "collection-new" },
    { key: "brands", label: "Prekės ženklai", count: `${brandCount} ženklų`, note: "Nike, Apple, JBL…", cls: "collection-brands" }
  ];
  $("#collectionGrid").innerHTML = cards.map((c) => `
    <button class="collection-card ${c.cls}" data-collection="${c.key}">
      <span>${c.label}</span>
      <strong>${c.count}</strong>
      <em>${c.note}</em>
    </button>`).join("");
}

function renderBrands() {
  const counts = {};
  PRODUCTS.forEach((p) => (counts[p.brand] = (counts[p.brand] || 0) + 1));
  const brands = Object.keys(counts).sort((a, b) => counts[b] - counts[a]);
  $("#brandStrip").innerHTML = `<button class="brand-chip ${state.brand === "visos" ? "is-active" : ""}" data-brand="visos">Visi</button>` +
    brands.map((b) => `<button class="brand-chip ${state.brand === b ? "is-active" : ""}" data-brand="${b}">${b} <em>${counts[b]}</em></button>`).join("");
}

function applyCollection(type) {
  if (type === "brands") {
    resetFilters();
    $("#brandRow").hidden = false;
    renderBrands();
    $("#brandRow").scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }
  resetFilters();
  if (type === "sale") state.budget = "deal";
  if (type === "under10") state.budget = "10";
  if (type === "newest") state.sort = "featured";
  renderCategories();
  renderBrands();
  renderGrid();
  $("#feed").scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- cart ---------- */

function cartTotals() {
  const subtotal = state.cart.reduce((sum, i) => {
    const p = productById(i.id);
    return sum + (p ? p.price * i.qty : 0);
  }, 0);
  const count = cartCount();
  const bundle = count >= BUNDLE_MIN ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING ? 0 : SHIPPING;
  return { subtotal, bundle, shipping, total: subtotal - bundle + shipping, count };
}

function renderCart() {
  const body = $("#cartBody");
  const foot = $("#cartFoot");
  if (!state.cart.length) {
    body.innerHTML = `<div class="cart-empty"><h3>Krepšelis tuščias</h3><p>Pradėk nuo naujausių prekių – kol jų dar yra.</p><a class="btn btn-primary" href="#feed" data-close>Naršyti prekes</a></div>`;
    foot.innerHTML = "";
    return;
  }

  body.innerHTML = state.cart.map((item) => {
    const p = productById(item.id);
    if (!p) return "";
    return `<div class="cart-item">
      <img src="${p.image}" alt="${p.name}">
      <div>
        <div class="cart-brand">${p.brand}</div>
        <h4>${p.name}</h4>
        <div class="cart-cond">${p.condition} · ${p.reason}</div>
        <div class="cart-price">${money(p.price * item.qty)}</div>
      </div>
      <div class="cart-side">
        <div class="qty">
          <button data-cart="dec" data-id="${p.id}" aria-label="Mažinti kiekį">${icon("minus")}</button>
          <span>${item.qty}</span>
          <button data-cart="inc" data-id="${p.id}" aria-label="Didinti kiekį">${icon("plus")}</button>
        </div>
        <button class="cart-remove" data-cart="remove" data-id="${p.id}">Pašalinti</button>
      </div>
    </div>`;
  }).join("");

  const t = cartTotals();
  const remaining = Math.max(0, FREE_SHIPPING - t.subtotal);
  const progress = Math.min(100, Math.round((t.subtotal / FREE_SHIPPING) * 100));
  const bundleLeft = Math.max(0, BUNDLE_MIN - t.count);

  foot.innerHTML = `
    <div class="ship-progress">
      <p><span>${remaining > 0 ? `Demo: iki nemokamo pristatymo liko ${money(remaining)}` : "Demo: nemokamas pristatymas ✓"}</span><span>${progress}%</span></p>
      <div class="bar"><span style="width:${progress}%"></span></div>
    </div>
    <div class="cart-totals">
      <div><span>Prekių suma</span><strong>${money(t.subtotal)}</strong></div>
      ${t.bundle ? `<div><span>Demo kiekio nuolaida (10 %)</span><strong>−${money(t.bundle)}</strong></div>` : ""}
      <div><span>Pristatymas</span><strong>${t.shipping ? money(t.shipping) : "Nemokamas"}</strong></div>
      <div class="grand"><span>Iš viso</span><strong>${money(t.total)}</strong></div>
    </div>
    <button class="btn btn-primary" id="checkoutBtn">Apmokėti · demo</button>
    <p class="cart-note">${bundleLeft > 0 ? `Demo taisyklė: dar ${bundleLeft} prek. – 10 % nuolaida.` : "Demo kiekio nuolaida pritaikyta."} Mokėjimai neveikia.</p>`;
}

function addToCart(id, qty = 1) {
  const item = state.cart.find((i) => i.id === id);
  if (item) item.qty += qty;
  else state.cart.push({ id, qty });
  updateCounts();
  renderCart();
  toast("Įdėta į krepšelį");
}

function changeQty(id, delta) {
  const item = state.cart.find((i) => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) state.cart = state.cart.filter((i) => i.id !== id);
  updateCounts();
  renderCart();
}

function removeFromCart(id) {
  state.cart = state.cart.filter((i) => i.id !== id);
  updateCounts();
  renderCart();
}

/* ---------- wishlist ---------- */

function toggleWishlist(id) {
  if (state.wishlist.has(id)) state.wishlist.delete(id);
  else state.wishlist.add(id);
  const wished = state.wishlist.has(id);
  updateCounts();
  $$(`[data-wish="${id}"]`).forEach((btn) => {
    btn.classList.toggle("is-active", wished);
    btn.setAttribute("aria-pressed", String(wished));
    btn.setAttribute("aria-label", wished ? "Pašalinti iš mėgstamų" : "Įdėti į mėgstamas");
  });
  renderWishlist();
  toast(wished ? "Išsaugota mėgstamose" : "Pašalinta iš mėgstamų");
}

function renderWishlist() {
  const items = [...state.wishlist].map(productById).filter(Boolean);
  if (!items.length) {
    $("#wishlistBody").innerHTML = `<div class="cart-empty"><h3>Mėgstamų dar nėra</h3><p>Paspausk širdį prie prekės – ir ji atsiras čia.</p><a class="btn btn-primary" href="#feed" data-close>Naršyti prekes</a></div>`;
    return;
  }
  $("#wishlistBody").innerHTML = items.map((p) => `
    <div class="wish-item">
      <img src="${p.image}" alt="${p.name}">
      <div><div class="cart-brand">${p.brand}</div><h4>${p.name}</h4><div class="price">${money(p.price)}</div></div>
      <button class="btn btn-primary" data-add="${p.id}">Į krepšelį</button>
    </div>`).join("");
}

/* ---------- product modal ---------- */

function openProduct(id) {
  const p = productById(id);
  if (!p) return;
  const wished = state.wishlist.has(p.id);
  $("#modalContent").innerHTML = `
    <div class="modal-media">
      <div class="modal-photo">
        <img id="modalMainPhoto" src="${p.image}" alt="${p.brand} ${p.name}" style="object-position:center;transform:scale(1)">
      </div>
      <div class="modal-thumbs">
        ${p.photos.map((ph, i) => `
          <button class="modal-thumb ${i === 0 ? "is-active" : ""}" data-photo data-position="${ph.position}" data-zoom="${ph.zoom}" aria-label="${ph.label}">
            <img src="${p.image}" alt="" style="object-position:${ph.position};transform:scale(${ph.zoom});">
          </button>`).join("")}
      </div>
      <div class="gallery-note">Demo galerija: tos pačios nuotraukos detalės</div>
    </div>
    <div class="modal-body">
      <span class="modal-brand">${p.brand} · ${p.categoryLabel}</span>
      <h2>${p.name}</h2>
      <div class="modal-price-row">
        <span class="price">${money(p.price)}</span>
        <span class="old-price">${money(p.oldPrice)}</span>
        <span class="save">−${discountOf(p)} %</span>
      </div>
      <p class="modal-desc">${p.description}</p>
      <ul class="feature-list">
        ${p.features.map((f) => `<li>${icon("check")}${f}</li>`).join("")}
      </ul>
      ${p.defectImportant ? `<div class="defect-alert" role="note"><strong>Svarbus defektas</strong><p>${p.defects}</p></div>` : ""}
      <div class="delivery-line">${icon("arrow")} Pristatymas į paštomatą · <strong>${p.delivery}</strong> · ${money(249)}</div>
      <div class="modal-actions">
        <button class="btn btn-primary" data-add="${p.id}">Į krepšelį · ${money(p.price)}</button>
        <button class="modal-wish ${wished ? "is-active" : ""}" data-wish="${p.id}" aria-label="Mėgstamos" aria-pressed="${wished}">${icon("heart")}</button>
      </div>
      <details class="condition-details">
        <summary>Būklė ir komplektacija <span class="cond-badge ${p.conditionClass}">${p.condition}</span></summary>
        <div class="condition-body">
          <dl>
            <dt>Būklė</dt><dd>${p.condition}</dd>
            <dt>Pardavimo tipas</dt><dd>${p.reason}</dd>
            ${p.defectImportant ? "" : `<dt>Defektai</dt><dd>${p.defects}</dd>`}
            <dt>Komplektacija</dt><dd>${p.included}</dd>
          </dl>
          <div class="tests-block">
            <h3>${p.testStatus === "tested" ? "Fiziniai testai" : "Vizuali apžiūra"}</h3>
            <div class="checks">${p.checks.map((c) => `<span>${icon("check")}${c}</span>`).join("")}</div>
            <p class="test-note">${p.testStatus === "tested" ? "Demo testų įrašai. Realiai publikuojant rodomi tik faktiškai atlikti fiziniai testai." : "Fiziniai testai neatlikti. Būklė įvertinta vizualiai; demo įrašas."}</p>
          </div>
        </div>
      </details>
      <div class="demo-inline">Demonstracinė prekė · realus BigSale asortimentas bus atskirtas.</div>
      <p class="cart-note">14 d. grąžinimas · Sąžiningai aprašyta būklė · Vietinis pardavėjas</p>
    </div>`;
  closeAll();
  clearTimeout(scrimTimer);
  activePanel = "product";
  document.body.classList.add("is-locked");
  $("#scrim").hidden = false;
  requestAnimationFrame(() => $("#scrim").classList.add("is-open"));
  const modal = $("#productModal");
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  $(".modal-close", modal)?.focus();
}

/* ---------- filters ---------- */

function renderFilterOptions() {
  const cats = [{ id: "visos", label: "Visos" }, ...CATEGORIES];
  $("#filterCategories").innerHTML = cats.map((c) => `<button class="${state.category === c.id ? "is-active" : ""}" data-filter-cat="${c.id}">${c.label}</button>`).join("");

  const conditions = ["visos", ...new Set(PRODUCTS.map((p) => p.condition))];
  $("#filterConditions").innerHTML = conditions.map((c) => `<button class="${state.condition === c ? "is-active" : ""}" data-filter-cond="${c}">${c === "visos" ? "Visos" : c}</button>`).join("");

  const prices = [
    { value: null, label: "Visos" },
    { value: 5, label: "Iki 5 €" },
    { value: 10, label: "Iki 10 €" },
    { value: 20, label: "Iki 20 €" },
    { value: 50, label: "Iki 50 €" },
    { value: 100, label: "Iki 100 €" }
  ];
  $("#filterPrices").innerHTML = prices.map((p) => `<button class="${state.maxPrice === p.value ? "is-active" : ""}" data-filter-price="${p.value ?? ""}">${p.label}</button>`).join("");
}

function resetFilters() {
  state.category = "visos";
  state.condition = "visos";
  state.brand = "visos";
  state.budget = null;
  state.maxPrice = null;
  state.search = "";
  const input = $("#searchInput");
  if (input) input.value = "";
  const clear = $("#searchClear");
  if (clear) clear.hidden = true;
  $("#brandRow").hidden = true;
  renderFilterOptions();
  renderCategories();
  renderBrands();
  renderGrid();
}

/* ---------- panels ---------- */

let activePanel = null;
let scrimTimer = null;

function openPanel(name) {
  if (name === "account") {
    toast("Paskyra bus vėliau. Prototipe neveikia.");
    return;
  }
  closeAll();
  activePanel = name;
  document.body.classList.add("is-locked");
  const scrim = $("#scrim");
  clearTimeout(scrimTimer);
  scrim.hidden = false;
  requestAnimationFrame(() => scrim.classList.add("is-open"));

  if (name === "cart") {
    const el = $("#cartDrawer");
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    renderCart();
  }
  if (name === "wishlist") {
    const el = $("#wishlistDrawer");
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
    renderWishlist();
  }
  if (name === "filter") {
    renderFilterOptions();
    const el = $("#filterSheet");
    el.classList.add("is-open");
    el.setAttribute("aria-hidden", "false");
  }
}

function closeAll() {
  activePanel = null;
  document.body.classList.remove("is-locked");
  ["#cartDrawer", "#wishlistDrawer", "#filterSheet", "#productModal"].forEach((sel) => {
    const el = $(sel);
    if (!el) return;
    el.classList.remove("is-open");
    el.setAttribute("aria-hidden", "true");
  });
  const scrim = $("#scrim");
  scrim.classList.remove("is-open");
  clearTimeout(scrimTimer);
  scrimTimer = setTimeout(() => { scrim.hidden = true; }, 240);
}

/* ---------- toast ---------- */

let toastTimer = null;
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("is-show"), 2100);
}

function updateCounts() {
  const c = cartCount();
  const w = state.wishlist.size;
  $$("[data-cart-count]").forEach((el) => {
    el.textContent = c;
    el.dataset.empty = c === 0;
  });
  $$("[data-wish-count]").forEach((el) => {
    el.textContent = w;
    el.dataset.empty = w === 0;
  });
}

/* ---------- events ---------- */

document.addEventListener("click", (e) => {
  const open = e.target.closest("[data-open]");
  if (open) { e.preventDefault(); openPanel(open.dataset.open); return; }

  const close = e.target.closest("[data-close]");
  if (close) { e.preventDefault(); closeAll(); return; }

  const photo = e.target.closest("[data-photo]");
  if (photo) {
    e.preventDefault();
    const main = $("#modalMainPhoto");
    if (main) {
      main.style.objectPosition = photo.dataset.position;
      main.style.transform = `scale(${photo.dataset.zoom})`;
    }
    $$(".modal-thumb").forEach((thumb) => thumb.classList.toggle("is-active", thumb === photo));
    return;
  }

  const product = e.target.closest("[data-open-product]");
  if (product) { e.preventDefault(); openProduct(product.dataset.openProduct); return; }

  const wish = e.target.closest("[data-wish]");
  if (wish) { e.preventDefault(); e.stopPropagation(); toggleWishlist(wish.dataset.wish); return; }

  const add = e.target.closest("[data-add]");
  if (add) { e.preventDefault(); addToCart(add.dataset.add); return; }

  const cat = e.target.closest("[data-cat]");
  if (cat) {
    state.category = cat.dataset.cat;
    renderCategories();
    renderGrid();
    $("#feed").scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  const budget = e.target.closest("[data-budget]");
  if (budget) {
    const v = budget.dataset.budget;
    state.budget = state.budget === v ? null : v;
    renderGrid();
    $("#feed").scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  const collection = e.target.closest("[data-collection]");
  if (collection) {
    e.preventDefault();
    applyCollection(collection.dataset.collection);
    return;
  }

  const brand = e.target.closest("[data-brand]");
  if (brand) {
    e.preventDefault();
    state.brand = brand.dataset.brand;
    renderBrands();
    renderGrid();
    $("#feed").scrollIntoView({ behavior: "smooth", block: "start" });
    return;
  }

  const clear = e.target.closest("[data-clear]");
  if (clear) {
    const type = clear.dataset.clear;
    if (type === "all") resetFilters();
    if (type === "category") { state.category = "visos"; renderCategories(); }
    if (type === "condition") state.condition = "visos";
    if (type === "brand") { state.brand = "visos"; renderBrands(); }
    if (type === "budget") state.budget = null;
    if (type === "price") state.maxPrice = null;
    if (type === "search") {
      state.search = "";
      $("#searchInput").value = "";
      $("#searchClear").hidden = true;
    }
    if (type !== "all") renderGrid();
    return;
  }

  const cartAction = e.target.closest("[data-cart]");
  if (cartAction) {
    const { cart: action, id } = cartAction.dataset;
    if (action === "inc") changeQty(id, 1);
    if (action === "dec") changeQty(id, -1);
    if (action === "remove") removeFromCart(id);
    return;
  }

  const filterCat = e.target.closest("[data-filter-cat]");
  if (filterCat) {
    state.category = filterCat.dataset.filterCat;
    renderFilterOptions();
    renderCategories();
    renderGrid();
    return;
  }
  const filterCond = e.target.closest("[data-filter-cond]");
  if (filterCond) {
    state.condition = filterCond.dataset.filterCond;
    renderFilterOptions();
    renderGrid();
    return;
  }
  const filterPrice = e.target.closest("[data-filter-price]");
  if (filterPrice) {
    state.maxPrice = filterPrice.dataset.filterPrice === "" ? null : Number(filterPrice.dataset.filterPrice);
    renderFilterOptions();
    renderGrid();
    return;
  }

  if (e.target.id === "checkoutBtn") toast("Prototipe mokėjimai neveikia. Tai vizualinė demonstracija.");
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && activePanel) closeAll();
});

$("#scrim").addEventListener("click", closeAll);
$("#productModal").addEventListener("click", (e) => { if (e.target.id === "productModal") closeAll(); });
$("#filterBtn").addEventListener("click", () => openPanel("filter"));
$("#applyFilters").addEventListener("click", closeAll);
$("#resetFilters").addEventListener("click", () => { resetFilters(); renderFilterOptions(); });

$("#sortSelect").addEventListener("change", (e) => { state.sort = e.target.value; renderGrid(); });

$("#searchInput").addEventListener("input", (e) => {
  state.search = e.target.value;
  $("#searchClear").hidden = !state.search;
  renderGrid();
});

$("#searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  $("#feed").scrollIntoView({ behavior: "smooth", block: "start" });
});

$("#searchClear").addEventListener("click", () => {
  state.search = "";
  $("#searchInput").value = "";
  $("#searchClear").hidden = true;
  renderGrid();
  $("#searchInput").focus();
});

$("#navSearch").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
  setTimeout(() => $("#searchInput").focus(), 250);
});

/* ---------- init ---------- */

renderCategories();
renderOfferChips();
renderCollections();
renderBrands();
renderGrid();
renderCart();
renderWishlist();
renderFilterOptions();
updateCounts();
