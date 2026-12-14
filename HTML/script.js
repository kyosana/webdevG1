const ADDON_PRICE = 11;
let cart = [];
let currentDrink = { name: "", basePrice: 0, qty: 1 };

// DOM Elements
const modal = document.getElementById("addon-modal");
const modalDrinkName = document.getElementById("modal-drink-name");
const modalQty = document.getElementById("modal-qty");
const confirmAddBtn = document.getElementById("confirm-add-btn");
const addonCheckboxes = document.querySelectorAll("#addon-options input[type='checkbox']");
const cartItemsList = document.getElementById("cart-items");
const cartTotalEl = document.getElementById("cart-total");
const checkoutBtn = document.getElementById("checkout-btn");

// 1. Open customization modal when any drink button is clicked
document.querySelectorAll(".drink-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentDrink = {
      name: btn.dataset.name,
      basePrice: Number(btn.dataset.price),
      qty: 1,
    };

    // Reset modal UI
    modalDrinkName.textContent = currentDrink.name;
    modalQty.textContent = "1";
    addonCheckboxes.forEach((cb) => (cb.checked = false));
    updateModalTotal();

    modal.classList.remove("hidden");
  });
});

// 2. Calculate live price inside the modal
function getSelectedAddons() {
  return Array.from(addonCheckboxes)
    .filter((cb) => cb.checked)
    .map((cb) => cb.value);
}

function updateModalTotal() {
  const addonsCount = getSelectedAddons().length;
  const singleDrinkPrice = currentDrink.basePrice + addonsCount * ADDON_PRICE;
  const total = singleDrinkPrice * currentDrink.qty;
  confirmAddBtn.textContent = `Add to Order — ₱${total}`;
}

addonCheckboxes.forEach((cb) => cb.addEventListener("change", updateModalTotal));

document.getElementById("qty-plus").addEventListener("click", () => {
  currentDrink.qty++;
  modalQty.textContent = currentDrink.qty;
  updateModalTotal();
});

document.getElementById("qty-minus").addEventListener("click", () => {
  if (currentDrink.qty > 1) {
    currentDrink.qty--;
    modalQty.textContent = currentDrink.qty;
    updateModalTotal();
  }
});

document.getElementById("close-modal").addEventListener("click", () => {
  modal.classList.add("hidden");
});

// 3. Push customized drink into the cart array
confirmAddBtn.addEventListener("click", () => {
  const selectedAddons = getSelectedAddons();
  const unitPrice = currentDrink.basePrice + selectedAddons.length * ADDON_PRICE;

  cart.push({
    id: Date.now(),
    name: currentDrink.name,
    addons: selectedAddons,
    qty: currentDrink.qty,
    subtotal: unitPrice * currentDrink.qty,
  });

  modal.classList.add("hidden");
  renderCart();
});

// 4. Render Cart & Total
function renderCart() {
  cartItemsList.innerHTML = "";

  if (cart.length === 0) {
    cartItemsList.innerHTML = `<li class="empty-msg">No drinks added yet.</li>`;
    cartTotalEl.textContent = "₱0";
    checkoutBtn.disabled = true;
    return;
  }

  let grandTotal = 0;

  cart.forEach((item) => {
    grandTotal += item.subtotal;
    const li = document.createElement("li");
    li.className = "cart-item";

    const addonsText = item.addons.length
      ? `+ ${item.addons.join(", ")}`
      : "No add-ons";

    li.innerHTML = `
      <div>
        <div class="cart-item-title">${item.qty}x ${item.name}</div>
        <div class="cart-item-addons">${addonsText}</div>
      </div>
      <div style="text-align:right;">
        <div class="cart-item-title">₱${item.subtotal}</div>
        <button class="remove-item" onclick="removeItem(${item.id})">Remove</button>
      </div>
    `;
    cartItemsList.appendChild(li);
  });

  cartTotalEl.textContent = `₱${grandTotal}`;
  checkoutBtn.disabled = false;
}

window.removeItem = function (id) {
  cart = cart.filter((item) => item.id !== id);
  renderCart();
};

document.getElementById("clear-btn").addEventListener("click", () => {
  cart = [];
  renderCart();
});

// 5. Place Order Summary
checkoutBtn.addEventListener("click", () => {
  const summary = cart
    .map(
      (item) =>
        `${item.qty}x ${item.name}${
          item.addons.length ? ` (${item.addons.join(", ")})` : ""
        } - ₱${item.subtotal}`
    )
    .join("\n");

  alert(`Order Submitted to Isla Del Cafe!\n\n${summary}\n\nTotal: ${cartTotalEl.textContent}`);
  cart = [];
  renderCart();
});