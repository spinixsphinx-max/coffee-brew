/**
 * COFFEE BREW - Cart & WhatsApp Order Engine
 * Handles order state, extras, dynamic pricing, and pre-formatted WhatsApp messages.
 */

import { siteConfig } from '../config/siteConfig.js';

class CartManager {
  constructor() {
    this.storageKey = 'coffee_brew_cart_v1';
    this.items = this.loadCart();
    this.customerInfo = {
      name: '',
      orderType: 'Takeaway', // 'Takeaway' | 'Dine-in'
      notes: ''
    };
    this.listeners = [];
  }

  loadCart() {
    try {
      const saved = localStorage.getItem(this.storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.warn('Could not load cart from storage', e);
      return [];
    }
  }

  saveCart() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.items));
    } catch (e) {
      console.warn('Could not save cart to storage', e);
    }
    this.notify();
  }

  subscribe(listener) {
    this.listeners.push(listener);
    listener(this.getState());
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify() {
    const state = this.getState();
    this.listeners.forEach(fn => fn(state));
  }

  getState() {
    const subtotal = this.items.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
    const count = this.items.reduce((sum, item) => sum + item.quantity, 0);
    return {
      items: [...this.items],
      count,
      subtotal,
      formattedSubtotal: `${siteConfig.business.currency} ${subtotal.toFixed(0)}`,
      customerInfo: { ...this.customerInfo }
    };
  }

  /**
   * Add item to cart with selected size, option, and extras
   */
  addItem({ menuItemId, sizeKey = null, option = null, extras = [], quantity = 1 }) {
    const baseItem = siteConfig.menuItems.find(i => i.id === menuItemId);
    if (!baseItem) return;

    let unitPrice = 0;
    let sizeLabel = '';

    if (baseItem.sizes && sizeKey && baseItem.sizes[sizeKey]) {
      unitPrice = baseItem.sizes[sizeKey].price;
      sizeLabel = baseItem.sizes[sizeKey].label || sizeKey;
    } else {
      unitPrice = baseItem.price || 0;
    }

    // Add extras cost
    const resolvedExtras = [];
    if (Array.isArray(extras)) {
      extras.forEach(extraId => {
        const extraObj = siteConfig.extrasList[extraId];
        if (extraObj) {
          unitPrice += extraObj.price;
          resolvedExtras.push({ id: extraObj.id, name: extraObj.name, price: extraObj.price });
        }
      });
    }

    // Create unique key based on configuration
    const configKey = `${menuItemId}_${sizeKey || 'default'}_${option || 'none'}_${extras.sort().join('-')}`;

    const existingIndex = this.items.findIndex(i => i.configKey === configKey);
    if (existingIndex > -1) {
      this.items[existingIndex].quantity += quantity;
    } else {
      this.items.push({
        id: 'cart_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        configKey,
        menuItemId,
        name: baseItem.name,
        category: baseItem.category,
        image: baseItem.image,
        sizeKey,
        sizeLabel,
        option,
        extras: resolvedExtras,
        unitPrice,
        quantity: Math.max(1, quantity)
      });
    }

    this.saveCart();
  }

  updateQuantity(cartItemId, newQty) {
    const index = this.items.findIndex(i => i.id === cartItemId);
    if (index > -1) {
      if (newQty <= 0) {
        this.items.splice(index, 1);
      } else {
        this.items[index].quantity = newQty;
      }
      this.saveCart();
    }
  }

  removeItem(cartItemId) {
    this.items = this.items.filter(i => i.id !== cartItemId);
    this.saveCart();
  }

  clearCart() {
    this.items = [];
    this.saveCart();
  }

  setCustomerInfo(field, value) {
    this.customerInfo[field] = value;
    this.notify();
  }

  /**
   * Generates formatted WhatsApp message
   */
  generateWhatsAppUrl() {
    const state = this.getState();
    if (state.items.length === 0) {
      return siteConfig.business.contact.whatsappUrl;
    }

    let text = `*NEW ORDER - ${siteConfig.business.name}*\n`;
    text += `📍 ${siteConfig.business.address.full}\n`;
    text += `------------------------------------\n`;

    if (this.customerInfo.name.trim()) {
      text += `👤 *Customer:* ${this.customerInfo.name.trim()}\n`;
    }
    text += `🏷️ *Order Type:* ${this.customerInfo.orderType || 'Takeaway'}\n`;
    if (this.customerInfo.notes.trim()) {
      text += `📝 *Notes:* ${this.customerInfo.notes.trim()}\n`;
    }
    text += `------------------------------------\n*ITEMS ORDERED:*\n\n`;

    state.items.forEach((item, idx) => {
      let line = `${idx + 1}. *${item.quantity}x ${item.name}*`;
      if (item.sizeLabel) {
        line += ` [${item.sizeLabel}]`;
      }
      if (item.option) {
        line += `\n   • Flavour/Variety: ${item.option}`;
      }
      if (item.extras && item.extras.length > 0) {
        line += `\n   • Extras: ${item.extras.map(e => `${e.name} (+R${e.price})`).join(', ')}`;
      }
      line += `\n   = R${(item.unitPrice * item.quantity).toFixed(0)}\n`;
      text += line + '\n';
    });

    text += `------------------------------------\n`;
    text += `💰 *TOTAL ESTIMATE: ${state.formattedSubtotal}*\n`;
    text += `------------------------------------\n`;
    text += `_Please confirm my order and let me know the preparation time. Thank you!_`;

    const encoded = encodeURIComponent(text);
    return `https://wa.me/${siteConfig.business.contact.whatsappNumber}?text=${encoded}`;
  }
}

export const cart = new CartManager();
if (typeof window !== 'undefined') {
  window.coffeeBrewCart = cart;
}
