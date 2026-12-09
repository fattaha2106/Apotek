(() => {
  "use strict";

  const CART_KEY = "anugerahHusadaCart";
  const ORDER_KEY = "anugerahHusadaLastOrder";
  const SHIPPING_FEE = 15000;
  const PRODUCTS = {
    "amoxicillin": { name: "Amoxicillin", price: 15000, image: "gambar/produk/obat_antibiotik/amoxicillin.jpg" },
    "azithromycin": { name: "Azithromycin", price: 50000, image: "gambar/produk/obat_antibiotik/azithromycin.jpg" },
    "cefadroxil": { name: "Cefadroxil", price: 25000, image: "gambar/produk/obat_antibiotik/cefadroxil.jpg" },
    "ciprofloxacin": { name: "Ciprofloxacin", price: 20000, image: "gambar/produk/obat_antibiotik/ciprofloxacin.jpg" },
    "betadine": { name: "Betadine", price: 15000, image: "gambar/produk/obat_antiseptik/betadine.jpg" },
    "alkohol-70": { name: "Alkohol 70%", price: 15000, image: "gambar/produk/obat_antiseptik/alkohol-70.jpg" },
    "calaminelotion": { name: "Calaminelotion", price: 25000, image: "gambar/produk/obat_antiseptik/calaminelotion.jpg" },
    "salep-gentamicin": { name: "Salep Gentamicin", price: 15000, image: "gambar/produk/obat_antiseptik/salepgentamicin.jpg" },
    "herbakof": { name: "Herbakof", price: 20000, image: "gambar/produk/obat_batuk/herbakof.jpg" },
    "komix": { name: "Komix", price: 2000, image: "gambar/produk/obat_batuk/komix.jpg" },
    "obh-combi": { name: "Obh Combi", price: 25000, image: "gambar/produk/obat_batuk/obhcombi.jpg" },
    "ob-herbal": { name: "Ob herbal", price: 20000, image: "gambar/produk/obat_batuk/obherbal.jpg" },
    "oralit": { name: "Oralit", price: 2000, image: "gambar/produk/obat_pencernaan/oralit.jpg" },
    "attapulgite": { name: "Attapulgite", price: 10000, image: "gambar/produk/obat_pencernaan/attapulgite.jpg" },
    "loperamide": { name: "Loperamide", price: 10000, image: "gambar/produk/obat_pencernaan/loperamide.jpg" },
    "asam-mefenamat": { name: "Asam Mefenamat", price: 10000, image: "gambar/produk/obat_pereda_nyeri/asammefenamat.jpg" },
    "ibuprofen": { name: "Ibuprofen", price: 10000, image: "gambar/produk/obat_pereda_nyeri/ibuprofen.jpg" },
    "natrium": { name: "Natrium", price: 10000, image: "gambar/produk/obat_pereda_nyeri/natrium.jpg" },
    "panadol": { name: "Panadol", price: 10000, image: "gambar/produk/obat_pereda_nyeri/panadol.jpg" },
    "vitamin-a": { name: "Vitamin A", price: 10000, image: "gambar/produk/vitamin/vitamina.jpg" },
    "vitamin-b": { name: "Vitamin B", price: 10000, image: "gambar/produk/vitamin/vitaminb.jpg" },
    "vitamin-b1": { name: "Vitamin B1", price: 15000, image: "gambar/produk/vitamin/vitaminb1.jpg" },
    "vitamin-c": { name: "Vitamin C", price: 10000, image: "gambar/produk/vitamin/vitaminc.jpg" },
  };

  const memoryStorage = {};
  const storage = getStorage();
  let feedbackTimer;

  function getStorage() {
    for (const storageName of ["localStorage", "sessionStorage"]) {
      try {
        const candidate = window[storageName];
        const testKey = "__ah_storage_test__";
        candidate.setItem(testKey, "1");
        candidate.removeItem(testKey);
        return candidate;
      } catch (error) {
        // Try the next browser storage option.
      }
    }
    return {
      getItem(key) { return Object.prototype.hasOwnProperty.call(memoryStorage, key) ? memoryStorage[key] : null; },
      setItem(key, value) { memoryStorage[key] = String(value); },
      removeItem(key) { delete memoryStorage[key]; },
    };
  }

  function readCart() {
    try {
      const saved = JSON.parse(storage.getItem(CART_KEY) || "[]");
      if (!Array.isArray(saved)) return [];
      return saved
        .filter((item) => item && PRODUCTS[item.id])
        .map((item) => ({
          id: item.id,
          ...PRODUCTS[item.id],
          quantity: Math.max(1, Math.min(99, Number.parseInt(item.quantity, 10) || 1)),
        }));
    } catch (error) {
      return [];
    }
  }

  function saveCart(cart) {
    storage.setItem(CART_KEY, JSON.stringify(cart.map(({ id, quantity }) => ({ id, quantity }))));
  }

  function formatRupiah(amount) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);
  }

  function totals(cart) {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = count > 0 ? SHIPPING_FEE : 0;
    return { count, subtotal, shipping, total: subtotal + shipping };
  }

  function addToCart(id) {
    if (!PRODUCTS[id]) return null;
    const cart = readCart();
    const existing = cart.find((item) => item.id === id);
    if (existing) {
      existing.quantity = Math.min(99, existing.quantity + 1);
    } else {
      cart.push({ id, ...PRODUCTS[id], quantity: 1 });
    }
    saveCart(cart);
    return PRODUCTS[id];
  }

  function showFeedback(product) {
    let feedback = document.getElementById("cart-feedback");
    if (!feedback) {
      feedback = document.createElement("div");
      feedback.id = "cart-feedback";
      feedback.className = "cart-feedback";
      feedback.setAttribute("role", "status");
      feedback.setAttribute("aria-live", "polite");
      document.body.append(feedback);
    }

    feedback.replaceChildren();
    feedback.append(document.createTextNode(
      product.name + " ditambahkan ke keranjang. Total " + totals(readCart()).count + " barang. "
    ));
    const link = document.createElement("a");
    link.href = "keranjang.html";
    link.textContent = "Buka keranjang";
    feedback.append(link);
    feedback.hidden = false;

    window.clearTimeout(feedbackTimer);
    feedbackTimer = window.setTimeout(() => { feedback.hidden = true; }, 4000);
  }

  function renderCart() {
    const tbody = document.getElementById("cart-items");
    if (!tbody) return;

    const cart = readCart();
    const summary = totals(cart);
    tbody.replaceChildren();

    if (cart.length === 0) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 4;
      cell.align = "center";
      cell.textContent = "Keranjang masih kosong. Silakan pilih produk terlebih dahulu.";
      row.append(cell);
      tbody.append(row);
    } else {
      cart.forEach((item) => {
        const row = document.createElement("tr");
        const productCell = document.createElement("td");
        const image = document.createElement("img");
        image.src = item.image;
        image.alt = "Foto produk " + item.name;
        image.width = 64;
        image.style.verticalAlign = "middle";

        const name = document.createElement("strong");
        name.textContent = item.name;
        productCell.append(image, document.createTextNode(" "), name);

        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "cart-remove";
        remove.dataset.cartAction = "remove";
        remove.dataset.productId = item.id;
        remove.textContent = "Hapus";
        productCell.append(document.createElement("br"), remove);

        const priceCell = document.createElement("td");
        priceCell.align = "center";
        priceCell.textContent = formatRupiah(item.price);

        const quantityCell = document.createElement("td");
        quantityCell.align = "center";
        const controls = document.createElement("div");
        controls.className = "cart-quantity";

        const decrease = document.createElement("button");
        decrease.type = "button";
        decrease.dataset.cartAction = "decrease";
        decrease.dataset.productId = item.id;
        decrease.textContent = "−";

        const input = document.createElement("input");
        input.type = "number";
        input.min = "1";
        input.max = "99";
        input.value = String(item.quantity);
        input.dataset.cartQuantity = item.id;
        input.setAttribute("aria-label", "Jumlah " + item.name);

        const increase = document.createElement("button");
        increase.type = "button";
        increase.dataset.cartAction = "increase";
        increase.dataset.productId = item.id;
        increase.textContent = "+";

        controls.append(decrease, input, increase);
        quantityCell.append(controls);

        const subtotalCell = document.createElement("td");
        subtotalCell.align = "right";
        subtotalCell.textContent = formatRupiah(item.price * item.quantity);
        row.append(productCell, priceCell, quantityCell, subtotalCell);
        tbody.append(row);
      });
    }

    setText("cart-count", String(summary.count));
    setText("cart-subtotal", formatRupiah(summary.subtotal));
    setText("cart-shipping", formatRupiah(summary.shipping));
    setText("cart-total", formatRupiah(summary.total));

    const checkoutLink = document.getElementById("checkout-link");
    if (checkoutLink) {
      checkoutLink.setAttribute("aria-disabled", cart.length ? "false" : "true");
      checkoutLink.tabIndex = cart.length ? 0 : -1;
    }
  }

  function renderCheckout() {
    const tbody = document.getElementById("checkout-items");
    if (!tbody) return;

    const cart = readCart();
    const summary = totals(cart);
    tbody.replaceChildren();

    if (cart.length === 0) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 2;
      cell.textContent = "Keranjang masih kosong.";
      row.append(cell);
      tbody.append(row);
    } else {
      cart.forEach((item) => {
        const row = document.createElement("tr");
        const itemCell = document.createElement("td");
        itemCell.textContent = item.name + " × " + item.quantity;
        const subtotalCell = document.createElement("td");
        subtotalCell.align = "right";
        subtotalCell.textContent = formatRupiah(item.price * item.quantity);
        row.append(itemCell, subtotalCell);
        tbody.append(row);
      });
    }

    setText("checkout-subtotal", formatRupiah(summary.subtotal));
    setText("checkout-shipping", formatRupiah(summary.shipping));
    setText("checkout-total", formatRupiah(summary.total));

    const submit = document.getElementById("submit-order");
    if (submit) submit.disabled = cart.length === 0;
  }

  function renderOrderConfirmation() {
    const message = document.getElementById("order-message");
    if (!message) return;

    let order = null;
    try {
      order = JSON.parse(window.sessionStorage.getItem(ORDER_KEY) || "null");
    } catch (error) {
      order = null;
    }

    const title = document.getElementById("order-title");
    const summary = document.getElementById("order-summary");
    const icon = document.getElementById("order-icon");
    if (order) {
      title.textContent = "Pesanan Berhasil";
      if (icon) icon.textContent = "✓";
      message.textContent = "Terima kasih, " + order.name + ". Pesanan Anda telah dicatat.";
      summary.textContent =
        "Nomor pesanan " + order.number + " · " + order.count + " barang · " +
        formatRupiah(order.total) + " · " + order.payment;
    } else {
      title.textContent = "Belum Ada Pesanan";
      if (icon) icon.textContent = "ⓘ";
      message.textContent = "Silakan pilih produk dan selesaikan checkout terlebih dahulu.";
      summary.textContent = "";
    }
  }

  function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
  }

  document.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add-product]");
    if (addButton) {
      const product = addToCart(addButton.dataset.addProduct);
      if (product) showFeedback(product);
      return;
    }

    const actionButton = event.target.closest("[data-cart-action]");
    if (actionButton) {
      const cart = readCart();
      const item = cart.find((entry) => entry.id === actionButton.dataset.productId);
      if (!item) return;

      if (actionButton.dataset.cartAction === "remove") {
        saveCart(cart.filter((entry) => entry.id !== item.id));
      } else if (actionButton.dataset.cartAction === "increase") {
        item.quantity = Math.min(99, item.quantity + 1);
        saveCart(cart);
      } else if (actionButton.dataset.cartAction === "decrease") {
        item.quantity = Math.max(1, item.quantity - 1);
        saveCart(cart);
      }
      renderCart();
    }

    if (event.target.closest("#checkout-link") &&
        event.target.closest("#checkout-link").getAttribute("aria-disabled") === "true") {
      event.preventDefault();
    }
  });

  document.addEventListener("change", (event) => {
    const input = event.target.closest("[data-cart-quantity]");
    if (!input) return;

    const cart = readCart();
    const item = cart.find((entry) => entry.id === input.dataset.cartQuantity);
    if (!item) return;
    item.quantity = Math.max(1, Math.min(99, Number.parseInt(input.value, 10) || 1));
    saveCart(cart);
    renderCart();
  });

  document.addEventListener("submit", (event) => {
    const form = event.target.closest("#checkout-form");
    if (!form) return;
    event.preventDefault();

    const cart = readCart();
    if (cart.length === 0) {
      window.location.href = "keranjang.html";
      return;
    }

    const details = new FormData(form);
    const summary = totals(cart);
    const order = {
      number: "AH-" + Date.now().toString().slice(-8),
      name: String(details.get("nama") || "").trim(),
      payment: String(details.get("pembayaran") || ""),
      count: summary.count,
      total: summary.total,
    };

    try {
      window.sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
    } catch (error) {
      // Continue to the confirmation page if session storage is unavailable.
    }
    saveCart([]);
    window.location.href = "pesanan-selesai.html";
  });

  renderCart();
  renderCheckout();
  renderOrderConfirmation();
})();