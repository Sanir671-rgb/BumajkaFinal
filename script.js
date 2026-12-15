const shopName = "Бумажка";
const currency = "Сум";
let activeCategory = "все";
let cart = [];
let toastTimer;

const products = [
    { id: 1, name: "Набор цветных ручек", category: "Письмо", price: 28000, emoji: "🖊️", color: "#f4dfd0", tag: "ХИТ", description: "6 ярких цветов" },
    { id: 2, name: "Блокнот для идей", category: "Бумага", price: 42000, emoji: "📓", color: "#dce8ce", tag: "ПОПУЛЯРНО", description: "Мягкая обложка, 96 листов" },
    { id: 3, name: "Стикеры настроения", category: "Организация", price: 15000, emoji: "🗒️", color: "#f6e8a8", tag: "НОВИНКА", description: "Для планов и заметок" },
    { id: 4, name: "маркеры пстельные", category: "Письмо", price: 35000, emoji: "🖍️", color: "#e4d7ed", tag: "", description: "Нежные оттенки, 5 шт." },
    { id: 5, name: "Папка-органайзер ", category: "Организация", price: 32000, emoji: "📂", color: "#d5e4ed", tag: "", description: "Для документов формата А4" },
    { id: 6, name: "Альбом для рисования", category: "Творчество", price: 25000, emoji: "🎨", color: "#f1d5d3", tag: "", description: "Плотная бумага, 20 листов" },
    { id: 7, name: "Карандаши графитовые", category: "Письмо", price: 18000, emoji: "✏️", color: "#e9dfc9", tag: "", description: "Набор 6 карандашей" },
    { id: 8, name: "Карточки для заметок", category: "Бумага", price: 12000, emoji: "📇", color: "#e6e6c8", tag: "", description: "100 карточек разных цветов" },
];

const productGrid = document.querySelector("#productGrid");
const searchInput = document.querySelector("#searchInput");
const emptyMessage = document.querySelector("#emptyMessage");
const cartCount = document.querySelector("#cartCount");
const cartOverlay = document.querySelector("#cartOverlay");
const cartItems = document.querySelector("#cartItems");
const cartTotal = document.querySelector("#cartTotal");
const toast = document.querySelector("#toast");

function formalPrice(price) {
    return price.toLocaleString("en-US") + " " + currency;
}

function renderProducts(){
  const searchText = searchInput.value.trim().toLowerCase();

  const filteredProducts = products.filter(function(product) {
    const matchesCategory = activeCategory === "все" || product.category.toLowerCase() === activeCategory.toLocaleLowerCase();
    const matchesSearch = product.name.toLowerCase().includes(searchText) || product.description.toLowerCase().includes(searchText);
    return matchesCategory && matchesSearch;
  });
  
  productGrid.innerHTML = "";

  for (const product of filteredProducts) {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-visual" style="background:${product.color}">
        ${product.tag ? `<span class="product-tag">${product.tag}</span>` : ""}
        <span class="product-emoji" aria-hidden="true">${product.emoji}</span>
        <button class="quick-add" type="button" data-add="${product.id}" aria-label="Добавить: ${product.name}">+</button>
      </div>
      <div class="product-info">
        <div><h3>${product.name}</h3><p>${product.description}</p></div>
        <span class="product-price">${formalPrice(product.price)}</span>
      </div>`;
    productGrid.appendChild(card);
  }

  emptyMessage.hidden = filteredProducts.length !== 0;
};

function addToCart(productId) {
  const product = products.find(function(item) {
    return item.id === Number(productId);
  });

  if (!product) {
    showToast("Ошибка: товар не найден");
    return;
  }

  const cartItem = cart.find(function(item) {
    return item.id === product.id;
  });

  if (cartItem) {
    cartItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  updateCart();
  showToast("Добавлено в корзину: " + product.name);
}

function updateCart() {
  let totalItems = 0;
  let totalPrice = 0;

  for (const item of cart) {
    totalItems += item.quantity;
    totalPrice += item.price * item.quantity;
  }
  cartCount.textContent = totalItems;
  cartTotal.textContent = formalPrice(totalPrice);
  renderCartItems();
} 

function renderCartItems() {
  cartItems.innerHTML = "";

  if (cart.length === 0) {
    cartItems.innerHTML = '<p class="empty-message">Корзина пока пуста. Добавь что-нибудь красивое ✳</p>';
    return;
  }

  for (const item of cart) {
    const row = document.createElement("div");
    row.className = "cart-row";
    row.innerHTML = `
      <span class="cart-emoji">${item.emoji}</span>
      <div>
        <b>${item.name}</b>
        <small>${formalPrice(item.price)} за шт.</small>
        <div class="quantity-controls">
          <button type="button" data-minus="${item.id}" aria-label="Уменьшить количество">-</button>
          <span>${item.quantity}</span>
          <button type="button" data-plus="${item.id}" aria-label="Увеличить количество">+</button>
        </div>
      </div>
      <span class="cart-line-price">${formalPrice(item.price * item.quantity)}</span>`;
    cartItems.appendChild(row);
  }
}

function changeQuantity(productId, amount) {
  const item = cart.find(function(cartProduct) {
    return cartProduct.id === Number(productId);
  });

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    cart = cart.filter(function(cartProduct) {
      return cartProduct.id !== Number(productId);
    });
  }

  updateCart();
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function() {
    toast.classList.remove("show");
  }, 2200);
}
  document.querySelector("#filters").addEventListener("click", function(event) {
  const button = event.target.closest("[data-category]");
  if (!button) return;

  activeCategory = button.dataset.category;
  document.querySelectorAll(".filter").forEach(function(filterButton) {
    filterButton.classList.toggle("active", filterButton === button);
  });
  renderProducts();
});

searchInput.addEventListener("input", renderProducts);

productGrid.addEventListener("click", function(event) {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(button.dataset.add);
});

cartItems.addEventListener("click", function(event) {
  const plusButton = event.target.closest("[data-plus]");
  const minusButton = event.target.closest("[data-minus]");

  if (plusButton) changeQuantity(plusButton.dataset.plus, 1);
  if (minusButton) changeQuantity(minusButton.dataset.minus, -1);
});

document.querySelector("#cartButton").addEventListener("click", function() {
  cartOverlay.hidden = false;
  document.body.classList.add("no-scroll");
});

function closeCart() {
  cartOverlay.hidden = true;
  document.body.classList.remove("no-scroll");
}

document.querySelector("#closeCart").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", function(event) {
  if (event.target === cartOverlay) closeCart();
});

document.querySelector("#checkoutButton").addEventListener("click", function() {
  if (cart.length === 0) {
    showToast("Сначала добавь товары в корзину");
    return;
  }

  showToast("Спасибо! Это демонстрация — заказ не отправлен.");
  closeCart();
});

document.querySelector("#menuToggle").addEventListener("click", function() {
  document.querySelector("#mainNav").classList.toggle("open");
});

document.querySelectorAll(".nav a").forEach(function(link) {
  link.addEventListener("click", function() {
    document.querySelector("#mainNav").classList.remove("open");
  });
});

renderProducts();
updateCart();
console.log("Магазин <<" + shopName + ">> запущен");