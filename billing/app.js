// Simple restaurant billing app in plain JS using localStorage

// Storage keys
const MENU_KEY = "menuItems";
const SALES_KEY = "salesHistory";

// In-memory cart only (not persisted)
let cartItems = [];

// --------- UTILITIES ----------

function generateId() {
  return "id-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function formatCurrency(amount) {
  return "₹" + amount.toFixed(2);
}

function loadMenu() {
  const raw = localStorage.getItem(MENU_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveMenu(menu) {
  localStorage.setItem(MENU_KEY, JSON.stringify(menu));
}

function loadSales() {
  const raw = localStorage.getItem(SALES_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveSales(sales) {
  localStorage.setItem(SALES_KEY, JSON.stringify(sales));
}

function initDefaultMenuIfNeeded() {
  const existing = loadMenu();
  if (existing && existing.length > 0) return;

  const defaults = [
    {
      id: generateId(),
      name: "Idly",
      price: 10,
      imageUrl:
        "https://images.pexels.com/photos/14386762/pexels-photo-14386762.jpeg?auto=compress&cs=tinysrgb&w=400",
      isActive: true,
    },
    {
      id: generateId(),
      name: "Poori",
      price: 30,
      imageUrl:
        "https://images.pexels.com/photos/1624487/pexels-photo-1624487.jpeg?auto=compress&cs=tinysrgb&w=400",
      isActive: true,
    },
    {
      id: generateId(),
      name: "Dhosai",
      price: 40,
      imageUrl:
        "https://images.pexels.com/photos/2092906/pexels-photo-2092906.jpeg?auto=compress&cs=tinysrgb&w=400",
      isActive: true,
    },
    {
      id: generateId(),
      name: "Meals",
      price: 80,
      imageUrl:
        "https://images.pexels.com/photos/4106487/pexels-photo-4106487.jpeg?auto=compress&cs=tinysrgb&w=400",
      isActive: true,
    },
    {
      id: generateId(),
      name: "Vadai",
      price: 15,
      imageUrl:
        "https://images.pexels.com/photos/6479514/pexels-photo-6479514.jpeg?auto=compress&cs=tinysrgb&w=400",
      isActive: true,
    },
  ];

  saveMenu(defaults);
}

// --------- RENDERING: MENU & CART ----------

function renderMenuGrid() {
  const menu = loadMenu().filter((item) => item.isActive);
  const grid = document.getElementById("menu-grid");
  grid.innerHTML = "";

  if (menu.length === 0) {
    grid.innerHTML =
      "<p>No active menu items. Please add items in Manage Menu.</p>";
    return;
  }

  menu.forEach((item) => {
    const card = document.createElement("article");
    card.className = "menu-card";
    card.innerHTML = `
      <img src="${item.imageUrl || "https://via.placeholder.com/400x300?text=Food"}" alt="${item.name}" />
      <div class="menu-card-body">
        <div class="menu-card-title">${item.name}</div>
        <div class="menu-card-price">${formatCurrency(item.price)}</div>
        <button class="btn primary btn-add-cart" data-id="${item.id}">Add to Cart</button>
      </div>
    `;
    grid.appendChild(card);
  });

  grid.querySelectorAll(".btn-add-cart").forEach((btn) =>
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      addItemToCart(id);
    }),
  );
}

function findMenuItemById(id) {
  return loadMenu().find((m) => m.id === id);
}

function addItemToCart(menuItemId) {
  const menuItem = findMenuItemById(menuItemId);
  if (!menuItem) return;

  const existing = cartItems.find((c) => c.itemId === menuItemId);
  if (existing) {
    existing.quantity += 1;
    existing.subtotal = existing.unitPrice * existing.quantity;
  } else {
    cartItems.push({
      itemId: menuItem.id,
      name: menuItem.name,
      unitPrice: menuItem.price,
      quantity: 1,
      subtotal: menuItem.price,
    });
  }

  renderCart();
}

function updateCartQuantity(itemId, delta) {
  const row = cartItems.find((c) => c.itemId === itemId);
  if (!row) return;
  row.quantity += delta;
  if (row.quantity <= 0) {
    cartItems = cartItems.filter((c) => c.itemId !== itemId);
  } else {
    row.subtotal = row.unitPrice * row.quantity;
  }
  renderCart();
}

function removeFromCart(itemId) {
  cartItems = cartItems.filter((c) => c.itemId !== itemId);
  renderCart();
}

function clearCart() {
  cartItems = [];
  renderCart();
}

function calcCartTotal() {
  return cartItems.reduce((sum, row) => sum + row.subtotal, 0);
}

function renderCart() {
  const body = document.getElementById("cart-body");
  const totalEl = document.getElementById("cart-total");
  body.innerHTML = "";

  if (cartItems.length === 0) {
    body.innerHTML = `
      <tr>
        <td colspan="5" style="text-align:center; color:#6b7280;">Cart is empty. Click on a menu item to add.</td>
      </tr>
    `;
  } else {
    cartItems.forEach((row) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${row.name}</td>
        <td>
          <div class="qty-controls">
            <button class="qty-btn" data-id="${row.itemId}" data-delta="-1">-</button>
            <span>${row.quantity}</span>
            <button class="qty-btn" data-id="${row.itemId}" data-delta="1">+</button>
          </div>
        </td>
        <td>${formatCurrency(row.unitPrice)}</td>
        <td>${formatCurrency(row.subtotal)}</td>
        <td><button class="btn danger btn-remove-item" data-id="${row.itemId}">x</button></td>
      `;
      body.appendChild(tr);
    });
  }

  const total = calcCartTotal();
  totalEl.textContent = formatCurrency(total);
}

// --------- MANAGE MENU ----------

function renderManageMenuTable() {
  const menu = loadMenu();
  const body = document.getElementById("manage-menu-body");
  body.innerHTML = "";

  if (menu.length === 0) {
    body.innerHTML = `
      <tr>
        <td colspan="4" style="text-align:center; color:#6b7280;">No menu items yet. Use the form to add items.</td>
      </tr>
    `;
    return;
  }

  menu.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.name}</td>
      <td>${formatCurrency(item.price)}</td>
      <td>
        <span class="status-pill ${item.isActive ? "status-active" : "status-inactive"}">
          ${item.isActive ? "Active" : "Inactive"}
        </span>
      </td>
      <td>
        <button class="btn secondary btn-edit-menu" data-id="${item.id}">Edit</button>
        <button class="btn outline btn-toggle-menu" data-id="${item.id}">
          ${item.isActive ? "Deactivate" : "Activate"}
        </button>
      </td>
    `;
    body.appendChild(tr);
  });

  body.querySelectorAll(".btn-edit-menu").forEach((btn) =>
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      fillMenuFormForEdit(id);
    }),
  );

  body.querySelectorAll(".btn-toggle-menu").forEach((btn) =>
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-id");
      toggleMenuActive(id);
    }),
  );
}

function fillMenuFormForEdit(id) {
  const menu = loadMenu();
  const item = menu.find((m) => m.id === id);
  if (!item) return;

  document.getElementById("menu-item-id").value = item.id;
  document.getElementById("menu-name").value = item.name;
  document.getElementById("menu-price").value = item.price;
  document.getElementById("menu-image").value = item.imageUrl || "";
  document.getElementById("menu-active").checked = !!item.isActive;
}

function toggleMenuActive(id) {
  const menu = loadMenu();
  const item = menu.find((m) => m.id === id);
  if (!item) return;
  item.isActive = !item.isActive;
  saveMenu(menu);
  renderMenuGrid();
  renderManageMenuTable();
}

function resetMenuForm() {
  document.getElementById("menu-item-id").value = "";
  document.getElementById("menu-name").value = "";
  document.getElementById("menu-price").value = "";
  document.getElementById("menu-image").value = "";
  document.getElementById("menu-active").checked = true;
}

function handleMenuFormSubmit(event) {
  event.preventDefault();
  const idField = document.getElementById("menu-item-id");
  const nameField = document.getElementById("menu-name");
  const priceField = document.getElementById("menu-price");
  const imageField = document.getElementById("menu-image");
  const activeField = document.getElementById("menu-active");

  const name = nameField.value.trim();
  const price = parseFloat(priceField.value);
  const imageUrl = imageField.value.trim();
  const isActive = activeField.checked;

  if (!name || isNaN(price)) {
    alert("Please enter a valid name and price.");
    return;
  }

  const menu = loadMenu();
  const existingId = idField.value;

  if (existingId) {
    const existing = menu.find((m) => m.id === existingId);
    if (!existing) return;
    existing.name = name;
    existing.price = price;
    existing.imageUrl = imageUrl;
    existing.isActive = isActive;
  } else {
    menu.push({
      id: generateId(),
      name,
      price,
      imageUrl,
      isActive,
    });
  }

  saveMenu(menu);
  resetMenuForm();
  renderMenuGrid();
  renderManageMenuTable();
}

// --------- SALES & REPORTS ----------

function createSaleFromCart() {
  if (cartItems.length === 0) return null;
  const total = calcCartTotal();
  const sale = {
    id: generateId(),
    items: cartItems.map((c) => ({
      name: c.name,
      unitPrice: c.unitPrice,
      quantity: c.quantity,
      subtotal: c.subtotal,
    })),
    total,
    timestamp: new Date().toISOString(),
  };
  return sale;
}

function saveSale(sale) {
  const sales = loadSales();
  sales.push(sale);
  saveSales(sales);
}

function initReportSelectors() {
  const monthSelect = document.getElementById("report-month");
  const yearSelect = document.getElementById("report-year");

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  monthSelect.innerHTML = "";
  monthNames.forEach((name, index) => {
    const opt = document.createElement("option");
    opt.value = index.toString();
    opt.textContent = name;
    monthSelect.appendChild(opt);
  });

  const currentYear = new Date().getFullYear();
  yearSelect.innerHTML = "";
  for (let year = currentYear - 3; year <= currentYear + 1; year++) {
    const opt = document.createElement("option");
    opt.value = year.toString();
    opt.textContent = year.toString();
    if (year === currentYear) {
      opt.selected = true;
    }
    yearSelect.appendChild(opt);
  }

  monthSelect.value = new Date().getMonth().toString();
}

function runMonthlyReport() {
  const month = parseInt(document.getElementById("report-month").value, 10);
  const year = parseInt(document.getElementById("report-year").value, 10);
  const body = document.getElementById("reports-body");
  const totalEl = document.getElementById("report-total");

  const sales = loadSales();
  const filtered = sales.filter((sale) => {
    const dt = new Date(sale.timestamp);
    return dt.getMonth() === month && dt.getFullYear() === year;
  });

  body.innerHTML = "";

  if (filtered.length === 0) {
    body.innerHTML = `
      <tr>
        <td colspan="3" style="text-align:center; color:#6b7280;">No sales found for this month.</td>
      </tr>
    `;
    totalEl.textContent = formatCurrency(0);
    return;
  }

  let totalForMonth = 0;
  filtered.forEach((sale) => {
    totalForMonth += sale.total;
    const dt = new Date(sale.timestamp);
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${dt.toLocaleString()}</td>
      <td>${sale.items.map((i) => `${i.name} x${i.quantity}`).join(", ")}</td>
      <td>${formatCurrency(sale.total)}</td>
    `;
    body.appendChild(row);
  });

  totalEl.textContent = formatCurrency(totalForMonth);
}

// --------- PAY NOW / QR & PRINT ----------

function openQrModal() {
  if (cartItems.length === 0) {
    alert("Cart is empty. Please add items first.");
    return;
  }
  const total = calcCartTotal();
  document.getElementById("qr-total").textContent = formatCurrency(total);
  const modal = document.getElementById("qr-modal");
  modal.classList.remove("hidden");
}

function closeQrModal() {
  const modal = document.getElementById("qr-modal");
  modal.classList.add("hidden");
}

function handlePaymentReceived() {
  if (cartItems.length === 0) {
    closeQrModal();
    return;
  }
  const sale = createSaleFromCart();
  if (!sale) return;
  saveSale(sale);
  closeQrModal();
  alert("Payment recorded and sale saved.");
  clearCart();
}

function fillPrintAreaFromCart() {
  const body = document.getElementById("print-body");
  const totalEl = document.getElementById("print-total");
  const dtEl = document.getElementById("print-datetime");

  body.innerHTML = "";
  cartItems.forEach((row) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${row.name}</td>
      <td>${row.quantity}</td>
      <td>${formatCurrency(row.unitPrice)}</td>
      <td>${formatCurrency(row.subtotal)}</td>
    `;
    body.appendChild(tr);
  });

  totalEl.textContent = formatCurrency(calcCartTotal());
  dtEl.textContent = new Date().toLocaleString();
}

function handlePrintBill() {
  if (cartItems.length === 0) {
    alert("Cart is empty. Please add items first.");
    return;
  }
  fillPrintAreaFromCart();
  window.print();
}

// --------- NAVIGATION & EVENT WIRING ----------

function setupTabs() {
  const buttons = document.querySelectorAll(".tab-button");
  const sections = document.querySelectorAll(".tab-section");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const tabId = btn.getAttribute("data-tab");
      buttons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      sections.forEach((sec) => {
        if (sec.id === tabId) {
          sec.classList.add("active");
        } else {
          sec.classList.remove("active");
        }
      });
    });
  });
}

function setupGlobalEvents() {
  document
    .getElementById("clear-cart-btn")
    .addEventListener("click", clearCart);
  document.getElementById("pay-now-btn").addEventListener("click", openQrModal);
  document
    .getElementById("print-bill-btn")
    .addEventListener("click", handlePrintBill);

  document
    .getElementById("qr-cancel-btn")
    .addEventListener("click", closeQrModal);
  document
    .getElementById("qr-paid-btn")
    .addEventListener("click", handlePaymentReceived);

  // Delegate quantity and remove buttons inside cart
  document.getElementById("cart-body").addEventListener("click", (event) => {
    const target = event.target;
    if (target.classList.contains("qty-btn")) {
      const id = target.getAttribute("data-id");
      const delta = parseInt(target.getAttribute("data-delta"), 10);
      updateCartQuantity(id, delta);
    }
    if (target.classList.contains("btn-remove-item")) {
      const id = target.getAttribute("data-id");
      removeFromCart(id);
    }
  });

  // Manage menu form
  document
    .getElementById("menu-form")
    .addEventListener("submit", handleMenuFormSubmit);
  document
    .getElementById("menu-form-reset")
    .addEventListener("click", resetMenuForm);

  // Reports
  document
    .getElementById("run-report-btn")
    .addEventListener("click", runMonthlyReport);
}

function init() {
  initDefaultMenuIfNeeded();
  setupTabs();
  setupGlobalEvents();
  renderMenuGrid();
  renderCart();
  renderManageMenuTable();
  initReportSelectors();
  runMonthlyReport();
}

document.addEventListener("DOMContentLoaded", init);
