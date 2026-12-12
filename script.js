const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector(".nav");

menuButton.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".nav a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

const productsGrid = document.querySelector("#products-grid");
let products = [];
let cart = loadCart();

async function loadProducts() {
  try {
    const response = await fetch("store_db.json");
    if (!response.ok) throw new Error("Не вдалося завантажити store_db.json");
    products = await response.json();
    renderProducts(products);
  } catch (error) {
    products = [
      { id: 1, title: "Чорний Дракон", price: 485, image: "assets/black-dragon.jpg", category: "rolls", description: "Вугор, авокадо, унагі, кунжут", badge: "Хіт" },
      { id: 2, title: "Сакура", price: 890, image: "assets/sakura-set.jpg", category: "sets", description: "Філадельфія, кранч, сяке рол", badge: "" },
      { id: 3, title: "Лосось нігрі", price: 320, image: "assets/salmon-nigiri.jpg", category: "rolls", description: "Філе лосося, васабі-айолі", badge: "Новинка" },
      { id: 4, title: "Філадельфія", price: 390, image: "assets/philadelphia.jpg", category: "rolls", description: "Лосось, вершковий сир, огірок", badge: "" },
      { id: 5, title: "Кранч креветка", price: 420, image: "assets/crunch-shrimp.jpg", category: "rolls", description: "Креветка темпура, авокадо, спайсі", badge: "Хіт" },
      { id: 6, title: "Романтик сет", price: 1290, image: "assets/sakura-set.jpg", category: "sets", description: "20 фірмових ролів та сет нігрі", badge: "" },
      { id: 7, title: "Зелений сад", price: 690, image: "assets/philadelphia.jpg", category: "sets", description: "Авокадо, огірок, манго, тамако", badge: "Веган" },
      { id: 8, title: "Унагі тамаго", price: 450, image: "assets/unagi-tamago.jpg", category: "rolls", description: "Вугор, омлет, кабукі соус", badge: "" },
      { id: 9, title: "Окінава", price: 1490, image: "assets/okinawa-set.jpg", category: "sets", description: "Лосось, тунець, унагі, креветка", badge: "Premium" }
    ];
    renderProducts(products);
    console.error(error);
  }
}

function renderProducts(items) {
  productsGrid.innerHTML = items.map((product) => `
    <article class="dish-card" data-category="${product.category}">
      <div class="dish-image">
        <img src="${product.image}" alt="${product.title}" />
        ${product.badge ? `<span>${product.badge}</span>` : ""}
      </div>
      <div class="dish-info">
        <div>
          <h3>${product.title}</h3>
          <p>${product.description}</p>
        </div>
        <strong>${product.price.toLocaleString("uk-UA")} ₴</strong>
      </div>
      <div class="dish-actions">
        <button class="add-to-cart" type="button" onclick="addToCart(${product.id})">
          В кошик
        </button>
      </div>
    </article>
  `).join("");
}

const tabs = document.querySelectorAll(".menu-tabs button");

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
    const category = tab.dataset.category;

    document.querySelectorAll(".dish-card").forEach((dish) => {
      dish.classList.toggle(
        "hidden",
        category !== "all" && dish.dataset.category !== category
      );
    });
  });
});

function setCookie(name, value, days = 30) {
  const expires = new Date(Date.now() + days * 86400000).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
  localStorage.setItem(name, value);
}

function getCookie(name) {
  const cookie = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  if (cookie) return decodeURIComponent(cookie.split("=").slice(1).join("="));
  return localStorage.getItem(name);
}

function loadCart() {
  try {
    return JSON.parse(getCookie("sakura_cart") || "[]");
  } catch {
    return [];
  }
}

function saveCart() {
  setCookie("sakura_cart", JSON.stringify(cart));
}

function addToCart(productId) {
  const existingItem = cart.find((item) => item.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ id: productId, quantity: 1 });
  }
  saveCart();
  renderCart();
  openCart();
}

function changeQuantity(productId, delta) {
  const item = cart.find((cartItem) => cartItem.id === productId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) cart = cart.filter((cartItem) => cartItem.id !== productId);
  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
  renderCart();
}

function renderCart() {
  const cartItems = document.querySelector(".cart-items");
  const cartCount = document.querySelector(".cart-count");
  const cartTotal = document.querySelector(".cart-total strong");
  const checkoutButton = document.querySelector(".cart-checkout");
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = totalCount;
  checkoutButton.disabled = totalCount === 0;

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="cart-empty">Кошик порожній</p>';
    cartTotal.textContent = "0 ₴";
    return;
  }

  let total = 0;
  cartItems.innerHTML = cart.map((cartItem) => {
    const product = products.find((item) => item.id === cartItem.id);
    if (!product) return "";
    total += product.price * cartItem.quantity;
    return `
      <div class="cart-item">
        <img src="${product.image}" alt="${product.title}" />
        <div>
          <h3>${product.title}</h3>
          <p>${product.price.toLocaleString("uk-UA")} ₴</p>
        </div>
        <button class="cart-remove" type="button" onclick="removeFromCart(${product.id})" aria-label="Видалити">×</button>
        <div class="quantity">
          <button type="button" onclick="changeQuantity(${product.id}, -1)">−</button>
          <span>${cartItem.quantity}</span>
          <button type="button" onclick="changeQuantity(${product.id}, 1)">+</button>
        </div>
      </div>
    `;
  }).join("");
  cartTotal.textContent = `${total.toLocaleString("uk-UA")} ₴`;
}

const cartDrawer = document.querySelector(".cart-drawer");
const cartOverlay = document.querySelector(".cart-overlay");

function openCart() {
  cartDrawer.classList.add("open");
  cartOverlay.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartOverlay.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

document.querySelector(".cart-button").addEventListener("click", openCart);
document.querySelector(".cart-close").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

const checkoutDialog = document.querySelector(".checkout-dialog");
const checkoutForm = document.querySelector(".checkout-form");
const checkoutItems = document.querySelector(".checkout-items");
const checkoutTotal = document.querySelector(".checkout-total strong");
const checkoutStatus = document.querySelector(".checkout-status");

function openCheckout() {
  if (cart.length === 0) return;

  const formatter = new Intl.NumberFormat("uk-UA");
  let total = 0;
  checkoutItems.replaceChildren();

  cart.forEach((cartItem) => {
    const product = products.find((item) => item.id === cartItem.id);
    if (!product) return;

    const itemTotal = product.price * cartItem.quantity;
    total += itemTotal;
    const row = document.createElement("li");
    const name = document.createElement("span");
    const price = document.createElement("strong");
    name.textContent = `${product.title} × ${cartItem.quantity}`;
    price.textContent = `${formatter.format(itemTotal)} ₴`;
    row.append(name, price);
    checkoutItems.append(row);
  });

  checkoutTotal.textContent = `${formatter.format(total)} ₴`;
  checkoutStatus.textContent = "";
  checkoutDialog.showModal();
}

document.querySelector(".cart-checkout").addEventListener("click", openCheckout);
document.querySelector(".checkout-close").addEventListener("click", () => checkoutDialog.close());
checkoutDialog.addEventListener("click", (event) => {
  if (event.target === checkoutDialog) checkoutDialog.close();
});
checkoutForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (cart.length === 0) {
    checkoutDialog.close();
    return;
  }

  checkoutStatus.textContent = "Демо-замовлення сформовано, але сайт поки не передає його ресторану.";
  checkoutForm.reset();
  cart = [];
  saveCart();
  renderCart();
});

window.addToCart = addToCart;
window.changeQuantity = changeQuantity;
window.removeFromCart = removeFromCart;

const bookingForm = document.querySelector(".booking-form");
const formStatus = document.querySelector(".form-status");

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formStatus.textContent = "Дякуємо! Ми зв’яжемося з вами для підтвердження.";
  bookingForm.reset();
});

if (productsGrid.children.length === 0) {
  products = [
    { id: 1, title: "Чорний Дракон", price: 485, image: "assets/black-dragon.jpg", category: "rolls", description: "Вугор, авокадо, унагі, кунжут", badge: "Хіт" },
    { id: 2, title: "Сакура", price: 890, image: "assets/sakura-set.jpg", category: "sets", description: "Філадельфія, кранч, сяке рол", badge: "" },
    { id: 3, title: "Лосось нігрі", price: 320, image: "assets/salmon-nigiri.jpg", category: "rolls", description: "Філе лосося, васабі-айолі", badge: "Новинка" },
    { id: 4, title: "Філадельфія", price: 390, image: "assets/philadelphia.jpg", category: "rolls", description: "Лосось, вершковий сир, огірок", badge: "" },
    { id: 5, title: "Кранч креветка", price: 420, image: "assets/crunch-shrimp.jpg", category: "rolls", description: "Креветка темпура, авокадо, спайсі", badge: "Хіт" },
    { id: 6, title: "Романтик сет", price: 1290, image: "assets/sakura-set.jpg", category: "sets", description: "20 фірмових ролів та сет нігрі", badge: "" },
    { id: 7, title: "Зелений сад", price: 690, image: "assets/philadelphia.jpg", category: "sets", description: "Авокадо, огірок, манго, тамако", badge: "Веган" },
    { id: 8, title: "Унагі тамаго", price: 450, image: "assets/unagi-tamago.jpg", category: "rolls", description: "Вугор, омлет, кабукі соус", badge: "" },
    { id: 9, title: "Окінава", price: 1490, image: "assets/okinawa-set.jpg", category: "sets", description: "Лосось, тунець, унагі, креветка", badge: "Premium" }
  ];
  renderProducts(products);
  renderCart();
}

loadProducts().finally(renderCart);
