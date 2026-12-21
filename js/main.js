let allProducts = [];
let currentCategory = "all";
let currentKeyword = "";
let currentSort = "default";
let cartCount = 0;

const productListEl = document.getElementById("productList");
const productCountEl = document.getElementById("productCount");
const sectionTitleEl = document.getElementById("sectionTitle");
const navButtons = document.querySelectorAll(".nav-btn");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const sortSelect = document.getElementById("sortSelect");
const cartCountEl = document.getElementById("cartCount");

// JSON 데이터 불러오기
async function loadProducts() {
  try {
    const response = await fetch("json/products.json");
    if (!response.ok) {
      throw new Error(`HTTP 오류: ${response.status}`);
    }
    allProducts = await response.json();
    renderProducts();
  } catch (error) {
    console.error("상품 데이터를 불러오지 못했습니다:", error);
    productListEl.innerHTML = `
      <p class="empty-message">
        상품 데이터를 불러오지 못했습니다.<br />
        VS Code의 <strong>Live Server</strong>로 실행했는지 확인해 주세요.
      </p>
    `;
  }
}

// 필터 + 정렬 적용 후 화면 렌더링
function renderProducts() {
  let filtered = allProducts.filter((item) => {
    const matchCategory =
      currentCategory === "all" || item.category === currentCategory;
    const matchKeyword =
      item.name.toLowerCase().includes(currentKeyword) ||
      item.desc.toLowerCase().includes(currentKeyword);
    return matchCategory && matchKeyword;
  });

  if (currentSort === "low") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (currentSort === "high") {
    filtered.sort((a, b) => b.price - a.price);
  }

  productCountEl.textContent = `총 ${filtered.length}개`;

  if (filtered.length === 0) {
    productListEl.innerHTML = `
      <p class="empty-message">조건에 맞는 반찬이 없습니다.</p>
    `;
    return;
  }

  productListEl.innerHTML = filtered
    .map((item) => {
      const badgeHtml = item.badge
        ? `<span class="badge">${item.badge}</span>`
        : "";
      const discountHtml =
        item.discount > 0
          ? `<span class="discount">${item.discount}%</span>`
          : "";
      const originalPriceHtml =
        item.discount > 0
          ? `<span class="original-price">${item.originalPrice.toLocaleString()}원</span>`
          : "";

      return `
        <article class="product-card">
          <div class="thumb-wrap">
            ${badgeHtml}
            <img src="${item.image}" alt="${item.name}" loading="lazy" />
          </div>
          <div class="card-body">
            <h4 class="product-name">${item.name}</h4>
            <p class="product-desc">${item.desc}</p>
            <div class="price-row">
              ${discountHtml}
              <span class="price">${item.price.toLocaleString()}원</span>
              ${originalPriceHtml}
            </div>
            <button type="button" class="add-cart-btn" data-name="${item.name}">
              장바구니 담기
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

// 카테고리 버튼 이벤트
navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    navButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentCategory = btn.dataset.category;
    sectionTitleEl.textContent = btn.textContent;
    renderProducts();
  });
});

// 검색 이벤트
function handleSearch() {
  currentKeyword = searchInput.value.trim().toLowerCase();
  renderProducts();
}

searchBtn.addEventListener("click", handleSearch);
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleSearch();
});

// 정렬 이벤트
sortSelect.addEventListener("change", (e) => {
  currentSort = e.target.value;
  renderProducts();
});

// 장바구니 담기 이벤트 (이벤트 위임)
productListEl.addEventListener("click", (e) => {
  if (e.target.classList.contains("add-cart-btn")) {
    cartCount += 1;
    cartCountEl.textContent = cartCount;
    const itemName = e.target.dataset.name;
    alert(`'${itemName}'이(가) 장바구니에 담겼습니다.`);
  }
});

// 초기 실행
loadProducts();