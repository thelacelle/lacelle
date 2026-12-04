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

const kitsCatalog = [
    {
        id: "classico",
        nome: "Kit Presente Clássico",
        badge: "6x 80g",
        descricao: "6 cookies de 80g para presentear alguém especial!",
        imagem: "img/kit-presente-classico.jpg",
        limite: 6,
        precoEmbalagem: 3.99,
        precoBase: 51.99,
        opcoes: [
            {
                key: "tradicional",
                nome: "Tradicional (80g)",
                labelCurto: "Tradicional",
                descricao: "Cookie tradicional com gotas de chocolate.",
                preco: 8.00
            },
            {
                key: "tradicionalChoco",
                nome: "Tradicional Choco (80g)",
                labelCurto: "Tradicional Choco",
                descricao: "Cookie com massa e gotas de chocolate.",
                preco: 9.00
            }
        ]
    },
    {
        id: "especial",
        nome: "Kit Presente Especial",
        badge: "6x 100g",
        descricao: "6 cookies recheados de 100g para presentear alguém especial!",
        imagem: "img/kit-presente-especial.jpg",
        limite: 6,
        precoEmbalagem: 3.99,
        precoBase: 63.99,
        opcoes: [
            {
                key: "nutella",
                nome: "Nutella (100g)",
                labelCurto: "Nutella",
                descricao: "Cookie tradicional com recheio de Nutella.",
                preco: 12.50
            },
            {
                key: "kinder",
                nome: "Kinder Bueno (100g)",
                labelCurto: "Kinder Bueno",
                descricao: "Cookie tradicional com recheio de Kinder Bueno.",
                preco: 12.00
            },
            {
                key: "golden",
                nome: "Golden (100g)",
                labelCurto: "Golden",
                descricao: "Cookie tradicional com recheio de caramelo salgado.",
                preco: 10.00
            }
        ]
    }
];

const kitDrafts = {
    classico: { tradicional: 0, tradicionalChoco: 0 },
    especial: { nutella: 0, kinder: 0, golden: 0 }
};

let activeFilter = "todos";
const cartMap = new Map();
const kitsCart = [];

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

function getKitDraftTotalCount(kitId) {
    const draft = kitDrafts[kitId];
    return Object.values(draft).reduce((sum, qty) => sum + qty, 0);
}

function getKitDraftPrice(kitConfig) {
    const draft = kitDrafts[kitConfig.id];
    const cookiesTotal = kitConfig.opcoes.reduce((sum, opt) => {
        return sum + ((draft[opt.key] || 0) * opt.preco);
    }, 0);
    return cookiesTotal + kitConfig.precoEmbalagem;
}

function updateKitDraft(kitId, flavorKey, delta) {
    const kitConfig = kitsCatalog.find(k => k.id === kitId);
    if (!kitConfig) return;

    const totalSelected = getKitDraftTotalCount(kitId);
    const currentFlavorCount = kitDrafts[kitId][flavorKey] || 0;

    if (delta > 0 && totalSelected >= kitConfig.limite) return;
    if (delta < 0 && currentFlavorCount <= 0) return;

    kitDrafts[kitId][flavorKey] = currentFlavorCount + delta;
    renderCatalog();
}

function addKitToCart(kitId) {
    const kitConfig = kitsCatalog.find(k => k.id === kitId);
    if (!kitConfig) return;
    if (getKitDraftTotalCount(kitId) !== kitConfig.limite) return;

    const draft = kitDrafts[kitId];
    const parts = [];
    kitConfig.opcoes.forEach(opt => {
        const count = draft[opt.key] || 0;
        if (count > 0) {
            parts.push(`${count}x ${opt.labelCurto}`);
        }
    });

    const detStr = `${parts.join(" + ")} + Embalagem`;
    const unitPrice = getKitDraftPrice(kitConfig);

    const existingKit = kitsCart.find(k => k.nome === kitConfig.nome && k.detalhes === detStr);
    if (existingKit) {
        existingKit.qty += 1;
    } else {
        kitsCart.push({
            id: `kit-${kitId}-${Date.now()}`,
            nome: kitConfig.nome,
            detalhes: detStr,
            precoUnitario: unitPrice,
            qty: 1
        });
    }

    kitConfig.opcoes.forEach(opt => {
        kitDrafts[kitId][opt.key] = 0;
    });

    renderCatalog();
    updateCartSummary();
}

function updateKitCartQuantity(cartKitId, delta) {
    const index = kitsCart.findIndex(k => k.id === cartKitId);
    if (index === -1) return;

    kitsCart[index].qty += delta;
    if (kitsCart[index].qty <= 0) {
        kitsCart.splice(index, 1);
    }

    updateCartSummary();
}

function renderKitSection() {
    cookiesGrid.innerHTML = "";

    kitsCatalog.forEach(kitConfig => {
        const totalSelected = getKitDraftTotalCount(kitConfig.id);
        const isComplete = totalSelected === kitConfig.limite;
        const currentPrice = getKitDraftPrice(kitConfig);
        const draft = kitDrafts[kitConfig.id];

        const flavorsMarkup = kitConfig.opcoes.map(opt => {
            const count = draft[opt.key] || 0;
            return `
                <div class="kit-flavor-row">
                    <div class="kit-flavor-meta">
                        <strong>${opt.nome}</strong>
                        <small>${opt.descricao}</small>
                    </div>
                    <div class="kit-mini-control">
                        <button type="button" data-kit-id="${kitConfig.id}" data-kit-dec="${opt.key}" ${count === 0 ? "disabled" : ""}>−</button>
                        <span>${count}</span>
                        <button type="button" data-kit-id="${kitConfig.id}" data-kit-inc="${opt.key}" ${isComplete ? "disabled" : ""}>+</button>
                    </div>
                </div>
            `;
        }).join("");

        const card = document.createElement("article");
        card.className = "product-card kit-card";
        card.innerHTML = `
            <div class="product-photo-container">
                <img src="${kitConfig.imagem}" alt="${kitConfig.nome}">
                <span class="weight-pill">${kitConfig.badge}</span>
            </div>
            <div class="product-info">
                <h3 class="product-name">${kitConfig.nome}</h3>
                <p class="product-desc">${kitConfig.descricao}</p>

                <div class="kit-selector-box">
                    <div class="kit-selector-header">
                        <span class="kit-counter-badge ${isComplete ? "complete" : ""}">${totalSelected}/${kitConfig.limite}</span>
                    </div>
                    <div class="kit-selector-body">
                        ${flavorsMarkup}
                        <div class="kit-packaging-row">
                            <span>Embalagem para presente</span>
                            <strong>${formatBRL(kitConfig.precoEmbalagem)}</strong>
                        </div>
                    </div>
                </div>

                <div class="kit-price-row">
                    <span>Valor do kit</span>
                    <div class="product-price">${totalSelected > 0 ? formatBRL(currentPrice) : `A partir de ${formatBRL(kitConfig.precoBase)}`}</div>
                </div>

                <button type="button" class="btn-add-direct" data-action="add-kit" data-kit-id="${kitConfig.id}" ${!isComplete ? "disabled" : ""}>
                    ${isComplete ? "+ Adicionar Kit à Sacola" : `Selecione mais ${kitConfig.limite - totalSelected} cookie(s)`}
                </button>
            </div>
        `;

        cookiesGrid.appendChild(card);
    });
}

function renderCatalog() {
    if (activeFilter === "kits") {
        renderKitSection();
        return;
    }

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
    const kitDec = event.target.closest("button[data-kit-dec]");
    if (kitDec) {
        updateKitDraft(kitDec.dataset.kitId, kitDec.dataset.kitDec, -1);
        return;
    }

    const kitInc = event.target.closest("button[data-kit-inc]");
    if (kitInc) {
        updateKitDraft(kitInc.dataset.kitId, kitInc.dataset.kitInc, 1);
        return;
    }

    const addKitBtn = event.target.closest('button[data-action="add-kit"]');
    if (addKitBtn) {
        addKitToCart(addKitBtn.dataset.kitId);
        return;
    }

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

    kitsCart.forEach(kit => {
        totalCount += kit.qty;
        totalAmount += kit.precoUnitario * kit.qty;
    });

    document.getElementById("floating-count").textContent = totalCount === 1 ? "1 item selecionado" : `${totalCount} itens selecionados`;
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

    if (cartMap.size === 0 && kitsCart.length === 0) {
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

    kitsCart.forEach(kit => {
        const row = document.createElement("div");
        row.className = "drawer-item-row";
        row.innerHTML = `
            <div class="drawer-item-details">
                <h4>${kit.nome}</h4>
                <small class="drawer-item-sub">${kit.detalhes}</small>
                <span>${formatBRL(kit.precoUnitario * kit.qty)}</span>
            </div>
            <div class="drawer-qty-actions">
                <button type="button" data-kit-drawer-dec="${kit.id}">−</button>
                <strong>${kit.qty}</strong>
                <button type="button" data-kit-drawer-inc="${kit.id}">+</button>
            </div>
        `;
        drawerItems.appendChild(row);
    });
}

document.getElementById("drawer-items").addEventListener("click", (event) => {
    const decBtn = event.target.closest("[data-drawer-dec]");
    const incBtn = event.target.closest("[data-drawer-inc]");
    const kitDecBtn = event.target.closest("[data-kit-drawer-dec]");
    const kitIncBtn = event.target.closest("[data-kit-drawer-inc]");

    if (decBtn) updateItemQuantity(Number(decBtn.dataset.drawerDec), -1);
    if (incBtn) updateItemQuantity(Number(incBtn.dataset.drawerInc), 1);
    if (kitDecBtn) updateKitCartQuantity(kitDecBtn.dataset.kitDrawerDec, -1);
    if (kitIncBtn) updateKitCartQuantity(kitIncBtn.dataset.kitDrawerInc, 1);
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
    if (cartMap.size === 0 && kitsCart.length === 0) return;

    const orderLines = [];
    cartMap.forEach((qty, id) => {
        const cookie = cookiesCatalog.find(c => c.id === id);
        if (cookie) {
            orderLines.push(`• ${qty}x ${cookie.nome} (${cookie.peso}) - ${formatBRL(cookie.preco * qty)}`);
        }
    });

    kitsCart.forEach(kit => {
        orderLines.push(`• ${kit.qty}x ${kit.nome} [${kit.detalhes}] - ${formatBRL(kit.precoUnitario * kit.qty)}`);
    });

    const totalText = document.getElementById("drawer-total").textContent;
    const text = encodeURIComponent(`Olá! Gostaria de fazer um pedido na LACELLE:\n\n${orderLines.join("\n")}\n\nTotal: ${totalText}`);
    window.open(`https://wa.me/5511999999999?text=${text}`, "_blank");
});

renderCatalog();
