/**
 * COFFEE BREW - Real Gallery & Lightbox Engine
 * Exclusively displays authentic photographs from Coffee Brew's Google Maps listing
 * and original verified cafe menu artwork.
 */

import { siteConfig } from '../config/siteConfig.js';

class GalleryManager {
  constructor() {
    this.items = [...siteConfig.gallery];
    this.activeFilter = 'all';
    this.currentIndex = 0;
    this.filteredItems = [...this.items];
  }

  init() {
    this.renderFilterTabs();
    this.renderGalleryGrid();
    this.setupLightboxEvents();
  }

  setFilter(category) {
    this.activeFilter = category;
    this.renderFilterTabs();
    this.renderGalleryGrid();
  }

  getDistinctCategories() {
    const cats = new Set(this.items.map(i => i.category));
    return ['all', ...Array.from(cats)];
  }

  renderFilterTabs() {
    const container = document.getElementById('galleryFilterContainer');
    if (!container) return;

    const cats = this.getDistinctCategories();

    container.innerHTML = cats.map(cat => {
      const isActive = this.activeFilter === cat;
      const count = cat === 'all' 
        ? this.items.length 
        : this.items.filter(i => i.category === cat).length;
      const label = cat === 'all' ? 'All Photos' : cat;
      return `
        <button 
          data-gallery-filter="${cat}"
          class="tab-pill px-4 py-1.5 rounded-full text-xs font-bold tracking-wide transition-all ${
            isActive 
              ? 'bg-[#465333] text-white shadow-sm' 
              : 'bg-white/80 hover:bg-white text-stone-700 border border-[#E8DDC9]'
          }"
        >
          <span>${label}</span>
          <span class="text-[10px] opacity-75">(${count})</span>
        </button>
      `;
    }).join('');

    container.querySelectorAll('button[data-gallery-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.setFilter(btn.getAttribute('data-gallery-filter'));
      });
    });
  }

  renderGalleryGrid() {
    const grid = document.getElementById('galleryGrid');
    if (!grid) return;

    this.filteredItems = this.activeFilter === 'all' 
      ? this.items 
      : this.items.filter(i => i.category === this.activeFilter);

    grid.innerHTML = this.filteredItems.map((item, index) => {
      const isArtwork = item.category === "Menu Artwork";
      return `
        <div 
          data-gallery-index="${index}"
          class="group relative overflow-hidden rounded-2xl bg-[#F2ECE0] cursor-pointer shadow-sm hover:shadow-xl transition-all duration-500 border border-[#E8DDC9] aspect-4/3 flex flex-col justify-end"
        >
          <img 
            src="${item.src}" 
            alt="${item.title}" 
            loading="lazy"
            class="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent opacity-80 group-hover:opacity-95 transition-opacity"></div>
          
          <div class="absolute top-3 left-3 flex items-center gap-1.5">
            ${isArtwork ? `
              <span class="bg-[#465333] text-white px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider shadow">
                Verified Menu
              </span>
            ` : `
              <span class="bg-black/60 backdrop-blur-xs text-white px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider">
                ${item.category}
              </span>
            `}
          </div>

          <div class="relative p-4 sm:p-5 text-white z-10 translate-y-1 group-hover:translate-y-0 transition-transform">
            <h4 class="font-serif-display text-base sm:text-lg font-bold leading-snug">
              ${item.title}
            </h4>
            <p class="text-xs text-white/80 line-clamp-2 mt-1 font-light">
              ${item.caption}
            </p>
          </div>

          <!-- Hover expand icon -->
          <div class="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/>
            </svg>
          </div>
        </div>
      `;
    }).join('');

    // Attach click handlers to open lightbox
    grid.querySelectorAll('div[data-gallery-index]').forEach(card => {
      card.addEventListener('click', () => {
        const idx = parseInt(card.getAttribute('data-gallery-index'), 10);
        this.openLightbox(idx);
      });
    });
  }

  openLightbox(index) {
    this.currentIndex = index;
    const modal = document.getElementById('galleryLightboxModal');
    if (!modal) return;

    this.updateLightboxContent();
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  closeLightbox() {
    const modal = document.getElementById('galleryLightboxModal');
    if (!modal) return;
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  nextImage() {
    if (this.filteredItems.length === 0) return;
    this.currentIndex = (this.currentIndex + 1) % this.filteredItems.length;
    this.updateLightboxContent();
  }

  prevImage() {
    if (this.filteredItems.length === 0) return;
    this.currentIndex = (this.currentIndex - 1 + this.filteredItems.length) % this.filteredItems.length;
    this.updateLightboxContent();
  }

  updateLightboxContent() {
    const item = this.filteredItems[this.currentIndex];
    if (!item) return;

    const imgEl = document.getElementById('lightboxImage');
    const titleEl = document.getElementById('lightboxTitle');
    const catEl = document.getElementById('lightboxCategory');
    const captionEl = document.getElementById('lightboxCaption');
    const counterEl = document.getElementById('lightboxCounter');

    if (imgEl) {
      imgEl.src = item.src;
      imgEl.alt = item.title;
    }
    if (titleEl) titleEl.textContent = item.title;
    if (catEl) catEl.textContent = item.category;
    if (captionEl) captionEl.textContent = item.caption;
    if (counterEl) {
      counterEl.textContent = `${this.currentIndex + 1} of ${this.filteredItems.length}`;
    }
  }

  setupLightboxEvents() {
    const modal = document.getElementById('galleryLightboxModal');
    const closeBtn = document.getElementById('lightboxCloseBtn');
    const prevBtn = document.getElementById('lightboxPrevBtn');
    const nextBtn = document.getElementById('lightboxNextBtn');

    if (closeBtn) closeBtn.addEventListener('click', () => this.closeLightbox());
    if (prevBtn) prevBtn.addEventListener('click', () => this.prevImage());
    if (nextBtn) nextBtn.addEventListener('click', () => this.nextImage());

    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.classList.contains('lightbox-backdrop')) {
          this.closeLightbox();
        }
      });
    }

    // Keyboard navigation
    window.addEventListener('keydown', (e) => {
      const modal = document.getElementById('galleryLightboxModal');
      if (!modal || modal.classList.contains('hidden')) return;

      if (e.key === 'Escape') {
        this.closeLightbox();
      } else if (e.key === 'ArrowRight') {
        this.nextImage();
      } else if (e.key === 'ArrowLeft') {
        this.prevImage();
      }
    });

    // Touch swipe support
    let startX = 0;
    if (modal) {
      modal.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
      }, { passive: true });

      modal.addEventListener('touchend', (e) => {
        const diffX = e.changedTouches[0].clientX - startX;
        if (Math.abs(diffX) > 50) {
          if (diffX > 0) {
            this.prevImage();
          } else {
            this.nextImage();
          }
        }
      }, { passive: true });
    }
  }
}

export const galleryManager = new GalleryManager();
if (typeof window !== 'undefined') {
  window.coffeeBrewGallery = galleryManager;
}
