// SEOUL GLOW — Fetch API, manipulación del DOM y carrito persistente

const API_URL = "https://dummyjson.com/products/category/beauty";
const STORAGE_KEY = "seoulGlowCart";

const productList = document.querySelector("#product-list");
const loadingMessage = document.querySelector("#loading-message");
const cartItemsContainer = document.querySelector("#cart-items");
const cartCount = document.querySelector("#cart-count");
const cartSubtotal = document.querySelector("#cart-subtotal");
const cartTotal = document.querySelector("#cart-total");
const checkoutButton = document.querySelector("#checkout-button");
const checkoutMessage = document.querySelector("#checkout-message");

let products = [];
let cart = loadCart();

function formatPrice(value) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2
  }).format(value);
}

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    console.warn("No se pudo leer el carrito guardado:", error);
    return [];
  }
}

function saveCart() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

async function fetchProducts() {
  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);

    const data = await response.json();
    products = data.products;
    renderProducts(products);
    loadingMessage.textContent = `Mostrando ${products.length} productos obtenidos desde la API.`;
  } catch (error) {
    console.error("No se pudieron cargar los productos:", error);
    loadingMessage.textContent = "No fue posible conectar con la API. Revisá tu conexión e intentá recargar la página.";
  }
}

function renderProducts(items) {
  productList.innerHTML = "";

  items.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const imageWrap = document.createElement("div");
    imageWrap.className = "product-image-wrap";

    const image = document.createElement("img");
    image.className = "product-image";
    image.src = product.thumbnail;
    image.alt = `Imagen de ${product.title}`;
    image.loading = "lazy";
    imageWrap.append(image);

    const info = document.createElement("div");
    info.className = "product-info";

    const category = document.createElement("span");
    category.className = "product-category";
    category.textContent = product.category || "Beauty";

    const title = document.createElement("h3");
    title.textContent = product.title;

    const description = document.createElement("p");
    description.className = "product-description";
    description.textContent = product.description;

    const bottom = document.createElement("div");
    bottom.className = "product-bottom";

    const price = document.createElement("span");
    price.className = "product-price";
    price.textContent = formatPrice(product.price);

    const button = document.createElement("button");
    button.className = "add-button";
    button.type = "button";
    button.textContent = "Agregar +";
    button.setAttribute("aria-label", `Agregar ${product.title} al carrito`);
    button.addEventListener("click", () => addToCart(product.id));

    bottom.append(price, button);
    info.append(category, title, description, bottom);
    card.append(imageWrap, info);
    productList.append(card);
  });
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  const existingItem = cart.find((item) => item.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: product.id,
      title: product.title,
      price: product.price,
      thumbnail: product.thumbnail,
      quantity: 1
    });
  }

  saveCart();
  renderCart();
  checkoutMessage.textContent = "";
}

function changeQuantity(productId, amount) {
  const item = cart.find((product) => product.id === productId);
  if (!item) return;

  item.quantity += amount;
  if (item.quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  saveCart();
  renderCart();
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCart();
  renderCart();
}

function renderCart() {
  cartItemsContainer.innerHTML = "";

  if (cart.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-cart";
    emptyMessage.textContent = "Todavía no agregaste productos.";
    cartItemsContainer.append(emptyMessage);
  }

  cart.forEach((item) => {
    const row = document.createElement("article");
    row.className = "cart-item";

    const image = document.createElement("img");
    image.src = item.thumbnail;
    image.alt = `Imagen de ${item.title}`;
    image.loading = "lazy";

    const details = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = item.title;
    const price = document.createElement("p");
    price.textContent = `${formatPrice(item.price)} c/u`;

    const controls = document.createElement("div");
    controls.className = "quantity-controls";

    const decrease = document.createElement("button");
    decrease.type = "button";
    decrease.textContent = "−";
    decrease.setAttribute("aria-label", `Disminuir cantidad de ${item.title}`);
    decrease.addEventListener("click", () => changeQuantity(item.id, -1));

    const quantity = document.createElement("span");
    quantity.textContent = item.quantity;
    quantity.setAttribute("aria-label", "Cantidad");

    const increase = document.createElement("button");
    increase.type = "button";
    increase.textContent = "+";
    increase.setAttribute("aria-label", `Aumentar cantidad de ${item.title}`);
    increase.addEventListener("click", () => changeQuantity(item.id, 1));

    controls.append(decrease, quantity, increase);
    details.append(title, price, controls);

    const actions = document.createElement("div");
    const lineTotal = document.createElement("p");
    lineTotal.textContent = formatPrice(item.price * item.quantity);
    const remove = document.createElement("button");
    remove.className = "remove-button";
    remove.type = "button";
    remove.textContent = "Eliminar";
    remove.addEventListener("click", () => removeFromCart(item.id));
    actions.append(lineTotal, remove);

    row.append(image, details, actions);
    cartItemsContainer.append(row);
  });

  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  cartCount.textContent = totalQuantity;
  cartSubtotal.textContent = formatPrice(totalPrice);
  cartTotal.textContent = formatPrice(totalPrice);
  checkoutButton.disabled = cart.length === 0;
}

checkoutButton.addEventListener("click", () => {
  if (cart.length === 0) return;

  checkoutMessage.textContent = "¡Compra de prueba realizada! Esta demostración no procesa pagos reales.";
  cart = [];
  saveCart();
  renderCart();
});

// Validación del formulario y envío a Formspree.
const contactForm = document.querySelector("#contact-form");
const contactFeedback = document.querySelector("#contact-feedback");

contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  contactFeedback.textContent = "";

  if (!contactForm.checkValidity()) {
    contactForm.reportValidity();
    contactFeedback.textContent = "Completá los campos correctamente antes de enviar.";
    return;
  }

  const formEndpoint = contactForm.getAttribute("action");
  if (formEndpoint.includes("TU_ID")) {
    contactFeedback.textContent = "Antes de enviar, reemplazá TU_ID por tu identificador de Formspree.";
    return;
  }

  const submitButton = contactForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = "Enviando...";

  try {
    const response = await fetch(formEndpoint, {
      method: "POST",
      body: new FormData(contactForm),
      headers: { Accept: "application/json" }
    });

    if (!response.ok) throw new Error("No se pudo enviar el formulario.");

    contactFeedback.textContent = "¡Gracias! Tu mensaje fue enviado correctamente.";
    contactForm.reset();
  } catch (error) {
    contactFeedback.textContent = "Hubo un problema al enviar el mensaje. Intentá nuevamente.";
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = 'Enviar mensaje <span aria-hidden="true">↗</span>';
  }
});

// Render inicial: recupera el carrito guardado aunque la API tarde en responder.
renderCart();
fetchProducts();
