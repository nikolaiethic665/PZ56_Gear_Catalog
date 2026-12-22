const list = document.querySelector("#list");
const status = document.querySelector("#status");
const count = document.querySelector("#count");
const search = document.querySelector("#search");
const category = document.querySelector("#category");
const sort = document.querySelector("#sort");
let allProducts = [];
function renderProducts(items) {
  list.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "По вашему запросу ничего не найдено.";
    list.append(empty);
    return;
  }
  for (const item of items) {
    const card = document.createElement("article");
    card.className = "item";
    const badge = document.createElement("span");
    badge.className = "pill";
    badge.textContent = item.category;
    const title = document.createElement("h3");
    title.textContent = item.name;
    const price = document.createElement("div");
    price.className = "price";
    price.textContent =
      new Intl.NumberFormat("ru-RU").format(item.price) + " ₽";
    const rating = document.createElement("p");
    rating.textContent = "Рейтинг: " + item.rating.toFixed(1);
    card.append(badge, title, price, rating);
    list.append(card);
  }
}
const minimumRating = document.querySelector("#minimum-rating");
const compare = {
  "price-asc": (a, b) => a.price - b.price,
  "price-desc": (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name, "ru"),
};

function applyFilters() {
  const query = search.value.trim().toLocaleLowerCase("ru");
  const visible = allProducts.filter((product) =>
    product.name.toLocaleLowerCase("ru").includes(query) &&
    (category.value === "all" || product.category === category.value) &&
    (!minimumRating.checked || product.rating >= 4.7)
  );
  if (compare[sort.value]) visible.sort(compare[sort.value]);
  renderProducts(visible);
  count.textContent = visible.length;
}

async function loadProducts() {
  try {
    const response = await fetch("/api/products");
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    allProducts = data.items;
    status.textContent = "Каталог получен с сервера.";
    applyFilters();
  } catch (error) {
    status.textContent = "Не удалось загрузить каталог: " + error.message;
    status.classList.add("error");
  }
}
search.addEventListener("input", applyFilters);
for (const control of [category, sort, minimumRating]) {
  control.addEventListener("change", applyFilters);
}
loadProducts();
