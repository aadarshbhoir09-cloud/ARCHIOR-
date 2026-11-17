// Wosti Multi Cuisine Family Restaurant - Interactive App Engine

document.addEventListener('DOMContentLoaded', () => {
  // State
  let currentCategory = 'all';
  let currentDiet = 'all';
  let searchQuery = '';
  let maxPrice = 2000;
  let cart = JSON.parse(localStorage.getItem('wosti_cart')) || [];
  let favorites = JSON.parse(localStorage.getItem('wosti_favs')) || ['fav-1', 'fav-2', 'fav-3', 'fav-4'];

  // DOM Elements
  const categoryContainer = document.getElementById('category-tabs');
  const menuGrid = document.getElementById('menu-items-grid');
  const searchInput = document.getElementById('search-input');
  const clearSearchBtn = document.getElementById('clear-search');
  const dietFilterButtons = document.querySelectorAll('.diet-filter-btn');
  const activeCountBadge = document.getElementById('active-dish-count');
  const emptyState = document.getElementById('empty-state');
  
  // Cart & Floating Bar Elements
  const floatingCartBar = document.getElementById('floating-cart-bar');
  const cartCountBadges = document.querySelectorAll('.cart-count-badge');
  const cartTotalDisplay = document.getElementById('cart-total-display');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartDrawerOverlay = document.getElementById('cart-drawer-overlay');
  const closeCartBtn = document.getElementById('close-cart-btn');
  const cartItemsList = document.getElementById('cart-items-list');
  const cartSubtotalEl = document.getElementById('cart-subtotal');
  const cartTaxEl = document.getElementById('cart-tax');
  const cartGrandTotalEl = document.getElementById('cart-grand-total');
  const whatsappOrderBtn = document.getElementById('whatsapp-order-btn');
  const clearCartBtn = document.getElementById('clear-cart-btn');

  // Reservation Elements
  const reserveModal = document.getElementById('reserve-modal');
  const reserveModalOverlay = document.getElementById('reserve-modal-overlay');
  const closeReserveBtn = document.getElementById('close-reserve-btn');
  const openReserveBtns = document.querySelectorAll('.open-reserve-btn');
  const reservationForm = document.getElementById('reservation-form');

  // Initialize
  renderCategoryTabs();
  renderMenuItems();
  updateCartUI();
  setupEventListeners();

  // Render Categories
  function renderCategoryTabs() {
    if (!categoryContainer) return;
    categoryContainer.innerHTML = '';

    MENU_CATEGORIES.forEach(cat => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `category-tab flex-shrink-0 px-4 py-2.5 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-2 border border-stone-200 bg-white hover:border-[#CEE67D] ${cat.id === currentCategory ? 'active ring-2 ring-[#0F2C20]' : 'text-stone-700'}`;
      btn.dataset.category = cat.id;

      btn.innerHTML = `
        <span>${cat.name}</span>
        <span class="count-badge text-xs px-2 py-0.5 rounded-full font-semibold ${cat.id === currentCategory ? 'bg-[#CEE67D] text-[#0A1F17]' : 'bg-stone-100 text-stone-600'}">${cat.count}</span>
      `;

      btn.addEventListener('click', () => {
        currentCategory = cat.id;
        document.querySelectorAll('.category-tab').forEach(b => {
          b.classList.remove('active', 'ring-2', 'ring-[#0F2C20]');
          const badge = b.querySelector('.count-badge');
          if (badge) {
            badge.className = 'count-badge text-xs px-2 py-0.5 rounded-full font-semibold bg-stone-100 text-stone-600';
          }
        });
        btn.classList.add('active', 'ring-2', 'ring-[#0F2C20]');
        const activeBadge = btn.querySelector('.count-badge');
        if (activeBadge) {
          activeBadge.className = 'count-badge text-xs px-2 py-0.5 rounded-full font-semibold bg-[#CEE67D] text-[#0A1F17]';
        }

        // Scroll category button smoothly into center of container
        btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        renderMenuItems();
      });

      categoryContainer.appendChild(btn);
    });
  }

  // Filter Dishes
  function getFilteredItems() {
    return MENU_ITEMS.filter(item => {
      // Category filter
      if (currentCategory === 'chefs-picks') {
        if (!item.chefSpecial) return false;
      } else if (currentCategory !== 'all' && item.category !== currentCategory) {
        return false;
      }

      // Diet filter
      if (currentDiet === 'veg' && item.diet !== 'veg') return false;
      if (currentDiet === 'nonveg' && item.diet !== 'nonveg') return false;
      if (currentDiet === 'egg' && item.diet !== 'egg') return false;
      if (currentDiet === 'bestseller' && !item.bestseller) return false;
      if (currentDiet === 'chef' && !item.chefSpecial) return false;

      // Search Query
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase().trim();
        const matchName = item.name.toLowerCase().includes(q);
        const matchCategory = item.categoryName.toLowerCase().includes(q);
        const matchDesc = item.description ? item.description.toLowerCase().includes(q) : false;
        if (!matchName && !matchCategory && !matchDesc) return false;
      }

      return true;
    });
  }

  // Render Menu Items
  function renderMenuItems() {
    if (!menuGrid) return;
    const items = getFilteredItems();

    if (activeCountBadge) {
      activeCountBadge.textContent = `${items.length} ${items.length === 1 ? 'Dish' : 'Dishes'} Available`;
    }

    if (items.length === 0) {
      menuGrid.innerHTML = '';
      if (emptyState) emptyState.classList.remove('hidden');
      return;
    } else {
      if (emptyState) emptyState.classList.add('hidden');
    }

    menuGrid.innerHTML = '';

    // Group items by category if "all" is selected, else render directly
    items.forEach(item => {
      const card = document.createElement('div');
      card.className = 'dish-card bg-white rounded-2xl p-4 sm:p-5 border border-stone-200/80 hover:border-[#CEE67D] flex flex-col justify-between shadow-sm transition-all duration-300 relative group';

      // Diet badge class
      const dietClass = item.diet === 'veg' ? 'diet-icon-veg' : item.diet === 'nonveg' ? 'diet-icon-nonveg' : 'diet-icon-egg';
      const dietLabel = item.diet === 'veg' ? 'Pure Veg' : item.diet === 'nonveg' ? 'Non-Veg' : 'Egg';

      // Check if in cart
      const cartItem = cart.find(c => c.id === item.id);
      const isFav = favorites.includes(item.id);

      card.innerHTML = `
        <div>
          <!-- Header with Diet indicator & Badges -->
          <div class="flex items-start justify-between gap-2 mb-2.5">
            <div class="flex items-center gap-2">
              <span class="${dietClass}" title="${dietLabel}"></span>
              ${item.bestseller ? '<span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">Bestseller</span>' : ''}
              ${item.chefSpecial ? '<span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">Chef Special</span>' : ''}
              ${item.spicy ? '<span class="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-red-50 text-red-600 border border-red-200" title="Spicy Dish">🌶️ Hot</span>' : ''}
            </div>
            
            <button type="button" class="favorite-toggle text-stone-300 hover:text-red-500 transition-colors p-1" data-id="${item.id}" title="${isFav ? 'Remove from favorites' : 'Add to favorites'}">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 ${isFav ? 'text-red-500 fill-current' : 'fill-none stroke-current'}" viewBox="0 0 24 24" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>
          </div>

          <!-- Dish Title -->
          <h3 class="font-serif-luxury text-lg font-bold text-[#0F2C20] group-hover:text-emerald-900 transition-colors leading-snug">
            ${item.name}
          </h3>

          <!-- Category label -->
          <p class="text-xs text-stone-400 font-medium mt-0.5 mb-2">${item.categoryName}</p>

          <!-- Description -->
          <p class="text-xs text-stone-500 leading-relaxed line-clamp-2 mb-4">
            ${item.description || 'Prepared fresh with chef\'s secret spices and finest ingredients.'}
          </p>
        </div>

        <!-- Footer: Price and Add to Plate Button -->
        <div class="pt-3 border-t border-stone-100 flex items-center justify-between mt-auto">
          <div>
            <span class="text-xs text-stone-400 block font-normal">Price</span>
            <span class="text-lg font-extrabold text-[#0F2C20]">₹${item.price.toFixed(2)}</span>
          </div>

          <div class="cart-action-container" data-id="${item.id}">
            ${cartItem ? `
              <div class="inline-flex items-center bg-[#0F2C20] text-white rounded-full p-1 shadow-sm">
                <button type="button" class="qty-btn-minus w-7 h-7 flex items-center justify-center rounded-full hover:bg-[#183C2D] text-white font-bold transition-colors" data-id="${item.id}">−</button>
                <span class="px-2.5 text-xs font-bold text-[#CEE67D]">${cartItem.qty}</span>
                <button type="button" class="qty-btn-plus w-7 h-7 flex items-center justify-center rounded-full hover:bg-[#183C2D] text-white font-bold transition-colors" data-id="${item.id}">+</button>
              </div>
            ` : `
              <button type="button" class="add-to-plate-btn px-4 py-2 rounded-full text-xs font-bold bg-[#CEE67D] text-[#0A1F17] hover:bg-[#BFDE61] hover:shadow-md transition-all duration-200 flex items-center gap-1.5" data-id="${item.id}">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clip-rule="evenodd" />
                </svg>
                <span>Add</span>
              </button>
            `}
          </div>
        </div>
      `;

      menuGrid.appendChild(card);
    });

    bindItemCardEvents();
  }

  // Event bindings for dynamic cards
  function bindItemCardEvents() {
    // Add to plate
    document.querySelectorAll('.add-to-plate-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.dataset.id;
        addToCart(id);
      });
    });

    // Plus quantity
    document.querySelectorAll('.qty-btn-plus').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.dataset.id;
        updateItemQty(id, 1);
      });
    });

    // Minus quantity
    document.querySelectorAll('.qty-btn-minus').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = btn.dataset.id;
        updateItemQty(id, -1);
      });
    });

    // Favorites
    document.querySelectorAll('.favorite-toggle').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.id;
        toggleFavorite(id);
      });
    });
  }

  // Cart operations
  function addToCart(id) {
    const item = MENU_ITEMS.find(i => i.id === id);
    if (!item) return;

    const existing = cart.find(c => c.id === id);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({
        id: item.id,
        name: item.name,
        price: item.price,
        diet: item.diet,
        category: item.categoryName,
        qty: 1
      });
    }

    saveCart();
    updateCartUI();
    renderMenuItems();
    showToast(`Added ${item.name} to plate!`);
  }

  function updateItemQty(id, delta) {
    const index = cart.findIndex(c => c.id === id);
    if (index === -1) return;

    cart[index].qty += delta;
    if (cart[index].qty <= 0) {
      cart.splice(index, 1);
      showToast('Item removed from plate');
    }

    saveCart();
    updateCartUI();
    renderMenuItems();
    renderCartDrawerItems();
  }

  function toggleFavorite(id) {
    const idx = favorites.indexOf(id);
    if (idx > -1) {
      favorites.splice(idx, 1);
      showToast('Removed from favorites');
    } else {
      favorites.push(id);
      showToast('Saved to favorites! ❤️');
    }
    localStorage.setItem('wosti_favs', JSON.stringify(favorites));
    renderMenuItems();
  }

  function saveCart() {
    localStorage.setItem('wosti_cart', JSON.stringify(cart));
  }

  function updateCartUI() {
    const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
    const tax = subtotal * 0.05; // 5% GST
    const grandTotal = subtotal + tax;

    // Badges
    cartCountBadges.forEach(b => {
      b.textContent = totalItems;
      if (totalItems > 0) {
        b.classList.remove('hidden');
      } else {
        b.classList.add('hidden');
      }
    });

    if (cartTotalDisplay) {
      cartTotalDisplay.textContent = `₹${subtotal.toFixed(2)}`;
    }

    // Floating Bar Visibility
    if (floatingCartBar) {
      if (totalItems > 0) {
        floatingCartBar.classList.remove('translate-y-24', 'opacity-0', 'pointer-events-none');
        floatingCartBar.classList.add('translate-y-0', 'opacity-100');
      } else {
        floatingCartBar.classList.add('translate-y-24', 'opacity-0', 'pointer-events-none');
        floatingCartBar.classList.remove('translate-y-0', 'opacity-100');
      }
    }

    // Drawer Totals
    if (cartSubtotalEl) cartSubtotalEl.textContent = `₹${subtotal.toFixed(2)}`;
    if (cartTaxEl) cartTaxEl.textContent = `₹${tax.toFixed(2)}`;
    if (cartGrandTotalEl) cartGrandTotalEl.textContent = `₹${grandTotal.toFixed(2)}`;
  }

  function renderCartDrawerItems() {
    if (!cartItemsList) return;

    if (cart.length === 0) {
      cartItemsList.innerHTML = `
        <div class="text-center py-12 text-stone-400">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 mx-auto mb-3 opacity-40 text-[#0F2C20]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <p class="font-serif-luxury text-lg text-stone-700">Your Plate is Empty</p>
          <p class="text-xs text-stone-500 mt-1">Explore our 200+ multi-cuisine dishes and add your favorites!</p>
        </div>
      `;
      return;
    }

    cartItemsList.innerHTML = '';
    cart.forEach(item => {
      const dietClass = item.diet === 'veg' ? 'diet-icon-veg' : item.diet === 'nonveg' ? 'diet-icon-nonveg' : 'diet-icon-egg';
      const li = document.createElement('div');
      li.className = 'flex items-center justify-between p-3.5 bg-stone-50 rounded-xl border border-stone-200/80';

      li.innerHTML = `
        <div class="flex items-center gap-3">
          <span class="${dietClass} flex-shrink-0"></span>
          <div>
            <h4 class="text-sm font-bold text-[#0F2C20] leading-snug">${item.name}</h4>
            <span class="text-xs text-stone-500 font-medium">₹${item.price.toFixed(2)} each</span>
          </div>
        </div>

        <div class="flex items-center gap-3">
          <div class="inline-flex items-center bg-white border border-stone-300 rounded-full p-0.5">
            <button type="button" class="drawer-qty-minus w-6 h-6 flex items-center justify-center rounded-full hover:bg-stone-100 text-stone-700 text-xs font-bold" data-id="${item.id}">−</button>
            <span class="px-2 text-xs font-bold text-stone-900">${item.qty}</span>
            <button type="button" class="drawer-qty-plus w-6 h-6 flex items-center justify-center rounded-full hover:bg-stone-100 text-stone-700 text-xs font-bold" data-id="${item.id}">+</button>
          </div>
          <span class="text-sm font-extrabold text-[#0F2C20] w-16 text-right">₹${(item.price * item.qty).toFixed(2)}</span>
        </div>
      `;

      cartItemsList.appendChild(li);
    });

    // Drawer qty listeners
    cartItemsList.querySelectorAll('.drawer-qty-plus').forEach(b => {
      b.addEventListener('click', () => updateItemQty(b.dataset.id, 1));
    });
    cartItemsList.querySelectorAll('.drawer-qty-minus').forEach(b => {
      b.addEventListener('click', () => updateItemQty(b.dataset.id, -1));
    });
  }

  // Event Listeners setup
  function setupEventListeners() {
    // Live Search
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        searchQuery = e.target.value;
        if (clearSearchBtn) {
          if (searchQuery.length > 0) {
            clearSearchBtn.classList.remove('hidden');
          } else {
            clearSearchBtn.classList.add('hidden');
          }
        }
        renderMenuItems();
      });
    }

    if (clearSearchBtn) {
      clearSearchBtn.addEventListener('click', () => {
        searchQuery = '';
        if (searchInput) searchInput.value = '';
        clearSearchBtn.classList.add('hidden');
        renderMenuItems();
      });
    }

    // Dietary filter pills
    dietFilterButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        dietFilterButtons.forEach(b => {
          b.classList.remove('active', 'bg-[#0F2C20]', 'text-white');
          b.classList.add('bg-white', 'text-stone-700');
        });
        btn.classList.add('active', 'bg-[#0F2C20]', 'text-white');
        btn.classList.remove('bg-white', 'text-stone-700');

        currentDiet = btn.dataset.diet;
        renderMenuItems();
      });
    });

    // Open/Close Cart Drawer
    const openCartTriggers = document.querySelectorAll('.open-cart-btn, #floating-cart-bar');
    openCartTriggers.forEach(btn => {
      btn.addEventListener('click', (e) => {
        // Prevent opening if clicking on an interactive inner element
        if (e.target.closest('button') && !e.target.closest('.open-cart-btn') && e.target.id !== 'floating-cart-bar') return;
        openCartDrawer();
      });
    });

    if (closeCartBtn) closeCartBtn.addEventListener('click', closeCartDrawer);
    if (cartDrawerOverlay) cartDrawerOverlay.addEventListener('click', closeCartDrawer);

    // Clear cart
    if (clearCartBtn) {
      clearCartBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear your current plate?')) {
          cart = [];
          saveCart();
          updateCartUI();
          renderMenuItems();
          renderCartDrawerItems();
          showToast('Plate cleared');
        }
      });
    }

    // WhatsApp Order Dispatch
    if (whatsappOrderBtn) {
      whatsappOrderBtn.addEventListener('click', () => {
        if (cart.length === 0) {
          alert('Please add dishes to your plate before ordering!');
          return;
        }

        const phone = '919664051701'; // Restaurant phone
        let message = `🍽️ *New Order / Inquiry - Wosti Restaurant*\n`;
        message += `📍 *Location:* Khandeshwar, Panvel\n`;
        message += `━━━━━━━━━━━━━━━━━━━━━\n\n`;

        cart.forEach((item, idx) => {
          const type = item.diet === 'veg' ? '🟢' : item.diet === 'nonveg' ? '🔴' : '🟡';
          message += `${idx + 1}. ${type} *${item.name}* x ${item.qty} = ₹${(item.price * item.qty).toFixed(2)}\n`;
        });

        const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
        const tax = subtotal * 0.05;
        const total = subtotal + tax;

        message += `\n━━━━━━━━━━━━━━━━━━━━━\n`;
        message += `*Subtotal:* ₹${subtotal.toFixed(2)}\n`;
        message += `*Estimated GST (5%):* ₹${tax.toFixed(2)}\n`;
        message += `*Total Amount:* ₹${total.toFixed(2)}\n\n`;
        message += `💬 *Note:* Please confirm availability and preparation time. Thank you!`;

        const encoded = encodeURIComponent(message);
        window.open(`https://wa.me/${phone}?text=${encoded}`, '_blank');
      });
    }

    // Reservation Modal Controls
    openReserveBtns.forEach(btn => {
      btn.addEventListener('click', openReserveModal);
    });

    if (closeReserveBtn) closeReserveBtn.addEventListener('click', closeReserveModal);
    if (reserveModalOverlay) reserveModalOverlay.addEventListener('click', closeReserveModal);

    // Reservation Form Submission
    if (reservationForm) {
      reservationForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('res-name').value;
        const phone = document.getElementById('res-phone').value;
        const date = document.getElementById('res-date').value;
        const time = document.getElementById('res-time').value;
        const guests = document.getElementById('res-guests').value;
        const notes = document.getElementById('res-notes').value || 'None';

        let resMsg = `📅 *Table Reservation Request - Wosti Restaurant*\n\n`;
        resMsg += `👤 *Name:* ${name}\n`;
        resMsg += `📞 *Phone:* ${phone}\n`;
        resMsg += `📆 *Date:* ${date}\n`;
        resMsg += `⏰ *Time:* ${time}\n`;
        resMsg += `👥 *Guests:* ${guests} People\n`;
        resMsg += `📝 *Special Requests:* ${notes}\n\n`;
        resMsg += `Please confirm my table reservation. Thank you!`;

        const encoded = encodeURIComponent(resMsg);
        window.open(`https://wa.me/919664051701?text=${encoded}`, '_blank');
        closeReserveModal();
        reservationForm.reset();
        showToast('Reservation request sent via WhatsApp! 🎉');
      });
    }
  }

  function openCartDrawer() {
    renderCartDrawerItems();
    if (cartDrawer) {
      cartDrawer.classList.remove('translate-x-full');
    }
    if (cartDrawerOverlay) {
      cartDrawerOverlay.classList.remove('hidden');
      setTimeout(() => cartDrawerOverlay.classList.remove('opacity-0'), 10);
    }
    document.body.style.overflow = 'hidden';
  }

  function closeCartDrawer() {
    if (cartDrawer) {
      cartDrawer.classList.add('translate-x-full');
    }
    if (cartDrawerOverlay) {
      cartDrawerOverlay.classList.add('opacity-0');
      setTimeout(() => cartDrawerOverlay.classList.add('hidden'), 300);
    }
    document.body.style.overflow = '';
  }

  function openReserveModal() {
    if (reserveModal) {
      reserveModal.classList.remove('hidden');
      setTimeout(() => {
        reserveModal.querySelector('.modal-content')?.classList.remove('scale-95', 'opacity-0');
      }, 10);
    }
    document.body.style.overflow = 'hidden';
  }

  function closeReserveModal() {
    if (reserveModal) {
      reserveModal.querySelector('.modal-content')?.classList.add('scale-95', 'opacity-0');
      setTimeout(() => reserveModal.classList.add('hidden'), 200);
    }
    document.body.style.overflow = '';
  }

  // Toast Notification helper
  function showToast(message) {
    let toast = document.getElementById('wosti-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'wosti-toast';
      toast.className = 'fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-[#0F2C20] text-white px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold shadow-2xl flex items-center gap-2 border border-[#CEE67D]/40 transition-all duration-300 opacity-0 pointer-events-none transform translate-y-3';
      document.body.appendChild(toast);
    }

    toast.innerHTML = `
      <span class="w-2 h-2 rounded-full bg-[#CEE67D] animate-ping"></span>
      <span>${message}</span>
    `;

    toast.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-3');
    toast.classList.add('opacity-100', 'translate-y-0');

    clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => {
      toast.classList.remove('opacity-100', 'translate-y-0');
      toast.classList.add('opacity-0', 'pointer-events-none', 'translate-y-3');
    }, 2500);
  }
});
