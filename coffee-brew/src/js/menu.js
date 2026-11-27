/**
 * COFFEE BREW - Interactive Full Menu Engine
 * Displays the entire menu visible by category sections with search filtering,
 * live price updates, size selection, extras calculation, and smooth scroll navigation.
 */

import { siteConfig } from '../config/siteConfig.js';
import { cart } from './cart.js';

class MenuRenderer {
  constructor() {
    this.searchQuery = '';
    this.itemStates = {};
  }

  init() {
    this.initItemStates();
    this.renderCategoryJumpNav();
    this.renderFullVisibleMenu();
    this.setupSearch();
    this.setupScrollSpy();
  }

  initItemStates() {
    siteConfig.menuItems.forEach(item => {
      this.itemStates[item.id] = {
        sizeKey: item.defaultSize || (item.sizes ? Object.keys(item.sizes)[0] : null),
        option: item.options ? item.options[0] : null,
        extras: [],
        quantity: 1
      };
    });
  }

  setupSearch() {
    const searchInput = document.getElementById('menuSearchInput');
    const clearBtn = document.getElementById('menuSearchClear');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        if (clearBtn) {
          clearBtn.style.display = this.searchQuery ? 'block' : 'none';
        }
        this.renderFullVisibleMenu();
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        if (searchInput) {
          searchInput.value = '';
          this.searchQuery = '';
          clearBtn.style.display = 'none';
          this.renderFullVisibleMenu();
        }
      });
    }
  }

  renderCategoryJumpNav() {
    const container = document.getElementById('categoryTabsContainer');
    if (!container) return;

    container.innerHTML = siteConfig.categories.map(cat => {
      const itemsInCat = siteConfig.menuItems.filter(i => i.category === cat.id).length;
      return `
        <a 
          href="#cat-sec-${cat.id}"
          class="cat-nav-link px-3.5 py-2 rounded-full text-xs font-bold tracking-wide whitespace-nowrap transition-all flex items-center gap-1.5 border border-[#E8DDC9] bg-white/90 text-stone-700 hover:bg-[#465333] hover:text-white hover:border-[#465333] shadow-2xs"
        >
          <span>${cat.icon || '☕'}</span>
          <span>${cat.name}</span>
          <span class="text-[10px] opacity-70">(${itemsInCat})</span>
        </a>
      `;
    }).join('');

    // Smooth scroll handling for jump links
    container.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = anchor.getAttribute('href').substring(1);
        const targetEl = document.getElementById(targetId);
        if (targetEl) {
          const navOffset = 100;
          const elPos = targetEl.getBoundingClientRect().top + window.pageYOffset - navOffset;
          window.scrollTo({ top: elPos, behavior: 'smooth' });
        }
      });
    });
  }

  setupScrollSpy() {
    const links = document.querySelectorAll('.cat-nav-link');
    const sections = siteConfig.categories.map(c => document.getElementById(`cat-sec-${c.id}`)).filter(Boolean);

    window.addEventListener('scroll', () => {
      let currentSectionId = '';
      const scrollPos = window.scrollY + 140;

      sections.forEach(sec => {
        if (sec.offsetTop <= scrollPos) {
          currentSectionId = sec.id;
        }
      });

      links.forEach(link => {
        const href = link.getAttribute('href').substring(1);
        if (href === currentSectionId) {
          link.classList.add('bg-[#465333]', 'text-white', 'border-[#465333]');
          link.classList.remove('bg-white/90', 'text-stone-700', 'border-[#E8DDC9]');
        } else {
          link.classList.remove('bg-[#465333]', 'text-white', 'border-[#465333]');
          link.classList.add('bg-white/90', 'text-stone-700', 'border-[#E8DDC9]');
        }
      });
    }, { passive: true });
  }

  calculateItemPrice(item, state) {
    let price = 0;
    if (item.sizes && state.sizeKey && item.sizes[state.sizeKey]) {
      price = item.sizes[state.sizeKey].price;
    } else {
      price = item.price || 0;
    }

    if (state.extras && state.extras.length > 0) {
      state.extras.forEach(extraId => {
        const extraObj = siteConfig.extrasList[extraId];
        if (extraObj) price += extraObj.price;
      });
    }

    return price;
  }

  renderFullVisibleMenu() {
    const container = document.getElementById('fullMenuSectionsContainer');
    const countBadge = document.getElementById('menuItemCountDisplay');
    const emptyState = document.getElementById('menuEmptyState');
    if (!container) return;

    let totalVisibleCount = 0;

    const sectionsHTML = siteConfig.categories.map(cat => {
      let items = siteConfig.menuItems.filter(i => i.category === cat.id);

      // Apply search query if active
      if (this.searchQuery) {
        items = items.filter(item => {
          const matchName = item.name.toLowerCase().includes(this.searchQuery);
          const matchDesc = item.description && item.description.toLowerCase().includes(this.searchQuery);
          const matchCategory = cat.name.toLowerCase().includes(this.searchQuery);
          const matchTags = item.tags && item.tags.some(t => t.toLowerCase().includes(this.searchQuery));
          return matchName || matchDesc || matchCategory || matchTags;
        });
      }

      if (items.length === 0) return '';

      totalVisibleCount += items.length;

      return `
        <div id="cat-sec-${cat.id}" class="category-block scroll-mt-28 pt-8 pb-4 border-b border-[#E8DDC9] last:border-b-0">
          
          <!-- Category Header Banner -->
          <div class="flex flex-col md:flex-row md:items-end justify-between gap-3 mb-6 pb-3 border-b-2 border-[#465333]/20">
            <div>
              <div class="flex items-center gap-2">
                <span class="text-2xl">${cat.icon || '☕'}</span>
                <h3 class="font-serif-display text-2xl sm:text-3xl font-extrabold text-[#171714]">
                  ${cat.name}
                </h3>
                <span class="ml-2 text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#465333]/10 text-[#465333]">
                  ${items.length} ${items.length === 1 ? 'item' : 'items'}
                </span>
              </div>
              <p class="text-xs sm:text-sm text-stone-600 mt-1">
                ${cat.subtitle}
              </p>
            </div>

            ${cat.quote ? `
              <div class="font-serif-body italic text-base sm:text-lg font-bold text-[#465333] shrink-0">
                "${cat.quote}"
              </div>
            ` : ''}
          </div>

          <!-- Real Photo Banner Feature for Category if applicable -->
          ${cat.image ? `
            <div class="mb-6 rounded-2xl overflow-hidden border border-[#E8DDC9] shadow-sm relative group max-h-56">
              <img 
                src="${cat.image}" 
                alt="${cat.name} at Coffee Brew" 
                class="w-full h-48 sm:h-56 object-cover object-center group-hover:scale-102 transition-transform duration-700"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-end p-4 sm:p-5">
                <div class="text-white">
                  <span class="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[#465333] text-white">
                    Verified In-Store Special
                  </span>
                  <div class="font-serif-display text-lg sm:text-xl font-bold mt-1 text-white">
                    Freshly Prepared Daily at Coffee Brew
                  </div>
                </div>
              </div>
            </div>
          ` : ''}

          <!-- Items Grid for this Category -->
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            ${items.map(item => this.renderItemCardHTML(item)).join('')}
          </div>

        </div>
      `;
    }).join('');

    if (countBadge) {
      countBadge.textContent = `${totalVisibleCount} item${totalVisibleCount === 1 ? '' : 's'} displayed`;
    }

    if (totalVisibleCount === 0) {
      container.innerHTML = '';
      if (emptyState) emptyState.classList.remove('hidden');
      return;
    }

    if (emptyState) emptyState.classList.add('hidden');
    container.innerHTML = sectionsHTML;

    // Attach card event listeners
    this.attachCardEventListeners(container);
  }

  renderItemCardHTML(item) {
    const state = this.itemStates[item.id] || {
      sizeKey: item.defaultSize || (item.sizes ? Object.keys(item.sizes)[0] : null),
      option: item.options ? item.options[0] : null,
      extras: [],
      quantity: 1
    };

    const currentPrice = this.calculateItemPrice(item, state);

    return `
      <div 
        id="card-${item.id}"
        class="menu-frame flex flex-col justify-between p-5 bg-white rounded-2xl border border-[#E8DDC9] hover:border-[#465333]/50 shadow-xs hover:shadow-md transition-all duration-300"
      >
        <div>
          <!-- Title & Badges -->
          <div class="flex items-start justify-between gap-3 mb-1.5">
            <h4 class="font-serif-display text-lg font-bold text-[#171714] leading-snug">
              ${item.name}
            </h4>

            <!-- Live Price Pill -->
            <div class="px-3 py-1 rounded-full bg-[#465333] text-white font-extrabold text-sm shrink-0 flex items-center gap-0.5 shadow-2xs">
              ${item.pricePrefix ? `<span class="text-[11px] font-normal text-white/80 mr-0.5">${item.pricePrefix}</span>` : ''}
              <span class="text-xs font-semibold">R</span>
              <span id="price-val-${item.id}">${item.isPriceOnRequest ? 'Request' : currentPrice}</span>
            </div>
          </div>

          <!-- Tags if any -->
          ${item.tags ? `
            <div class="flex flex-wrap gap-1 mb-2">
              ${item.tags.map(t => `
                <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-[#465333]/10 text-[#465333]">
                  ${t}
                </span>
              `).join('')}
            </div>
          ` : ''}

          <!-- Description -->
          <p class="text-xs text-[#5c5c54] leading-relaxed mb-3">
            ${item.description || ''}
          </p>

          <!-- Size Selector Pills if applicable -->
          ${item.sizes ? `
            <div class="mt-3 pt-3 border-t border-[#E8DDC9]/70">
              <span class="text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-1.5">Select Size</span>
              <div class="grid grid-cols-${Object.keys(item.sizes).length > 2 ? '3' : '2'} gap-1.5" data-size-selector="${item.id}">
                ${Object.entries(item.sizes).map(([key, sObj]) => {
                  const isSelected = state.sizeKey === key;
                  return `
                    <button 
                      type="button"
                      data-item-id="${item.id}"
                      data-size-key="${key}"
                      class="size-pill text-left px-2 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                        isSelected 
                          ? 'bg-[#465333] text-white border-[#465333] shadow-xs' 
                          : 'bg-[#F7F1E5]/70 text-stone-700 border-[#E8DDC9] hover:border-[#465333]/50'
                      }"
                    >
                      <div class="font-bold text-[11px] truncate">${key}</div>
                      <div class="text-[10px] ${isSelected ? 'text-white/90' : 'text-stone-500'}">R${sObj.price}</div>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Option Selector (Flavours / Varieties) if applicable -->
          ${item.options ? `
            <div class="mt-3">
              <label class="text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
                Choose Variety / Flavour
              </label>
              <select 
                data-option-select="${item.id}"
                class="w-full text-xs font-medium bg-[#F7F1E5]/80 text-stone-800 border border-[#E8DDC9] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#465333]"
              >
                ${item.options.map(opt => `
                  <option value="${opt}" ${state.option === opt ? 'selected' : ''}>${opt}</option>
                `).join('')}
              </select>
            </div>
          ` : ''}

          <!-- Extras (Espresso, Syrup, Cheese, Chips) if applicable -->
          ${item.availableExtras && item.availableExtras.length > 0 ? `
            <div class="mt-3 pt-2.5 border-t border-[#E8DDC9]/50">
              <span class="text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-1.5">Optional Extras</span>
              <div class="space-y-1">
                ${item.availableExtras.map(extraId => {
                  const extra = siteConfig.extrasList[extraId];
                  if (!extra) return '';
                  const isChecked = state.extras.includes(extraId);
                  return `
                    <label class="flex items-center justify-between text-xs text-stone-700 cursor-pointer hover:text-stone-900 select-none py-0.5 px-1 rounded hover:bg-stone-50">
                      <span class="flex items-center gap-1.5">
                        <input 
                          type="checkbox" 
                          data-extra-check="${item.id}"
                          data-extra-id="${extra.id}"
                          ${isChecked ? 'checked' : ''}
                          class="rounded border-[#E8DDC9] text-[#465333] focus:ring-[#465333] w-3.5 h-3.5"
                        />
                        <span class="text-[11px]">${extra.name}</span>
                      </span>
                      <span class="font-bold text-stone-500 text-[10px]">+R${extra.price}</span>
                    </label>
                  `;
                }).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        <!-- Bottom Action Bar: Quantity & Add Button -->
        <div class="mt-4 pt-3 border-t border-[#E8DDC9] flex items-center gap-2">
          <!-- Stepper -->
          <div class="flex items-center border border-[#E8DDC9] rounded-lg bg-[#F7F1E5]/60 overflow-hidden shrink-0">
            <button 
              type="button"
              data-qty-btn="minus"
              data-item-id="${item.id}"
              class="w-7 h-7 flex items-center justify-center text-stone-600 hover:bg-[#E8DDC9] active:bg-[#465333] active:text-white transition-colors text-sm font-bold"
              aria-label="Decrease quantity"
            >
              –
            </button>
            <span id="qty-val-${item.id}" class="w-6 text-center text-xs font-bold text-stone-800">
              ${state.quantity}
            </span>
            <button 
              type="button"
              data-qty-btn="plus"
              data-item-id="${item.id}"
              class="w-7 h-7 flex items-center justify-center text-stone-600 hover:bg-[#E8DDC9] active:bg-[#465333] active:text-white transition-colors text-sm font-bold"
              aria-label="Increase quantity"
            >
              +
            </button>
          </div>

          <!-- Add to Order Button -->
          <button 
            type="button"
            data-add-to-cart="${item.id}"
            class="btn-primary flex-1 py-2 px-3 rounded-lg text-xs font-bold uppercase tracking-wider transition-all duration-200"
          >
            <span>Add to Order</span>
          </button>
        </div>
      </div>
    `;
  }

  attachCardEventListeners(container) {
    // 1. Size Pill Selection
    container.querySelectorAll('button[data-size-key]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const itemId = btn.getAttribute('data-item-id');
        const sizeKey = btn.getAttribute('data-size-key');
        if (this.itemStates[itemId]) {
          this.itemStates[itemId].sizeKey = sizeKey;
          this.updateCardDisplay(itemId);
        }
      });
    });

    // 2. Option Selection (Dropdown)
    container.querySelectorAll('select[data-option-select]').forEach(select => {
      select.addEventListener('change', (e) => {
        const itemId = select.getAttribute('data-option-select');
        if (this.itemStates[itemId]) {
          this.itemStates[itemId].option = e.target.value;
        }
      });
    });

    // 3. Extras Checkboxes
    container.querySelectorAll('input[data-extra-check]').forEach(chk => {
      chk.addEventListener('change', (e) => {
        const itemId = chk.getAttribute('data-extra-check');
        const extraId = chk.getAttribute('data-extra-id');
        const state = this.itemStates[itemId];
        if (state) {
          if (e.target.checked) {
            if (!state.extras.includes(extraId)) state.extras.push(extraId);
          } else {
            state.extras = state.extras.filter(id => id !== extraId);
          }
          this.updateCardDisplay(itemId);
        }
      });
    });

    // 4. Quantity Stepper
    container.querySelectorAll('button[data-qty-btn]').forEach(btn => {
      btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-qty-btn');
        const itemId = btn.getAttribute('data-item-id');
        const state = this.itemStates[itemId];
        if (state) {
          if (type === 'plus') {
            state.quantity += 1;
          } else if (type === 'minus' && state.quantity > 1) {
            state.quantity -= 1;
          }
          const qtyValEl = document.getElementById(`qty-val-${itemId}`);
          if (qtyValEl) qtyValEl.textContent = state.quantity;
        }
      });
    });

    // 5. Add to Cart Button
    container.querySelectorAll('button[data-add-to-cart]').forEach(btn => {
      btn.addEventListener('click', () => {
        const itemId = btn.getAttribute('data-add-to-cart');
        const state = this.itemStates[itemId];
        if (state) {
          cart.addItem({
            menuItemId: itemId,
            sizeKey: state.sizeKey,
            option: state.option,
            extras: [...state.extras],
            quantity: state.quantity
          });

          // Visual Feedback on button
          const originalHTML = btn.innerHTML;
          btn.innerHTML = `<span>Added ✓</span>`;
          btn.classList.add('bg-emerald-700', 'text-white');
          setTimeout(() => {
            btn.innerHTML = originalHTML;
            btn.classList.remove('bg-emerald-700');
          }, 1200);

          // Reset quantity back to 1
          state.quantity = 1;
          const qtyValEl = document.getElementById(`qty-val-${itemId}`);
          if (qtyValEl) qtyValEl.textContent = '1';
        }
      });
    });
  }

  updateCardDisplay(itemId) {
    const item = siteConfig.menuItems.find(i => i.id === itemId);
    const state = this.itemStates[itemId];
    if (!item || !state) return;

    // Update Price text
    const priceValEl = document.getElementById(`price-val-${itemId}`);
    if (priceValEl && !item.isPriceOnRequest) {
      const price = this.calculateItemPrice(item, state);
      priceValEl.textContent = price;
    }

    // Update Size Pill Classes
    const cardEl = document.getElementById(`card-${itemId}`);
    if (cardEl) {
      cardEl.querySelectorAll('button[data-size-key]').forEach(sBtn => {
        const key = sBtn.getAttribute('data-size-key');
        const isSelected = state.sizeKey === key;
        if (isSelected) {
          sBtn.className = 'size-pill text-left px-2 py-1.5 rounded-lg border text-xs font-medium transition-all bg-[#465333] text-white border-[#465333] shadow-xs';
          const sub = sBtn.querySelector('.text-stone-500');
          if (sub) {
            sub.classList.remove('text-stone-500');
            sub.classList.add('text-white/90');
          }
        } else {
          sBtn.className = 'size-pill text-left px-2 py-1.5 rounded-lg border text-xs font-medium transition-all bg-[#F7F1E5]/70 text-stone-700 border-[#E8DDC9] hover:border-[#465333]/50';
          const sub = sBtn.querySelector('.text-white\\/90');
          if (sub) {
            sub.classList.remove('text-white/90');
            sub.classList.add('text-stone-500');
          }
        }
      });
    }
  }
}

export const menuRenderer = new MenuRenderer();
if (typeof window !== 'undefined') {
  window.coffeeBrewMenu = menuRenderer;
}
