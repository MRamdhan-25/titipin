const {
  loadState,
  saveState,
  formatRupiah,
  createId,
  calculateOrderTotal,
  calculateDashboardStats,
} = window.Titipin;

let state = loadState();
let currentFilter = "all";
let searchQuery = "";
let pendingConfirmAction = null;

// DOM Elements
const els = {
  statTotalAll: document.getElementById("stat-total-all"),
  statTotalItems: document.getElementById("stat-total-items"),
  statTotalPaid: document.getElementById("stat-total-paid"),
  statCountPaid: document.getElementById("stat-count-paid"),
  statTotalUnpaid: document.getElementById("stat-total-unpaid"),
  statCountUnpaid: document.getElementById("stat-count-unpaid"),
  statTotalPeople: document.getElementById("stat-total-people"),

  ordersList: document.getElementById("orders-list"),
  paymentLogs: document.getElementById("payment-logs"),
  searchOrders: document.getElementById("search-orders"),
};

function commitAndRender() {
  saveState(state);
  renderDashboard();
  renderOrders();
  renderLogs();
}

/* ==================== RENDERING ==================== */

function renderDashboard() {
  const stats = calculateDashboardStats(state.orders);
  els.statTotalAll.textContent = formatRupiah(stats.totalAll);
  els.statTotalItems.textContent = `${stats.totalItems} item dipesan`;
  els.statTotalPaid.textContent = formatRupiah(stats.totalPaid);
  els.statCountPaid.textContent = `${stats.paidCount} orang lunas`;
  els.statTotalUnpaid.textContent = formatRupiah(stats.totalUnpaid);
  els.statCountUnpaid.textContent = `${stats.unpaidCount} orang belum lunas`;
  els.statTotalPeople.textContent = String(stats.totalPeople);
}

function getFilteredOrders() {
  const q = searchQuery.trim().toLowerCase();
  return state.orders.filter((order) => {
    if (currentFilter === "all" && order.paid) return false;
    if (currentFilter === "paid" && !order.paid) return false;
    if (currentFilter === "unpaid" && order.paid) return false;
    if (!q) return true;

    const matchCustomer = order.customerName.toLowerCase().includes(q);
    const matchItem = order.items.some((item) =>
      item.name.toLowerCase().includes(q)
    );
    return matchCustomer || matchItem;
  });
}

function renderOrders() {
  const filtered = getFilteredOrders();

  if (state.orders.length === 0) {
    els.ordersList.innerHTML = `
      <div class="empty-state">
        <h3 class="empty-state-title">Belum ada pesanan titipan</h3>
        <p class="empty-state-desc">Klik tombol <strong>+ Tambah Pesanan</strong> di atas untuk mulai mencatat pesanan teman atau keluarga.</p>
      </div>
    `;
    return;
  }

  if (filtered.length === 0) {
    els.ordersList.innerHTML = `
      <div class="empty-state">
        <h3 class="empty-state-title">Tidak ada pesanan yang cocok</h3>
        <p class="empty-state-desc">Coba ubah filter status atau kata kunci pencarian.</p>
      </div>
    `;
    return;
  }

  els.ordersList.innerHTML = filtered
    .map((order) => {
      const total = calculateOrderTotal(order.items);
      const statusBadge = order.paid
        ? `<span class="status-badge status-badge--paid">Lunas</span>`
        : `<span class="status-badge status-badge--unpaid">Belum Lunas</span>`;

      const itemsHtml = order.items
        .map((item) => {
          const noteHtml = item.note
            ? `<div class="order-item-note">${escapeHtml(item.note)}</div>`
            : "";
          return `
            <li class="order-item-row">
              <div class="order-item-info">
                <div class="order-item-title">
                  ${escapeHtml(item.name)}
                  <span class="order-item-qty">× ${item.qty}</span>
                </div>
                ${noteHtml}
              </div>
              <div class="order-item-actions">
                ${
                  order.paid
                    ? ""
                    : `<button type="button" class="btn-icon" title="Edit item" aria-label="Edit ${escapeHtml(item.name)}"
                  data-action="edit-item" data-order-id="${order.id}" data-item-id="${item.id}">✎</button>
                <button type="button" class="btn-icon btn-icon--danger" title="Hapus item" aria-label="Hapus ${escapeHtml(item.name)}"
                  data-action="delete-item" data-order-id="${order.id}" data-item-id="${item.id}">🗑</button>`
                }
              </div>
            </li>
          `;
        })
        .join("");

      const priceLinesHtml = order.items
        .map((item) => {
          const subtotal = item.qty * item.price;
          return `
            <div class="price-line">
              <span class="price-line-name">${escapeHtml(item.name)} (${item.qty} × ${formatRupiah(item.price)})</span>
              <span>${formatRupiah(subtotal)}</span>
            </div>
          `;
        })
        .join("");

      return `
        <article class="order-card ${order.paid ? "is-paid" : "is-unpaid"}">
          <div class="order-left">
            <div class="order-customer-row">
              <div class="order-customer-name-wrap">
                <h3 class="order-customer-name">${escapeHtml(order.customerName)}</h3>
                ${statusBadge}
              </div>
              ${
                order.paid
                  ? ""
                  : `<button type="button" class="btn-icon" title="Edit nama pemesan" aria-label="Edit nama ${escapeHtml(order.customerName)}"
                data-action="edit-order" data-order-id="${order.id}">✎</button>`
              }
            </div>

            <ul class="order-items-list">
              ${itemsHtml}
            </ul>

            ${
              order.paid
                ? ""
                : `<button type="button" class="btn btn-secondary btn-sm"
              data-action="add-item" data-order-id="${order.id}">
              + Tambah Item
            </button>`
            }
          </div>

          <div class="order-right">
            <div class="price-breakdown">
              ${priceLinesHtml}
            </div>

            <div class="price-total-row">
              <span class="price-total-label">Total Tagihan</span>
              <strong class="price-total-value">${formatRupiah(total)}</strong>
            </div>

            <div class="payment-controls" role="group" aria-label="Status pembayaran ${escapeHtml(order.customerName)}">
              <button type="button"
                class="btn-pay btn-pay--check ${order.paid ? "is-active" : ""}"
                data-action="set-paid" data-order-id="${order.id}" data-paid="true"
                aria-pressed="${order.paid}">
                <span aria-hidden="true">✓</span> Lunas
              </button>
              <button type="button"
                class="btn-pay btn-pay--cross ${!order.paid ? "is-active" : ""}"
                data-action="set-paid" data-order-id="${order.id}" data-paid="false"
                aria-pressed="${!order.paid}"
                ${order.paid ? "disabled" : ""}>
                <span aria-hidden="true">✕</span> Belum
              </button>
            </div>

            <div class="order-group-footer">
              <button type="button" class="btn-delete-group"
                data-action="delete-order" data-order-id="${order.id}">
                Hapus Pemesan
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderCategories() {
  if (state.categories.length === 0) {
    els.categoriesList.innerHTML = `<p class="panel-subtitle">Belum ada kategori. Klik <strong>+ Kategori</strong> untuk membuat.</p>`;
    return;
  }

  els.categoriesList.innerHTML = state.categories
    .map(
      (cat) => `
      <div class="list-row">
        <div class="list-row-main">
          <div class="list-row-title">${escapeHtml(cat.name)}</div>
        </div>
        <div class="list-row-actions">
          <button type="button" class="btn-icon" title="Edit kategori" aria-label="Edit kategori ${escapeHtml(cat.name)}"
            data-action="edit-category" data-category-id="${cat.id}">✎</button>
          <button type="button" class="btn-icon btn-icon--danger" title="Hapus kategori" aria-label="Hapus kategori ${escapeHtml(cat.name)}"
            data-action="delete-category" data-category-id="${cat.id}">🗑</button>
        </div>
      </div>
    `
    )
    .join("");
}

function renderMenus() {
  if (state.menus.length === 0) {
    els.menusList.innerHTML = `<p class="panel-subtitle">Belum ada menu atau barang tersimpan. Klik <strong>+ Tambah Menu</strong> untuk menambahkan.</p>`;
    return;
  }

  els.menusList.innerHTML = state.menus
    .map((menu) => {
      const category = state.categories.find((c) => c.id === menu.categoryId);
      const catLabel = category ? category.name : "Tanpa Kategori";
      return `
        <div class="list-row">
          <div class="list-row-main">
            <div class="list-row-title">${escapeHtml(menu.name)}</div>
            <div class="list-row-meta">${escapeHtml(catLabel)} · ${formatRupiah(menu.price)}</div>
          </div>
          <div class="list-row-actions">
            <button type="button" class="btn-icon" title="Edit menu" aria-label="Edit ${escapeHtml(menu.name)}"
              data-action="edit-menu" data-menu-id="${menu.id}">✎</button>
            <button type="button" class="btn-icon btn-icon--danger" title="Hapus menu" aria-label="Hapus ${escapeHtml(menu.name)}"
              data-action="delete-menu" data-menu-id="${menu.id}">🗑</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderLogs() {
  const logs = state.logs || [];
  if (logs.length === 0) {
    els.paymentLogs.innerHTML = `<li class="log-empty">Belum ada catatan pembayaran.</li>`;
    return;
  }

  els.paymentLogs.innerHTML = logs
    .map(
      (log) => `
      <li class="log-item">
        <span class="log-item-text">✓ <strong>${escapeHtml(log.customerName)}</strong> melunasi tagihan sebesar <strong>${formatRupiah(log.amount)}</strong></span>
        <span class="log-item-time">${escapeHtml(log.timestamp)}</span>
      </li>
    `
    )
    .join("");
}

/* ==================== HELPERS ==================== */

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function populateMenuSelect(selectEl) {
  const options = ['<option value="">-- Ketik manual di bawah --</option>'];
  for (const menu of state.menus) {
    const cat = state.categories.find((c) => c.id === menu.categoryId);
    const label = cat
      ? `${menu.name} (${cat.name}) — ${formatRupiah(menu.price)}`
      : `${menu.name} — ${formatRupiah(menu.price)}`;
    options.push(`<option value="${menu.id}">${escapeHtml(label)}</option>`);
  }
  selectEl.innerHTML = options.join("");
}

function populateCategorySelect(selectEl, selectedId = "") {
  const options = ['<option value="">Tanpa Kategori</option>'];
  for (const cat of state.categories) {
    const selected = cat.id === selectedId ? "selected" : "";
    options.push(`<option value="${cat.id}" ${selected}>${escapeHtml(cat.name)}</option>`);
  }
  selectEl.innerHTML = options.join("");
}

function openConfirm(message, onConfirm) {
  document.getElementById("confirm-message").textContent = message;
  pendingConfirmAction = onConfirm;
  document.getElementById("modal-confirm").showModal();
}

function showToast(message) {
  const container = document.getElementById("toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3500);
}

/* ==================== MODAL HANDLERS ==================== */

function openAddOrderModal() {
  const form = document.getElementById("form-order");
  form.reset();
  document.getElementById("order-id").value = "";
  document.getElementById("modal-order-title").textContent = "Tambah Pesanan Baru";
  document.getElementById("order-first-item-fields").classList.remove("is-hidden");
  document.getElementById("order-item-name").required = true;
  document.getElementById("order-item-qty").required = true;
  document.getElementById("order-item-price").required = true;
  document.getElementById("modal-order").showModal();
}

function openEditOrderModal(orderId) {
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;
  document.getElementById("order-id").value = order.id;
  document.getElementById("order-customer").value = order.customerName;
  document.getElementById("modal-order-title").textContent = "Edit Nama Pemesan";
  document.getElementById("order-first-item-fields").classList.add("is-hidden");
  document.getElementById("order-item-name").required = false;
  document.getElementById("order-item-qty").required = false;
  document.getElementById("order-item-price").required = false;
  document.getElementById("modal-order").showModal();
}

function openItemModal(orderId, itemId = "") {
  const form = document.getElementById("form-item");
  form.reset();
  document.getElementById("item-order-id").value = orderId;
  document.getElementById("item-id").value = itemId;

  if (itemId) {
    const order = state.orders.find((o) => o.id === orderId);
    const item = order?.items.find((i) => i.id === itemId);
    if (!item) return;
    document.getElementById("modal-item-title").textContent = "Edit Item Pesanan";
    document.getElementById("item-name").value = item.name;
    document.getElementById("item-qty").value = item.qty;
    document.getElementById("item-price").value = item.price;
    document.getElementById("item-note").value = item.note || "";
  } else {
    document.getElementById("modal-item-title").textContent = "Tambah Item Pesanan";
    document.getElementById("item-qty").value = 1;
  }

  document.getElementById("modal-item").showModal();
}

function openCategoryModal(categoryId = "") {
  const form = document.getElementById("form-category");
  form.reset();
  document.getElementById("category-id").value = categoryId;
  if (categoryId) {
    const cat = state.categories.find((c) => c.id === categoryId);
    if (!cat) return;
    document.getElementById("modal-category-title").textContent = "Edit Kategori";
    document.getElementById("category-name").value = cat.name;
  } else {
    document.getElementById("modal-category-title").textContent = "Tambah Kategori";
  }
  document.getElementById("modal-category").showModal();
}

function openMenuModal(menuId = "") {
  const form = document.getElementById("form-menu");
  form.reset();
  document.getElementById("menu-id").value = menuId;
  if (menuId) {
    const menu = state.menus.find((m) => m.id === menuId);
    if (!menu) return;
    document.getElementById("modal-menu-title").textContent = "Edit Menu / Barang";
    populateCategorySelect(document.getElementById("menu-category"), menu.categoryId || "");
    document.getElementById("menu-name").value = menu.name;
    document.getElementById("menu-price").value = menu.price;
  } else {
    document.getElementById("modal-menu-title").textContent = "Tambah Menu / Barang";
    populateCategorySelect(document.getElementById("menu-category"), "");
  }
  document.getElementById("modal-menu").showModal();
}

/* ==================== EVENT LISTENERS ==================== */

// Navigation tabs
document.querySelectorAll(".nav-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    const target = tab.dataset.tab;
    document.querySelectorAll(".nav-tab").forEach((t) => {
      const active = t.dataset.tab === target;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-pressed", String(active));
    });
    els.viewOrders.classList.toggle("is-hidden", target !== "orders");
    els.viewMenus.classList.toggle("is-hidden", target !== "menus");
  });
});

// Filter pills
document.querySelectorAll(".filter-pill").forEach((pill) => {
  pill.addEventListener("click", () => {
    currentFilter = pill.dataset.filter;
    document.querySelectorAll(".filter-pill").forEach((p) => {
      p.classList.toggle("is-active", p.dataset.filter === currentFilter);
    });
    renderOrders();
  });
});

// Search
els.searchOrders.addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderOrders();
});

// Header buttons
document.getElementById("btn-add-order").addEventListener("click", openAddOrderModal);
document.getElementById("btn-clear-logs").addEventListener("click", () => {
  if (!state.logs || state.logs.length === 0) return;
  openConfirm("Bersihkan seluruh log pembayaran?", () => {
    state.logs = [];
  });
});

// Close modals
document.querySelectorAll("[data-close-modal]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.getElementById(btn.dataset.closeModal).close();
  });
});

// Form: Save Order
document.getElementById("form-order").addEventListener("submit", (e) => {
  e.preventDefault();
  const orderId = document.getElementById("order-id").value;
  const customerName = document.getElementById("order-customer").value.trim();
  if (!customerName) return;

  if (orderId) {
    const order = state.orders.find((o) => o.id === orderId);
    if (order) order.customerName = customerName;
  } else {
    const itemName = document.getElementById("order-item-name").value.trim();
    const itemQty = Math.max(1, Number(document.getElementById("order-item-qty").value) || 1);
    const itemPrice = Math.max(0, Number(document.getElementById("order-item-price").value) || 0);
    const itemNote = document.getElementById("order-item-note").value.trim();

    state.orders.unshift({
      id: createId("ord"),
      customerName,
      paid: false,
      items: [
        {
          id: createId("itm"),
          name: itemName,
          qty: itemQty,
          price: itemPrice,
          note: itemNote,
        },
      ],
    });
  }

  document.getElementById("modal-order").close();
  commitAndRender();
});

// Form: Save Item
document.getElementById("form-item").addEventListener("submit", (e) => {
  e.preventDefault();
  const orderId = document.getElementById("item-order-id").value;
  const itemId = document.getElementById("item-id").value;
  const order = state.orders.find((o) => o.id === orderId);
  if (!order) return;

  const name = document.getElementById("item-name").value.trim();
  const qty = Math.max(1, Number(document.getElementById("item-qty").value) || 1);
  const price = Math.max(0, Number(document.getElementById("item-price").value) || 0);
  const note = document.getElementById("item-note").value.trim();

  if (itemId) {
    const item = order.items.find((i) => i.id === itemId);
    if (item) {
      item.name = name;
      item.qty = qty;
      item.price = price;
      item.note = note;
    }
  } else {
    order.items.push({
      id: createId("itm"),
      name,
      qty,
      price,
      note,
    });
  }

  document.getElementById("modal-item").close();
  commitAndRender();
});

// Confirm Delete
document.getElementById("btn-confirm-yes").addEventListener("click", () => {
  if (typeof pendingConfirmAction === "function") {
    pendingConfirmAction();
    pendingConfirmAction = null;
  }
  document.getElementById("modal-confirm").close();
  commitAndRender();
});

// Delegated actions on Orders, Categories, and Menus
document.addEventListener("click", (e) => {
  const target = e.target.closest("[data-action]");
  if (!target) return;

  const { action, orderId, itemId, categoryId, menuId, paid } = target.dataset;

  switch (action) {
    case "open-add-order":
      openAddOrderModal();
      break;
    case "edit-order":
      openEditOrderModal(orderId);
      break;
    case "delete-order": {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) return;
      openConfirm(`Hapus seluruh pesanan milik "${order.customerName}"?`, () => {
        state.orders = state.orders.filter((o) => o.id !== orderId);
      });
      break;
    }
    case "set-paid": {
      const order = state.orders.find((o) => o.id === orderId);
      if (!order) return;
      const nextPaid = paid === "true";
      if (order.paid !== nextPaid) {
        order.paid = nextPaid;
        if (nextPaid) {
          const total = calculateOrderTotal(order.items);
          const now = new Date();
          const timestamp = now.toLocaleString("id-ID", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          });
          state.logs = state.logs || [];
          state.logs.unshift({
            id: createId("log"),
            customerName: order.customerName,
            amount: total,
            timestamp,
          });
          showToast(`✓ ${order.customerName} telah melunasi tagihan (${formatRupiah(total)})`);
        }
        commitAndRender();
      }
      break;
    }
    case "add-item":
      openItemModal(orderId);
      break;
    case "edit-item":
      openItemModal(orderId, itemId);
      break;
    case "delete-item": {
      const order = state.orders.find((o) => o.id === orderId);
      const item = order?.items.find((i) => i.id === itemId);
      if (!order || !item) return;
      openConfirm(`Hapus item "${item.name}" dari pesanan ${order.customerName}?`, () => {
        order.items = order.items.filter((i) => i.id !== itemId);
        if (order.items.length === 0) {
          state.orders = state.orders.filter((o) => o.id !== orderId);
        }
      });
      break;
    }
    case "edit-category":
      openCategoryModal(categoryId);
      break;
    case "delete-category": {
      const cat = state.categories.find((c) => c.id === categoryId);
      if (!cat) return;
      openConfirm(`Hapus kategori "${cat.name}"? Menu di dalamnya akan menjadi Tanpa Kategori.`, () => {
        state.categories = state.categories.filter((c) => c.id !== categoryId);
        state.menus.forEach((m) => {
          if (m.categoryId === categoryId) m.categoryId = "";
        });
      });
      break;
    }
    case "edit-menu":
      openMenuModal(menuId);
      break;
    case "delete-menu": {
      const menu = state.menus.find((m) => m.id === menuId);
      if (!menu) return;
      openConfirm(`Hapus menu "${menu.name}" dari daftar? Pesanan lama tidak akan berubah.`, () => {
        state.menus = state.menus.filter((m) => m.id !== menuId);
      });
      break;
    }
  }
});

// Initial render
commitAndRender();

// Backup: Export JSON
document.getElementById("btn-export-json").addEventListener("click", () => {
  const payload = JSON.stringify(state, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `titipin-backup-${dateStr}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("✓ Cadangan data JSON berhasil diunduh");
});

// Restore: Import JSON
const inputImport = document.getElementById("input-import-json");
document.getElementById("btn-import-json").addEventListener("click", () => {
  inputImport.value = "";
  inputImport.click();
});

inputImport.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result));
      if (!parsed || !Array.isArray(parsed.orders)) {
        showToast("✕ Format file JSON tidak valid");
        return;
      }
      openConfirm(
        "Pulihkan data dari file ini? Data pesanan saat ini akan diganti.",
        () => {
          state = {
            orders: parsed.orders,
            logs: Array.isArray(parsed.logs) ? parsed.logs : [],
            categories: Array.isArray(parsed.categories) ? parsed.categories : [],
            menus: Array.isArray(parsed.menus) ? parsed.menus : [],
          };
          showToast("✓ Data berhasil dipulihkan");
        }
      );
    } catch {
      showToast("✕ Gagal membaca file JSON");
    }
  };
  reader.readAsText(file);
});

// Mobile Bottom Navigation
document.querySelectorAll("[data-mobile-nav]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const action = btn.dataset.mobileNav;
    if (action === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else if (action === "add") {
      openAddOrderModal();
    } else if (action === "backup") {
      document.getElementById("backup-section").scrollIntoView({ behavior: "smooth" });
    }
  });
});

// Register Service Worker for Offline PWA (only over http/https)
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => {
      console.error("Service Worker gagal didaftarkan:", err);
    });
  });
}
