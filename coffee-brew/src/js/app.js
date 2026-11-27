/**
 * COFFEE BREW - Main Application Coordinator
 * Initializes modules, binds cart drawer, floating triggers, and global actions.
 */

import { siteConfig } from '../config/siteConfig.js';
import { cart } from './cart.js';
import { menuRenderer } from './menu.js';
import { galleryManager } from './gallery.js';
import { navigationManager } from './nav.js';

class CoffeeBrewApp {
  constructor() {
    this.cartDrawer = null;
    this.cartBackdrop = null;
    this.isCartOpen = false;
  }

  init() {
    // 1. Initialize sub-managers
    navigationManager.init();
    menuRenderer.init();
    galleryManager.init();

    // 2. Setup Cart Drawer UI
    this.setupCartUI();

    // 3. Subscribe to Cart Changes
    cart.subscribe((state) => this.renderCartDrawer(state));

    // 4. Update Copyright year
    const yrEl = document.getElementById('currentYear');
    if (yrEl) yrEl.textContent = new Date().getFullYear();

    console.log('Coffee Brew application initialized successfully.');
  }

  setupCartUI() {
    this.cartDrawer = document.getElementById('cartDrawer');
    this.cartBackdrop = document.getElementById('cartBackdrop');

    const openBtns = document.querySelectorAll('[data-open-cart]');
    const closeBtn = document.getElementById('cartCloseBtn');
    const clearBtn = document.getElementById('cartClearBtn');
    const sendOrderBtn = document.getElementById('cartSendWhatsAppBtn');
    const customerNameInput = document.getElementById('customerNameInput');
    const orderTypeSelect = document.getElementById('orderTypeSelect');
    const orderNotesInput = document.getElementById('orderNotesInput');

    openBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        this.toggleCart(true);
      });
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.toggleCart(false));
    }
    if (this.cartBackdrop) {
      this.cartBackdrop.addEventListener('click', () => this.toggleCart(false));
    }

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (confirm('Clear all items from your order?')) {
          cart.clearCart();
        }
      });
    }

    if (customerNameInput) {
      customerNameInput.addEventListener('input', (e) => {
        cart.setCustomerInfo('name', e.target.value);
      });
    }

    if (orderTypeSelect) {
      orderTypeSelect.addEventListener('change', (e) => {
        cart.setCustomerInfo('orderType', e.target.value);
      });
    }

    if (orderNotesInput) {
      orderNotesInput.addEventListener('input', (e) => {
        cart.setCustomerInfo('notes', e.target.value);
      });
    }

    if (sendOrderBtn) {
      sendOrderBtn.addEventListener('click', (e) => {
        e.preventDefault();
        const url = cart.generateWhatsAppUrl();
        window.open(url, '_blank');
      });
    }

    // Escape key closes cart
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isCartOpen) {
        this.toggleCart(false);
      }
    });
  }

  toggleCart(open) {
    this.isCartOpen = open;
    if (!this.cartDrawer || !this.cartBackdrop) return;

    if (open) {
      this.cartBackdrop.classList.remove('hidden');
      this.cartDrawer.classList.remove('translate-x-full');
      document.body.style.overflow = 'hidden';
    } else {
      this.cartDrawer.classList.add('translate-x-full');
      this.cartBackdrop.classList.add('hidden');
      document.body.style.overflow = '';
    }
  }

  renderCartDrawer(state) {
    // 1. Update Cart Counter badges
    const badgeEls = document.querySelectorAll('.cart-count-badge');
    badgeEls.forEach(el => {
      el.textContent = state.count;
      el.style.display = state.count > 0 ? 'inline-flex' : 'none';
    });

    // 2. Update Floating Trigger Bar visibility
    const floatingTrigger = document.getElementById('floatingCartTrigger');
    const floatingTotal = document.getElementById('floatingCartTotal');
    const floatingCount = document.getElementById('floatingCartCount');

    if (floatingTrigger) {
      if (state.count > 0) {
        floatingTrigger.classList.remove('translate-y-32', 'opacity-0');
        floatingTrigger.classList.add('translate-y-0', 'opacity-100');
        if (floatingTotal) floatingTotal.textContent = state.formattedSubtotal;
        if (floatingCount) floatingCount.textContent = `${state.count} item${state.count === 1 ? '' : 's'}`;
      } else {
        floatingTrigger.classList.add('translate-y-32', 'opacity-0');
        floatingTrigger.classList.remove('translate-y-0', 'opacity-100');
      }
    }

    // 3. Render Items in Drawer
    const itemsContainer = document.getElementById('cartItemsList');
    const emptyState = document.getElementById('cartEmptyState');
    const filledState = document.getElementById('cartFilledState');
    const subtotalDisplay = document.getElementById('cartSubtotalDisplay');
    const drawerCountEl = document.getElementById('cartDrawerCount');

    if (drawerCountEl) {
      drawerCountEl.textContent = `${state.count} item${state.count === 1 ? '' : 's'}`;
    }

    if (state.items.length === 0) {
      if (itemsContainer) itemsContainer.innerHTML = '';
      if (emptyState) emptyState.classList.remove('hidden');
      if (filledState) filledState.classList.add('hidden');
      return;
    }

    if (emptyState) emptyState.classList.add('hidden');
    if (filledState) filledState.classList.remove('hidden');
    if (subtotalDisplay) subtotalDisplay.textContent = state.formattedSubtotal;

    if (itemsContainer) {
      itemsContainer.innerHTML = state.items.map(item => `
        <div class="p-3.5 rounded-xl bg-white border border-[#E8DDC9] shadow-xs flex flex-col gap-2">
          <div class="flex items-start justify-between gap-3">
            <div class="flex-1">
              <h4 class="font-bold text-sm text-[#171714] leading-tight">
                ${item.name}
              </h4>
              ${item.sizeLabel ? `
                <span class="inline-block text-[11px] font-semibold text-[#465333] mt-0.5">
                  Size: ${item.sizeLabel}
                </span>
              ` : ''}
              ${item.option ? `
                <div class="text-[11px] text-stone-600">
                  Variety: <span class="font-medium text-stone-800">${item.option}</span>
                </div>
              ` : ''}
              ${item.extras && item.extras.length > 0 ? `
                <div class="text-[11px] text-stone-500 mt-0.5">
                  Extras: ${item.extras.map(e => `${e.name} (+R${e.price})`).join(', ')}
                </div>
              ` : ''}
            </div>

            <!-- Remove Button -->
            <button 
              type="button"
              data-cart-remove="${item.id}"
              class="text-stone-400 hover:text-rose-600 p-1 text-sm transition-colors"
              title="Remove item"
            >
              ✕
            </button>
          </div>

          <div class="flex items-center justify-between pt-2 border-t border-stone-100">
            <!-- Stepper -->
            <div class="flex items-center border border-[#E8DDC9] rounded-md bg-[#F7F1E5]/50 overflow-hidden">
              <button 
                type="button"
                data-cart-qty-btn="minus"
                data-cart-item-id="${item.id}"
                class="w-6 h-6 flex items-center justify-center text-stone-600 hover:bg-[#E8DDC9] text-xs font-bold"
              >
                –
              </button>
              <span class="w-6 text-center text-xs font-bold text-stone-800">
                ${item.quantity}
              </span>
              <button 
                type="button"
                data-cart-qty-btn="plus"
                data-cart-item-id="${item.id}"
                class="w-6 h-6 flex items-center justify-center text-stone-600 hover:bg-[#E8DDC9] text-xs font-bold"
              >
                +
              </button>
            </div>

            <!-- Price -->
            <div class="text-right">
              <span class="text-xs text-stone-400 mr-1 font-mono">R${item.unitPrice} × ${item.quantity}</span>
              <span class="text-sm font-extrabold text-[#465333]">
                R${(item.unitPrice * item.quantity).toFixed(0)}
              </span>
            </div>
          </div>
        </div>
      `).join('');

      // Attach item action handlers
      itemsContainer.querySelectorAll('[data-cart-remove]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-cart-remove');
          cart.removeItem(id);
        });
      });

      itemsContainer.querySelectorAll('[data-cart-qty-btn]').forEach(btn => {
        btn.addEventListener('click', () => {
          const type = btn.getAttribute('data-cart-qty-btn');
          const id = btn.getAttribute('data-cart-item-id');
          const currentItem = state.items.find(i => i.id === id);
          if (currentItem) {
            const nextQty = type === 'plus' ? currentItem.quantity + 1 : currentItem.quantity - 1;
            cart.updateQuantity(id, nextQty);
          }
        });
      });
    }
  }
}

// Instantiate on DOM ready
document.addEventListener('DOMContentLoaded', () => {
  const app = new CoffeeBrewApp();
  app.init();
});
