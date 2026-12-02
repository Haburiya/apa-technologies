/* ==========================================================
   APA Technologies: shop page script (shop.js)
   Works with Shop.html. Features:
   add to cart, cart drawer, quantity buttons, total, saved cart,
   search, sort, order by WhatsApp or phone call.
   ========================================================== */
(function () {
  "use strict";

  /* ---------- SETTINGS (edit these) ---------- */
  var WHATSAPP_NUMBER = "233542558391";  /* country code first, no + or spaces */
  var CALL_NUMBER = "0542558391";
  var CURRENCY = "$";
  var CART_KEY = "apa-cart-v2";

  /* ---------- Small helpers ---------- */
  function $(selector, root) { return (root || document).querySelector(selector); }
  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }
  function money(n) {
    return CURRENCY + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- Page elements ---------- */
  var cartBtn = $("#cart-btn");
  var cartCount = $("#cart-count");
  var drawer = $("#drawer");
  var overlay = $("#overlay");
  var closeBtn = $("#close-cart");
  var listEl = $("#cart-items");
  var totalEl = $("#cart-total");
  var orderBtn = $("#order-btn");
  var callBtn = $("#call-btn");
  var clearBtn = $("#clear-btn");
  var toastEl = $("#toast");
  var searchEl = $("#search");
  var sortEl = $("#sort");
  var noResults = $("#no-results");

  /* ---------- 1. Read the products from the page ---------- */
  var products = {};

  $$(".card[data-id]").forEach(function (card, index) {
    var id = card.getAttribute("data-id");
    var name = card.getAttribute("data-name") || id;
    var price = parseFloat(card.getAttribute("data-price")) || 0;
    var category = card.getAttribute("data-category") || "";
    var desc = $(".desc", card);

    card.setAttribute("data-pos", index);
    card.setAttribute("data-search",
      (name + " " + category + " " + (desc ? desc.textContent : "")).toLowerCase());

    var priceEl = $(".price", card);
    if (priceEl) priceEl.textContent = money(price);

    var btn = $(".add-btn", card);
    if (btn) btn.setAttribute("data-add", id);

    products[id] = { id: id, name: name, price: price, card: card };
  });

  /* The picture that loaded for a product (used as the cart thumbnail) */
  function productImage(card) {
    var imgs = $$(".img-slot img", card);
    for (var i = 0; i < imgs.length; i++) {
      if (imgs[i].complete && imgs[i].naturalWidth > 0) return imgs[i].getAttribute("src");
    }
    return "";
  }

  /* ---------- 2. Cart storage (kept in the browser) ---------- */
  function loadCart() {
    try {
      var raw = JSON.parse(localStorage.getItem(CART_KEY)) || {};
      var clean = {};
      Object.keys(raw).forEach(function (id) {
        var item = raw[id];
        if (item && typeof item.price === "number" && item.qty > 0) clean[id] = item;
      });
      return clean;
    } catch (e) {
      return {};
    }
  }
  function saveCart() {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* storage blocked */ }
  }
  var cart = loadCart();

  /* ---------- 3. Draw the cart ---------- */
  function renderCart() {
    var ids = Object.keys(cart);
    var count = 0, total = 0, html = "";

    ids.forEach(function (id) {
      var item = cart[id];
      count += item.qty;
      total += item.qty * item.price;
      html +=
        '<li class="drawer-item">' +
          (item.image
            ? '<img src="' + esc(item.image) + '" alt="">'
            : '<div class="thumb-empty"></div>') +
          '<div class="di-info"><strong>' + esc(item.name) + '</strong>' +
            '<span>' + money(item.price) + '</span></div>' +
          '<div class="qty">' +
            '<button type="button" data-dec="' + esc(id) + '" aria-label="Decrease quantity">&minus;</button>' +
            '<span>' + item.qty + '</span>' +
            '<button type="button" data-inc="' + esc(id) + '" aria-label="Increase quantity">+</button>' +
          '</div>' +
          '<button type="button" class="remove" data-remove="' + esc(id) + '" aria-label="Remove ' + esc(item.name) + '">&times;</button>' +
        '</li>';
    });

    listEl.innerHTML = html || '<li class="drawer-empty">Your cart is empty.</li>';
    totalEl.textContent = money(total);
    cartCount.textContent = count;
    orderBtn.disabled = ids.length === 0;
    clearBtn.disabled = ids.length === 0;
  }

  /* ---------- 4. Open, close and toast ---------- */
  function openCart() {
    document.body.classList.add("cart-open", "no-scroll");
    drawer.setAttribute("aria-hidden", "false");
    closeBtn.focus();
  }
  function closeCart() {
    document.body.classList.remove("cart-open", "no-scroll");
    drawer.setAttribute("aria-hidden", "true");
    cartBtn.focus();
  }

  var toastTimer;
  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 1800);
  }

  /* ---------- 5. Cart actions ---------- */
  function addToCart(id) {
    var product = products[id];
    if (!product) return;
    if (cart[id]) {
      cart[id].qty += 1;
    } else {
      cart[id] = {
        name: product.name,
        price: product.price,
        qty: 1,
        image: productImage(product.card)
      };
    }
    saveCart();
    renderCart();
    toast(product.name + " added to cart");
  }

  function changeQty(id, change) {
    if (!cart[id]) return;
    cart[id].qty += change;
    if (cart[id].qty <= 0) delete cart[id];
    saveCart();
    renderCart();
  }

  function sendOrder() {
    var ids = Object.keys(cart);
    if (!ids.length) return;

    var total = 0;
    var lines = ids.map(function (id) {
      var item = cart[id];
      total += item.qty * item.price;
      return "- " + item.qty + " x " + item.name + " (" + money(item.price) + " each)";
    });
    var message = "Hello APA Tech Consult, I would like to order:\n" +
      lines.join("\n") + "\n\nTotal: " + money(total);

    window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message), "_blank");
  }

  /* ---------- 6. Clicks ---------- */
  document.addEventListener("click", function (e) {
    var target = e.target;

    /* Add to cart buttons */
    var add = target.closest("[data-add]");
    if (add) {
      addToCart(add.getAttribute("data-add"));

      if (!add.hasAttribute("data-label")) add.setAttribute("data-label", add.textContent);
      add.textContent = "Added ✓";
      add.classList.add("added");
      clearTimeout(add._timer);
      add._timer = setTimeout(function () {
        add.textContent = add.getAttribute("data-label");
        add.classList.remove("added");
      }, 1200);
      return;
    }

    /* Quantity and remove buttons inside the cart */
    var inc = target.closest("[data-inc]");
    if (inc) { changeQty(inc.getAttribute("data-inc"), 1); return; }

    var dec = target.closest("[data-dec]");
    if (dec) { changeQty(dec.getAttribute("data-dec"), -1); return; }

    var remove = target.closest("[data-remove]");
    if (remove) {
      delete cart[remove.getAttribute("data-remove")];
      saveCart();
      renderCart();
      return;
    }

    /* Open and close the drawer */
    if (target.closest("#cart-btn")) { openCart(); return; }
    if (target.closest("#close-cart") || target === overlay) { closeCart(); return; }

    /* Footer buttons */
    if (target.closest("#clear-btn")) { cart = {}; saveCart(); renderCart(); return; }
    if (target.closest("#order-btn")) { sendOrder(); return; }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.body.classList.contains("cart-open")) closeCart();
  });

  /* Keep the cart in step if it changes in another tab */
  window.addEventListener("storage", function (e) {
    if (e.key === CART_KEY) {
      cart = loadCart();
      renderCart();
    }
  });

  /* ---------- 7. Search and sort ---------- */
  function applyFilters() {
    var term = searchEl.value.trim().toLowerCase();
    var mode = sortEl.value;
    var shown = 0;

    $$("main .grid").forEach(function (grid) {
      var cards = $$(".card[data-id]", grid);

      cards.sort(function (a, b) {
        if (mode === "low")  return a.getAttribute("data-price") - b.getAttribute("data-price");
        if (mode === "high") return b.getAttribute("data-price") - a.getAttribute("data-price");
        if (mode === "name") return a.getAttribute("data-name").localeCompare(b.getAttribute("data-name"));
        return a.getAttribute("data-pos") - b.getAttribute("data-pos");
      });

      var visible = 0;
      cards.forEach(function (card) {
        grid.appendChild(card);
        var match = card.getAttribute("data-search").indexOf(term) !== -1;
        card.hidden = !match;
        if (match) visible++;
      });

      /* hide the group heading when nothing in it matches */
      grid.hidden = visible === 0;
      var heading = grid.previousElementSibling;
      if (heading && heading.classList.contains("group-title")) heading.hidden = visible === 0;

      shown += visible;
    });

    noResults.hidden = shown !== 0;
  }

  searchEl.addEventListener("input", applyFilters);
  sortEl.addEventListener("change", applyFilters);

  /* ---------- 8. Start ---------- */
  callBtn.setAttribute("href", "tel:" + CALL_NUMBER);
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  renderCart();

  /* tells Shop.html the script loaded without errors */
  window.APA_SHOP_READY = true;
})();