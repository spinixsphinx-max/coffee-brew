/**
 * COFFEE BREW - Navigation & Live Status Engine
 * Handles responsive header, mobile menu, scrollspy, and real-time cafe opening status.
 */

import { siteConfig } from '../config/siteConfig.js';

class NavigationManager {
  constructor() {
    this.header = null;
    this.mobileMenu = null;
    this.mobileOverlay = null;
    this.isOpen = false;
  }

  init() {
    this.header = document.getElementById('mainHeader');
    this.mobileMenu = document.getElementById('mobileMenuDrawer');
    this.mobileOverlay = document.getElementById('mobileMenuOverlay');

    this.setupScrollListener();
    this.setupMobileMenu();
    this.updateLiveHoursStatus();
    // Update live status every 60 seconds
    setInterval(() => this.updateLiveHoursStatus(), 60000);
  }

  setupScrollListener() {
    window.addEventListener('scroll', () => {
      if (!this.header) return;
      if (window.scrollY > 20) {
        this.header.classList.add('bg-[#F7F1E5]/95', 'backdrop-blur-md', 'shadow-sm', 'border-b', 'border-[#E8DDC9]/80');
        this.header.classList.remove('bg-transparent');
      } else {
        this.header.classList.remove('bg-[#F7F1E5]/95', 'backdrop-blur-md', 'shadow-sm', 'border-b', 'border-[#E8DDC9]/80');
        this.header.classList.add('bg-transparent');
      }
    }, { passive: true });
  }

  setupMobileMenu() {
    const openBtn = document.getElementById('mobileMenuOpenBtn');
    const closeBtn = document.getElementById('mobileMenuCloseBtn');

    if (openBtn) {
      openBtn.addEventListener('click', () => this.toggleMobileMenu(true));
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.toggleMobileMenu(false));
    }
    if (this.mobileOverlay) {
      this.mobileOverlay.addEventListener('click', () => this.toggleMobileMenu(false));
    }

    // Close when clicking any nav link inside mobile drawer
    document.querySelectorAll('#mobileMenuDrawer a[href^="#"]').forEach(link => {
      link.addEventListener('click', () => {
        this.toggleMobileMenu(false);
      });
    });
  }

  toggleMobileMenu(open) {
    this.isOpen = open;
    if (!this.mobileMenu || !this.mobileOverlay) return;

    if (open) {
      this.mobileOverlay.classList.remove('hidden');
      this.mobileMenu.classList.remove('translate-x-full');
      document.body.style.overflow = 'hidden';
    } else {
      this.mobileMenu.classList.add('translate-x-full');
      this.mobileOverlay.classList.add('hidden');
      document.body.style.overflow = '';
    }
  }

  /**
   * Calculates whether Coffee Brew is currently open based on South African Standard Time (SAST, UTC+2)
   */
  updateLiveHoursStatus() {
    const badgeEl = document.getElementById('liveStatusBadge');
    const textEl = document.getElementById('liveStatusText');
    const heroBadgeEl = document.getElementById('heroLiveStatusBadge');
    if (!badgeEl && !textEl && !heroBadgeEl) return;

    // Get current time in South Africa (UTC+2)
    const now = new Date();
    // Convert to UTC+2
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
    const sastTime = new Date(utc + (3600000 * 2));

    const day = sastTime.getDay(); // 0 is Sunday, 1 is Monday ...
    const hours = sastTime.getHours();
    const minutes = sastTime.getMinutes();
    const currentDecimalHour = hours + (minutes / 60);

    let isOpen = false;
    let closingTimeDisplay = '';
    let nextOpenDisplay = '';

    // Check opening schedule:
    // Mon - Thu (1, 2, 3, 4): 07:00 - 19:00
    // Fri - Sat (5, 6): 08:00 - 20:00
    // Sun (0): 09:00 - 18:00
    if (day >= 1 && day <= 4) {
      if (currentDecimalHour >= 7 && currentDecimalHour < 19) {
        isOpen = true;
        closingTimeDisplay = '7:00 PM';
      } else {
        nextOpenDisplay = currentDecimalHour < 7 ? 'Today at 7:00 AM' : 'Tomorrow at 7:00 AM';
      }
    } else if (day === 5 || day === 6) {
      if (currentDecimalHour >= 8 && currentDecimalHour < 20) {
        isOpen = true;
        closingTimeDisplay = '8:00 PM';
      } else {
        nextOpenDisplay = currentDecimalHour < 8 ? 'Today at 8:00 AM' : (day === 5 ? 'Tomorrow at 8:00 AM' : 'Sunday at 9:00 AM');
      }
    } else if (day === 0) {
      if (currentDecimalHour >= 9 && currentDecimalHour < 18) {
        isOpen = true;
        closingTimeDisplay = '6:00 PM';
      } else {
        nextOpenDisplay = currentDecimalHour < 9 ? 'Today at 9:00 AM' : 'Monday at 7:00 AM';
      }
    }

    const statusHtml = isOpen ? `
      <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 bg-emerald-100/90 border border-emerald-300 px-2.5 py-1 rounded-full">
        <span class="w-2 h-2 rounded-full bg-emerald-600 status-pulse"></span>
        <span>Open Now &bull; Closes ${closingTimeDisplay}</span>
      </span>
    ` : `
      <span class="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700 bg-stone-200/90 border border-stone-300 px-2.5 py-1 rounded-full">
        <span class="w-2 h-2 rounded-full bg-stone-500"></span>
        <span>Currently Closed &bull; Opens ${nextOpenDisplay}</span>
      </span>
    `;

    if (badgeEl) badgeEl.innerHTML = statusHtml;
    if (heroBadgeEl) heroBadgeEl.innerHTML = statusHtml;
  }
}

export const navigationManager = new NavigationManager();
if (typeof window !== 'undefined') {
  window.coffeeBrewNav = navigationManager;
}
