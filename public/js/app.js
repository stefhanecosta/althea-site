/* =========================================================
   ALTHÉA — LÓGICA DO SITE
   Catálogo, filtros, busca, favoritos, carrinho (localStorage)
   e finalização pelo WhatsApp.
   Os dados ficam em js/produtos.js.
   A imagem de capa do hero fica direto no index.html.
   ========================================================= */

(function () {
  "use strict";

  /* ---------- Utilidades ---------- */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const currencyFormatter = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const formatPrice = (v) => (typeof v === "number" ? currencyFormatter.format(v) : "Consulte");

  const escapeHtml = (txt = "") =>
    String(txt).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const normalizeText = (txt = "") => txt.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

  const getProductById = (id) => PRODUCTS.find((p) => p.id === id);
  const getCategoryById = (id) => CATEGORIES.find((c) => c.id === id);

  const buildWhatsAppLink = (message) =>
    `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(message)}`;

  const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ICONS = {
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-9-9.4C2 7 4.4 4.5 7.3 4.5c2 0 3.4 1.1 4.7 2.8 1.3-1.7 2.7-2.8 4.7-2.8 2.9 0 5.3 2.5 4.3 6.1-1.5 4.8-9 9.4-9 9.4Z"/></svg>',
    minus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
  };

  /* ---------- Armazenamento (localStorage com proteção) ---------- */
  const storage = {
    read(key, defaultValue) {
      try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : defaultValue;
      } catch (e) {
        return defaultValue;
      }
    },
    save(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        /* armazenamento indisponível: o carrinho funciona só nesta visita */
      }
    },
  };

  const CART_STORAGE_KEY = "althea_carrinho_v1";
  const FAVORITES_STORAGE_KEY = "althea_favoritos_v1";

  /* =========================================================
     ESTADO
     ========================================================= */
  const state = {
    filter: "all", // "all" | id da categoria | "favorites"
    // carrinho guarda só id e quantidade; nome e preço vêm sempre do catálogo
    cart: storage
      .read(CART_STORAGE_KEY, [])
      .filter((item) => item && getProductById(item.id) && Number(item.quantity ?? item.qtd) > 0)
      .map((item) => ({ id: item.id, quantity: Math.min(99, Math.floor(item.quantity ?? item.qtd)) })),
    favorites: storage.read(FAVORITES_STORAGE_KEY, []).filter((id) => getProductById(id)),
  };

  /* =========================================================
     CONTEÚDO A PARTIR DO CONFIG
     ========================================================= */
  function applyConfig() {
    $$("[data-config]").forEach((el) => {
      el.textContent = CONFIG[el.dataset.config] || "";
    });

    if (CONFIG.topBarText) {
      $("#topbar").hidden = false;
      $("#topbarText").textContent = CONFIG.topBarText;
    }

    const contato = buildWhatsAppLink(CONFIG.contactMessage);
    $("#contactWhatsapp").href = contato;
    $("#footerWhatsapp").href = contato;
    $("#contactInstagram").href = CONFIG.instagram;
    $("#footerInstagram").href = CONFIG.instagram;
    $("#year").textContent = new Date().getFullYear();
  }

  /* =========================================================
     CATEGORIES E FILTROS
     ========================================================= */
  function renderCategories() {
    $("#categoriesList").innerHTML = CATEGORIES.map(
      (c) => `
      <li>
        <button class="category" type="button" data-category="${c.id}" aria-pressed="false">
          <span class="category-img"><img src="${c.image}" alt="" loading="lazy" /></span>
          <span class="category-name">${escapeHtml(c.name)}</span>
        </button>
      </li>`
    ).join("");

    $("#categoriesList").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-category]");
      if (!btn) return;
      const id = btn.dataset.category;
      setFilter(state.filter === id ? "all" : id);
      $("#products").scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
    });
  }

  function renderFilters() {
    const options = [{ id: "all", name: "Todos" }, ...CATEGORIES, { id: "favorites", name: "Favoritos" }];
    $("#filters").innerHTML = options
      .map((o) => `<button type="button" class="chip" data-filter="${o.id}" aria-pressed="false">${escapeHtml(o.name)}</button>`)
      .join("");

    $("#filters").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter]");
      if (btn) setFilter(btn.dataset.filter);
    });
  }

  function setFilter(filter) {
    state.filter = filter;
    $$("[data-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === filter)));
    $$("[data-category]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.category === filter)));
    renderProducts();
  }

  /* =========================================================
     PRODUCTS
     ========================================================= */
  function installmentText(price) {
    if (!CONFIG.installments?.active || typeof price !== "number") return "";
    const n = CONFIG.installments.count;
    return `ou ${n}x de ${formatPrice(Math.ceil((price / n) * 100) / 100)}`;
  }

  function productCard(p) {
    const favorite = state.favorites.includes(p.id);
    const installment = installmentText(p.price);
    return `
      <li class="card">
        <article class="card-inner">
          <div class="card-media">
            <a href="#produto-${p.id}" data-details="${p.id}" aria-label="Ver detalhes de ${escapeHtml(p.name)}">
              <img src="${p.image}" alt="${escapeHtml(p.name)}${p.contents ? " — " + escapeHtml(p.contents) : ""}" loading="lazy" width="400" height="400" />
            </a>
            ${p.badge ? `<span class="badge">${escapeHtml(p.badge)}</span>` : ""}
            <button type="button" class="fav-btn" data-favorite="${p.id}" aria-pressed="${favorite}"
              aria-label="${favorite ? "Remover dos favoritos" : "Adicionar aos favoritos"}: ${escapeHtml(p.name)}">${ICONS.heart}</button>
          </div>
          <h3 class="card-name"><a href="#produto-${p.id}" data-details="${p.id}">${escapeHtml(p.name)}</a></h3>
          <p class="card-desc">${escapeHtml(p.shortDescription)}</p>
          <button type="button" class="link-btn card-details" data-details="${p.id}">Ver detalhes</button>
          <div class="card-foot">
            <p class="price">${formatPrice(p.price)}${installment ? `<small>${installment}</small>` : ""}</p>
            <button type="button" class="btn btn-dark card-add" data-add-to-cart="${p.id}">Adicionar ao carrinho</button>
          </div>
        </article>
      </li>`;
  }

  function filteredProducts() {
    if (state.filter === "all") return PRODUCTS;
    if (state.filter === "favorites") return PRODUCTS.filter((p) => state.favorites.includes(p.id));
    return PRODUCTS.filter((p) => p.category === state.filter);
  }

  function renderProducts() {
    const list = filteredProducts();
    const grid = $("#productsGrid");
    const status = $("#productsStatus");

    if (!list.length) {
      const msg =
        state.filter === "favorites"
          ? "Você ainda não favoritou nenhum produto. Toque no coração de um produto para salvá-lo aqui."
          : "Ainda não há produtos nesta categoria.";
      grid.innerHTML = `<li class="products-empty"><p>${msg}</p><button class="btn btn-outline" type="button" data-filter-reset>Ver todos os produtos</button></li>`;
      status.textContent = "";
      return;
    }

    grid.innerHTML = list.map(productCard).join("");

    if (state.filter === "all") {
      status.textContent = `${list.length} produtos`;
    } else {
      const name = state.filter === "favorites" ? "Favoritos" : getCategoryById(state.filter)?.name;
      status.textContent = `${list.length} ${list.length === 1 ? "produto" : "produtos"} em ${name}`;
    }
  }

  function bindProductEvents() {
    // delegação: funciona para cards, busca e modal
    document.addEventListener("click", (e) => {
      const add = e.target.closest("[data-add-to-cart]");
      if (add) {
        const quantity = Number(add.dataset.quantity) || 1;
        addToCart(add.dataset.addToCart, quantity);
        if (add.closest(".modal")) closeModal();
        return;
      }

      const detailsButton = e.target.closest("[data-details]");
      if (detailsButton) {
        e.preventDefault();
        openModal(detailsButton.dataset.details, detailsButton);
        return;
      }

      const favorite = e.target.closest("[data-favorite]");
      if (favorite) {
        toggleFavorite(favorite.dataset.favorite);
        return;
      }

      if (e.target.closest("[data-filter-reset]")) setFilter("all");
      if (e.target.closest("[data-open-cart]")) openCart(e.target);
    });
  }

  function toggleFavorite(id) {
    const i = state.favorites.indexOf(id);
    if (i >= 0) state.favorites.splice(i, 1);
    else state.favorites.push(id);
    storage.save(FAVORITES_STORAGE_KEY, state.favorites);

    const active = i < 0;
    const name = getProductById(id).name;
    $$(`[data-favorite="${id}"]`).forEach((b) => {
      b.setAttribute("aria-pressed", String(active));
      b.setAttribute("aria-label", `${active ? "Remover dos favoritos" : "Adicionar aos favoritos"}: ${name}`);
    });
    if (state.filter === "favorites") renderProducts();
    showToast(active ? `${name} salvo nos favoritos` : `${name} removido dos favoritos`);
  }

  /* =========================================================
     CARRINHO
     ========================================================= */
  function saveCart() {
    storage.save(CART_STORAGE_KEY, state.cart);
    renderCart();
  }

  function addToCart(id, quantity = 1) {
    const product = getProductById(id);
    if (!product) return;
    const item = state.cart.find((i) => i.id === id);
    if (item) item.quantity = Math.min(99, item.quantity + quantity);
    else state.cart.push({ id, quantity: Math.min(99, quantity) });
    saveCart();

    const counter = $("#cartCount");
    counter.classList.remove("is-bump");
    void counter.offsetWidth;
    counter.classList.add("is-bump");

    showToast(`${product.name} adicionado ao carrinho`, { text: "Ver carrinho", action: () => openCart() });
  }

  function changeQuantity(id, delta) {
    const item = state.cart.find((i) => i.id === id);
    if (!item) return;
    item.quantity = Math.max(1, Math.min(99, item.quantity + delta));
    saveCart();
  }

  function removeFromCart(id) {
    state.cart = state.cart.filter((i) => i.id !== id);
    saveCart();
    // mantém o foco dentro do carrinho
    const next = $(".cart-item-remove") || $("#cartBody .btn") || $("#cartClose");
    next?.focus();
  }

  function clearCart() {
    if (!state.cart.length) return;
    if (!window.confirm("Deseja remover todos os produtos do carrinho?")) return;
    state.cart = [];
    saveCart();
    $("#cartBody .btn")?.focus();
  }

  const totalItems = () => state.cart.reduce((s, i) => s + i.quantity, 0);
  const itemSubtotal = (i) => {
    const p = getProductById(i.id);
    return typeof p.price === "number" ? p.price * i.quantity : 0;
  };
  const cartSubtotal = () => state.cart.reduce((s, i) => s + itemSubtotal(i), 0);
  const hasUnpricedItems = () => state.cart.some((i) => typeof getProductById(i.id).price !== "number");

  function renderCart() {
    const totalQuantity = totalItems();
    const counter = $("#cartCount");
    counter.textContent = totalQuantity;
    counter.classList.toggle("is-visible", totalQuantity > 0);
    $("#cartToggle").setAttribute("aria-label", `Abrir carrinho (${totalQuantity} ${totalQuantity === 1 ? "item" : "itens"})`);

    const title = $("#cartTitle");
    title.innerHTML = `Meu carrinho${totalQuantity ? `<small>(${totalQuantity})</small>` : ""}`;

    const body = $("#cartBody");
    const footer = $("#cartFoot");

    if (!state.cart.length) {
      footer.hidden = true;
      body.innerHTML = `
        <div class="cart-empty">
          <span class="cart-empty-icon">${ICONS.bag}</span>
          <h3>Seu carrinho está vazio</h3>
          <p>Explore nossos produtos e adicione seus favoritos para montar o pedido.</p>
          <button type="button" class="btn btn-dark" data-explore>Explorar produtos</button>
        </div>`;
      return;
    }

    footer.hidden = false;
    body.innerHTML = `<ul>${state.cart
      .map((i) => {
        const p = getProductById(i.id);
        return `
        <li class="cart-item">
          <img class="cart-item-img" src="${p.image}" alt="${escapeHtml(p.name)}" loading="lazy" />
          <div>
            <div class="cart-item-top">
              <div>
                <p class="cart-item-name">${escapeHtml(p.name)}</p>
                <p class="cart-item-unit">${formatPrice(p.price)} / un.</p>
              </div>
              <button type="button" class="cart-item-remove" data-remove="${p.id}" aria-label="Remover ${escapeHtml(p.name)} do carrinho">${ICONS.trash}</button>
            </div>
            <div class="cart-item-bottom">
              <div class="qty" role="group" aria-label="Quantidade de ${escapeHtml(p.name)}">
                <button type="button" data-quantity="-1" data-id="${p.id}" aria-label="Diminuir quantidade" ${i.quantity <= 1 ? "disabled" : ""}>${ICONS.minus}</button>
                <output aria-live="polite">${i.quantity}</output>
                <button type="button" data-quantity="1" data-id="${p.id}" aria-label="Aumentar quantidade" ${i.quantity >= 99 ? "disabled" : ""}>${ICONS.plus}</button>
              </div>
              <span class="cart-item-subtotal">${typeof p.price === "number" ? formatPrice(itemSubtotal(i)) : "Consulte"}</span>
            </div>
          </div>
        </li>`;
      })
      .join("")}</ul>`;

    $("#cartSubtotal").textContent = formatPrice(cartSubtotal()) + (hasUnpricedItems() ? " + itens a consultar" : "");
  }

  function bindCartEvents() {
    $("#cartBody").addEventListener("click", (e) => {
      const quantityButton = e.target.closest("[data-quantity]");
      if (quantityButton) {
        changeQuantity(quantityButton.dataset.id, Number(quantityButton.dataset.quantity));
        // devolve o foco ao mesmo botão após re-renderizar
        const selector = `[data-quantity="${quantityButton.dataset.quantity}"][data-id="${quantityButton.dataset.id}"]`;
        const next = $(selector, $("#cartBody"));
        (next && !next.disabled ? next : $(`[data-id="${quantityButton.dataset.id}"]:not(:disabled)`, $("#cartBody")))?.focus();
        return;
      }
      const removeButton = e.target.closest("[data-remove]");
      if (removeButton) return removeFromCart(removeButton.dataset.remove);
      if (e.target.closest("[data-explore]")) {
        closeCart();
        setFilter("all");
        $("#products").scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
      }
    });

    $("#cartToggle").addEventListener("click", (e) => openCart(e.currentTarget));
    $("#cartClose").addEventListener("click", closeCart);
    $("#cartOverlay").addEventListener("click", closeCart);
    $("#continueBtn").addEventListener("click", closeCart);
    $("#clearCartBtn").addEventListener("click", clearCart);
    $("#checkoutBtn").addEventListener("click", checkout);
  }

  /* ---------- Abrir / fechar drawer ---------- */
  let previousCartFocus = null;

  function openCart(origin) {
    previousCartFocus = origin instanceof HTMLElement ? origin : document.activeElement;
    closeSearch();
    closeMenu();
    $("#toast").classList.remove("is-visible");
    const overlay = $("#cartOverlay");
    const drawer = $("#cartDrawer");
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add("is-open"));
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");
    document.body.classList.add("is-locked");
    setTimeout(() => $("#cartClose").focus(), 50);
  }

  function closeCart() {
    const overlay = $("#cartOverlay");
    const drawer = $("#cartDrawer");
    if (!drawer.classList.contains("is-open")) return;
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    overlay.classList.remove("is-open");
    setTimeout(() => (overlay.hidden = true), prefersReducedMotion() ? 0 : 350);
    document.body.classList.remove("is-locked");
    previousCartFocus?.focus?.();
  }

  /* ---------- Finalização pelo WhatsApp ---------- */
  function buildOrderMessage() {
    const lines = state.cart.map((i) => {
      const p = getProductById(i.id);
      if (typeof p.price !== "number") return `- ${i.quantity}x ${p.name} — preço a consultar`;
      const unit = formatPrice(p.price);
      const sub = formatPrice(itemSubtotal(i));
      return i.quantity > 1 ? `- ${i.quantity}x ${p.name} — ${unit} cada = ${sub}` : `- ${i.quantity}x ${p.name} — ${sub}`;
    });

    return [
      CONFIG.openingMessage,
      "",
      "Meu pedido:",
      "",
      ...lines,
      "",
      `Subtotal: ${formatPrice(cartSubtotal())}${hasUnpricedItems() ? " (+ items a consultar)" : ""}`,
      "",
      CONFIG.closingMessage,
    ].join("\n");
  }

  function checkout() {
    if (!state.cart.length) {
      showToast("Adicione produtos ao carrinho para finalizar o pedido.");
      return;
    }
    // O carrinho NÃO é limpo: o cliente pode não enviar a mensagem.
    window.open(buildWhatsAppLink(buildOrderMessage()), "_blank", "noopener");
  }

  /* =========================================================
     MODAL DE DETALHES
     ========================================================= */
  let previousModalFocus = null;

  function openModal(id, origin) {
    const p = getProductById(id);
    if (!p) return;
    previousModalFocus = origin || document.activeElement;
    closeSearch();

    const category = getCategoryById(p.category);
    const installment = installmentText(p.price);
    $("#modalContent").innerHTML = `
      <div class="detail">
        <div class="detail-media"><img src="${p.image}" alt="${escapeHtml(p.name)}" /></div>
        <div class="detail-info">
          ${category ? `<p class="detail-cat">${escapeHtml(category.name)}</p>` : ""}
          <h2 class="detail-name" id="modalTitle">${escapeHtml(p.name)}</h2>
          <p class="detail-price">${formatPrice(p.price)}${installment ? `<small>${installment}</small>` : ""}</p>
          <p class="detail-desc">${escapeHtml(p.description || p.shortDescription)}</p>
          ${p.contents ? `<div class="detail-spec"><span>Conteúdo</span><strong>${escapeHtml(p.contents)}</strong></div>` : ""}
          ${category ? `<div class="detail-spec"><span>Categoria</span><strong>${escapeHtml(category.name)}</strong></div>` : ""}
          <div class="detail-actions">
            <div class="qty" role="group" aria-label="Quantidade">
              <button type="button" data-modal-quantity="-1" aria-label="Diminuir quantidade" disabled>${ICONS.minus}</button>
              <output id="modalQtd" aria-live="polite">1</output>
              <button type="button" data-modal-quantity="1" aria-label="Aumentar quantidade">${ICONS.plus}</button>
            </div>
            <button type="button" class="btn btn-dark btn-lg" data-add-to-cart="${p.id}" data-quantity="1">Adicionar ao carrinho</button>
          </div>
        </div>
      </div>`;

    const modal = $("#productModal");
    modal.hidden = false;
    document.body.classList.add("is-locked");
    $(".modal-close", modal).focus();
  }

  function closeModal() {
    const modal = $("#productModal");
    if (modal.hidden) return;
    modal.hidden = true;
    if (!$("#cartDrawer").classList.contains("is-open")) document.body.classList.remove("is-locked");
    previousModalFocus?.focus?.();
  }

  function bindModalEvents() {
    const modal = $("#productModal");
    modal.addEventListener("click", (e) => {
      if (e.target.closest("[data-close-modal]")) return closeModal();
      const b = e.target.closest("[data-modal-quantity]");
      if (!b) return;
      const out = $("#modalQtd");
      const quantity = Math.max(1, Math.min(99, Number(out.textContent) + Number(b.dataset.modalQuantity)));
      out.textContent = quantity;
      $("[data-modal-quantity='-1']", modal).disabled = quantity <= 1;
      $("[data-modal-quantity='1']", modal).disabled = quantity >= 99;
      $("[data-add-to-cart]", modal).dataset.quantity = quantity;
    });
  }

  /* =========================================================
     BUSCA
     ========================================================= */
  function openSearch() {
    closeMenu();
    $("#searchPanel").hidden = false;
    $("#searchToggle").setAttribute("aria-expanded", "true");
    $("#searchInput").focus();
  }

  function closeSearch() {
    if ($("#searchPanel").hidden) return;
    $("#searchPanel").hidden = true;
    $("#searchToggle").setAttribute("aria-expanded", "false");
  }

  function searchProducts(term) {
    const t = normalizeText(term.trim());
    const list = $("#searchResults");
    if (!t) {
      list.innerHTML = "";
      return;
    }
    const results = PRODUCTS.filter((p) => {
      const category = getCategoryById(p.category)?.name || "";
      return normalizeText(`${p.name} ${category} ${p.shortDescription} ${p.contents || ""}`).includes(t);
    });

    list.innerHTML = results.length
      ? results
          .map(
            (p) => `
          <li role="option">
            <button type="button" class="search-item" data-details="${p.id}">
              <img src="${p.image}" alt="" loading="lazy" />
              <span><strong>${escapeHtml(p.name)}</strong><span>${escapeHtml(getCategoryById(p.category)?.name || "")} · ${formatPrice(p.price)}</span></span>
            </button>
          </li>`
          )
          .join("")
      : `<li class="search-empty">Nenhum produto encontrado para “${escapeHtml(term.trim())}”.</li>`;
  }

  function bindSearchEvents() {
    $("#searchToggle").addEventListener("click", () => ($("#searchPanel").hidden ? openSearch() : closeSearch()));
    $("#searchClose").addEventListener("click", () => {
      closeSearch();
      $("#searchToggle").focus();
    });
    $("#searchInput").addEventListener("input", (e) => searchProducts(e.target.value));
    $("#searchInput").addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        $(".search-item")?.focus();
      }
    });
    $("#searchResults").addEventListener("keydown", (e) => {
      const items = $$(".search-item");
      const i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown" && i < items.length - 1) { e.preventDefault(); items[i + 1].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); (i > 0 ? items[i - 1] : $("#searchInput")).focus(); }
    });
  }

  /* =========================================================
     HEADER, MENU E NAVEGAÇÃO
     ========================================================= */
  function openMenu() {
    $("#nav").classList.add("is-open");
    $("#menuToggle").setAttribute("aria-expanded", "true");
    $("#menuToggle").setAttribute("aria-label", "Fechar menu");
  }
  function closeMenu() {
    $("#nav").classList.remove("is-open");
    $("#menuToggle").setAttribute("aria-expanded", "false");
    $("#menuToggle").setAttribute("aria-label", "Abrir menu");
  }

  function bindHeaderEvents() {
    $("#menuToggle").addEventListener("click", () => {
      closeSearch();
      $("#nav").classList.contains("is-open") ? closeMenu() : openMenu();
    });
    $$(".nav-link").forEach((a) => a.addEventListener("click", closeMenu));

    // sombra discreta ao rolar
    const header = $("#header");
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // destaca a seção atual no menu
    const links = $$(".nav-link");
    const sections = links.map((a) => $(a.getAttribute("href"))).filter(Boolean);
    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver(
        (entradas) => {
          entradas.forEach((en) => {
            if (!en.isIntersecting) return;
            links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${en.target.id}`));
          });
        },
        { rootMargin: "-45% 0px -50% 0px" }
      );
      sections.forEach((s) => obs.observe(s));
    }

    // fecha painéis ao clicar fora
    document.addEventListener("click", (e) => {
      if (!e.target.closest("#header")) {
        closeSearch();
        closeMenu();
      }
    });

    // tecla Esc
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (!$("#productModal").hidden) return closeModal();
      if ($("#cartDrawer").classList.contains("is-open")) return closeCart();
      if (!$("#searchPanel").hidden) { closeSearch(); $("#searchToggle").focus(); return; }
      closeMenu();
    });

    // mantém o foco do teclado dentro do carrinho/modal abertos
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const modalOpen = !$("#productModal").hidden;
      const container = modalOpen ? $(".modal-panel") : $("#cartDrawer").classList.contains("is-open") ? $("#cartDrawer") : null;
      if (!container) return;
      const focusableElements = $$("button:not(:disabled), a[href], input, [tabindex]:not([tabindex='-1'])", container).filter(
        (el) => el.offsetParent !== null
      );
      if (!focusableElements.length) return;
      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* =========================================================
     TOAST (confirmação discreta)
     ========================================================= */
  let toastTimeout;
  function showToast(text, button) {
    const toast = $("#toast");
    toast.innerHTML = `<span>${escapeHtml(text)}</span>`;
    if (button) {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = button.text;
      b.addEventListener("click", () => {
        toast.classList.remove("is-visible");
        button.action();
      });
      toast.appendChild(b);
    }
    toast.classList.add("is-visible");
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toast.classList.remove("is-visible"), 3200);
  }

  /* ---------- Sincroniza carrinho entre abas abertas ---------- */
  window.addEventListener("storage", (e) => {
    if (e.key === CART_STORAGE_KEY) {
      state.cart = storage.read(CART_STORAGE_KEY, []).filter((i) => getProductById(i.id)).map((i) => ({ id: i.id, quantity: i.quantity ?? i.qtd }));
      renderCart();
    }
  });

  /* =========================================================
     INICIALIZAÇÃO
     ========================================================= */
  applyConfig();
  renderCategories();
  renderFilters();
  setFilter("all");
  renderCart();
  bindProductEvents();
  bindCartEvents();
  bindModalEvents();
  bindSearchEvents();
  bindHeaderEvents();
})();
