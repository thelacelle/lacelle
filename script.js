const cookiesCatalog = [
    {
        id: 1,
        nome: "Tradicional",
        categoria: "tradicionais",
        peso: "80g",
        preco: 8.00,
        descricao: "Cookie tradicional com gotas de chocolate.",
        imagem: "img/cookie-tradicional.jpg"
    },
    {
        id: 2,
        nome: "Tradicional Choco",
        categoria: "tradicionais",
        peso: "80g",
        preco: 9.00,
        descricao: "Cookie com massa e gotas de chocolate.",
        imagem: "img/cookie-tradicional-choco.jpg"
    },
    {
        id: 3,
        nome: "Kinder Bueno",
        categoria: "recheados",
        peso: "100g",
        preco: 12.00,
        descricao: "Cookie tradicional com recheio de Kinder Bueno.",
        imagem: "img/cookie-kinder.jpg"
    },
    {
        id: 4,
        nome: "Double Choco",
        categoria: "recheados",
        peso: "100g",
        preco: 13.50,
        descricao: "Cookie com massa de chocolate com recheio de Nutella.",
        imagem: "img/cookie-double-choco.jpg"
    },
    {
        id: 5,
        nome: "Nutella",
        categoria: "recheados",
        peso: "100g",
        preco: 12.50,
        descricao: "Cookie tradicional com recheio de Nutella.",
        imagem: "img/cookie-nutella.jpg"
    },
    {
        id: 6,
        nome: "Cappuccino",
        categoria: "recheados",
        peso: "100g",
        preco: 11.00,
        descricao: "Cookie tradicional com creme de café suave.",
        imagem: "img/cookie-cappuccino.jpg"
    },
    {
        id: 7,
        nome: "Golden",
        categoria: "recheados",
        peso: "100g",
        preco: 10.00,
        descricao: "Cookie tradicional com recheio de caramelo salgado.",
        imagem: "img/cookie-golden.jpg"
    }
];

let activeFilter = "todos";
const cartMap = new Map();

const splashScreen = document.getElementById("splash-screen");
const menuScreen = document.getElementById("menu-screen");
const cookiesGrid = document.getElementById("cookies-grid");
const floatingCartBar = document.getElementById("floating-cart-bar");
const drawerBackdrop = document.getElementById("cart-drawer-backdrop");

function formatBRL(value) {
    return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function goToMenu() {
    splashScreen.classList.add("leave");
    setTimeout(() => {
        splashScreen.classList.add("hidden");
        menuScreen.classList.remove("hidden");
    }, 600);
}

document.getElementById("btn-enter").addEventListener("click", goToMenu);

document.getElementById("btn-back-splash").addEventListener("click", () => {
    menuScreen.classList.add("hidden");
    splashScreen.classList.remove("hidden", "leave");
});

function updateItemQuantity(cookieId, delta) {
    const currentQty = cartMap.get(cookieId) || 0;
    const nextQty = currentQty + delta;

    if (nextQty <= 0) {
        cartMap.delete(cookieId);
    } else {
        cartMap.set(cookieId, nextQty);
    }

    renderCatalog();
    updateCartSummary();
}

function renderCatalog() {
    cookiesGrid.innerHTML = "";

    const filteredList = cookiesCatalog.filter(cookie => {
        return activeFilter === "todos" || cookie.categoria === activeFilter;
    });

    filteredList.forEach(cookie => {
        const qtyInCart = cartMap.get(cookie.id) || 0;

        const card = document.createElement("article");
        card.className = "product-card";

        const actionMarkup = qtyInCart === 0
            ? `<button type="button" class="btn-add-direct" data-action="add" data-id="${cookie.id}">+ Adicionar</button>`
            : `<div class="card-qty-control">
                   <button type="button" data-action="dec" data-id="${cookie.id}">−</button>
                   <span>${qtyInCart}</span>
                   <button type="button" data-action="inc" data-id="${cookie.id}">+</button>
               </div>`;

        card.innerHTML = `
            <div class="product-photo-container">
                <img src="${cookie.imagem}" alt="Cookie ${cookie.nome}">
                <span class="weight-pill">${cookie.peso}</span>
            </div>
            <div class="product-info">
                <h3 class="product-name">${cookie.nome}</h3>
                <p class="product-desc">${cookie.descricao}</p>
                <div class="product-price">${formatBRL(cookie.preco)}</div>
                ${actionMarkup}
            </div>
        `;

        cookiesGrid.appendChild(card);
    });
}

cookiesGrid.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-action]");
    if (!btn) return;

    const id = Number(btn.dataset.id);
    const action = btn.dataset.action;

    if (action === "add" || action === "inc") {
        updateItemQuantity(id, 1);
    } else if (action === "dec") {
        updateItemQuantity(id, -1);
    }
});

document.querySelectorAll(".filter-tab").forEach(tab => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".filter-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        activeFilter = tab.dataset.filter;
        renderCatalog();
    });
});

function updateCartSummary() {
    let totalCount = 0;
    let totalAmount = 0;

    cartMap.forEach((qty, id) => {
        const cookie = cookiesCatalog.find(c => c.id === id);
        if (cookie) {
            totalCount += qty;
            totalAmount += cookie.preco * qty;
        }
    });

    document.getElementById("floating-count").textContent = totalCount === 1 ? "1 cookie selecionado" : `${totalCount} cookies selecionados`;
    document.getElementById("floating-total").textContent = formatBRL(totalAmount);
    document.getElementById("drawer-total").textContent = formatBRL(totalAmount);

    if (totalCount > 0) {
        floatingCartBar.classList.remove("hidden");
        menuScreen.classList.add("has-cart");
    } else {
        floatingCartBar.classList.add("hidden");
        menuScreen.classList.remove("has-cart");
    }

    renderDrawerItems();
}

function renderDrawerItems() {
    const drawerItems = document.getElementById("drawer-items");
    drawerItems.innerHTML = "";

    if (cartMap.size === 0) {
        drawerItems.innerHTML = `<p style="font-size: 13px; color: #6E5849;">Sua sacola está vazia no momento.</p>`;
        return;
    }

    cartMap.forEach((qty, id) => {
        const cookie = cookiesCatalog.find(c => c.id === id);
        if (!cookie) return;

        const row = document.createElement("div");
        row.className = "drawer-item-row";
        row.innerHTML = `
            <div class="drawer-item-details">
                <h4>${cookie.nome} (${cookie.peso})</h4>
                <span>${formatBRL(cookie.preco * qty)}</span>
            </div>
            <div class="drawer-qty-actions">
                <button type="button" data-drawer-dec="${cookie.id}">−</button>
                <strong>${qty}</strong>
                <button type="button" data-drawer-inc="${cookie.id}">+</button>
            </div>
        `;
        drawerItems.appendChild(row);
    });
}

document.getElementById("drawer-items").addEventListener("click", (event) => {
    const decBtn = event.target.closest("[data-drawer-dec]");
    const incBtn = event.target.closest("[data-drawer-inc]");

    if (decBtn) updateItemQuantity(Number(decBtn.dataset.drawerDec), -1);
    if (incBtn) updateItemQuantity(Number(incBtn.dataset.drawerInc), 1);
});

document.getElementById("btn-view-bag").addEventListener("click", () => {
    renderDrawerItems();
    drawerBackdrop.classList.remove("hidden");
});

document.getElementById("btn-close-drawer").addEventListener("click", () => {
    drawerBackdrop.classList.add("hidden");
});

drawerBackdrop.addEventListener("click", (event) => {
    if (event.target === drawerBackdrop) {
        drawerBackdrop.classList.add("hidden");
    }
});

document.getElementById("btn-whatsapp-order").addEventListener("click", () => {
    if (cartMap.size === 0) return;

    const orderLines = [];
    cartMap.forEach((qty, id) => {
        const cookie = cookiesCatalog.find(c => c.id === id);
        if (cookie) {
            orderLines.push(`• ${qty}x ${cookie.nome} (${cookie.peso}) - ${formatBRL(cookie.preco * qty)}`);
        }
    });

    const totalText = document.getElementById("drawer-total").textContent;
    const text = encodeURIComponent(`Olá! Gostaria de fazer um pedido na LACELLE:\n\n${orderLines.join("\n")}\n\nTotal: ${totalText}`);
    window.open(`https://wa.me/5511999999999?text=${text}`, "_blank");
});

renderCatalog();
