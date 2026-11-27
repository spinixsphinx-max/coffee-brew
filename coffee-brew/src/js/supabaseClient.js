/**
 * COFFEE BREW - Supabase Client & Realtime Sync Engine
 * Handles live multi-device database operations and WebSocket replication.
 */

import { getActiveSupabaseConfig, saveSupabaseConfig } from '../config/supabaseConfig.js';
import { siteConfig } from '../config/siteConfig.js';

let supabaseInstance = null;
let activeChannel = null;
let connectionState = "disconnected"; // "connected", "connecting", "disconnected", "demo"

/**
 * Initializes or retrieves the Supabase client instance.
 */
export async function getSupabase() {
  if (supabaseInstance) return supabaseInstance;

  const config = getActiveSupabaseConfig();

  // Check if supabase global exists from CDN script
  let createClientFn = null;
  if (typeof window !== "undefined" && window.supabase && window.supabase.createClient) {
    createClientFn = window.supabase.createClient;
  } else {
    try {
      const module = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
      createClientFn = module.createClient;
    } catch (err) {
      console.warn("[Supabase] Could not load Supabase ESM module, checking fallback.", err);
    }
  }

  if (createClientFn && config.isConfigured) {
    try {
      supabaseInstance = createClientFn(config.url, config.anonKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
        },
        realtime: {
          params: {
            eventsPerSecond: 10
          }
        }
      });
      connectionState = "connected";
      return supabaseInstance;
    } catch (e) {
      console.error("[Supabase] Failed to initialize client:", e);
      connectionState = "disconnected";
      return null;
    }
  } else {
    connectionState = "demo";
    return null;
  }
}

/**
 * Re-initializes client when config is updated.
 */
export async function reconfigureSupabase(url, anonKey) {
  saveSupabaseConfig(url, anonKey);
  supabaseInstance = null;
  if (activeChannel) {
    try { activeChannel.unsubscribe(); } catch(e){}
    activeChannel = null;
  }
  return await getSupabase();
}

/**
 * Checks connection status against Supabase.
 */
export async function testConnection() {
  const config = getActiveSupabaseConfig();
  if (!config.isConfigured) {
    return {
      connected: false,
      mode: "demo",
      message: "Running in Demo Mode. Supabase URL and Anon Key are not yet configured."
    };
  }

  const client = await getSupabase();
  if (!client) {
    return {
      connected: false,
      mode: "error",
      message: "Failed to initialize Supabase client."
    };
  }

  try {
    const { data, error } = await client.from("site_settings").select("id").limit(1);
    if (error) {
      return {
        connected: false,
        mode: "error",
        message: error.message || "Connection error."
      };
    }
    return {
      connected: true,
      mode: "live",
      message: "Successfully connected to live Supabase database!"
    };
  } catch (err) {
    return {
      connected: false,
      mode: "error",
      message: err.message || "Network error connecting to Supabase."
    };
  }
}

// ============================================================================
// AUTHENTICATION
// ============================================================================

export async function adminSignIn(email, password) {
  const client = await getSupabase();
  if (!client) {
    // In demo mode, accept demo credentials
    if (email === "owner@coffeebrew.co.za" && password === "CoffeeBrew2026!") {
      const demoUser = { id: "demo-owner", email: "owner@coffeebrew.co.za", role: "owner" };
      localStorage.setItem("COFFEE_BREW_DEMO_AUTH", JSON.stringify(demoUser));
      return { data: { user: demoUser, session: { access_token: "demo" } }, error: null };
    }
    return { 
      data: null, 
      error: { message: "Supabase is not configured yet. To test the dashboard in Demo Mode, use email: owner@coffeebrew.co.za and password: CoffeeBrew2026!" } 
    };
  }

  return await client.auth.signInWithPassword({ email, password });
}

export async function adminSignOut() {
  const client = await getSupabase();
  localStorage.removeItem("COFFEE_BREW_DEMO_AUTH");
  if (!client) return { error: null };
  return await client.auth.signOut();
}

export async function getAdminSession() {
  const client = await getSupabase();
  if (!client) {
    const demo = localStorage.getItem("COFFEE_BREW_DEMO_AUTH");
    if (demo) {
      try {
        const user = JSON.parse(demo);
        return { data: { session: { user } }, error: null };
      } catch(e){}
    }
    return { data: { session: null }, error: null };
  }
  return await client.auth.getSession();
}

export async function onAuthStateChange(callback) {
  const client = await getSupabase();
  if (!client) return { data: { subscription: { unsubscribe: () => {} } } };
  return client.auth.onAuthStateChange(callback);
}

// ============================================================================
// DATA FETCHING (With Instant Fallback to Verified Local SiteConfig)
// ============================================================================

export async function fetchCategories() {
  const client = await getSupabase();
  if (!client) return siteConfig.categories;

  try {
    const { data, error } = await client
      .from("menu_categories")
      .select("*")
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) {
      console.warn("[Supabase] Falling back to default categories:", error);
      return siteConfig.categories;
    }
    return data;
  } catch (e) {
    return siteConfig.categories;
  }
}

export async function fetchMenuItems() {
  const client = await getSupabase();
  if (!client) {
    // Check if demo local storage exists
    const demoItems = localStorage.getItem("COFFEE_BREW_DEMO_MENU_ITEMS");
    if (demoItems) {
      try { return JSON.parse(demoItems); } catch(e){}
    }
    return siteConfig.menuItems;
  }

  try {
    const { data, error } = await client
      .from("menu_items")
      .select("*")
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) {
      console.warn("[Supabase] Using default menu items:", error);
      return siteConfig.menuItems;
    }
    return data;
  } catch (e) {
    return siteConfig.menuItems;
  }
}

export async function fetchSpecials(includeInactive = false) {
  const client = await getSupabase();
  
  const defaultSpecials = [
    {
      id: "11111111-1111-1111-1111-111111111111",
      title: "Morning Brew & Toasted Croissant",
      description: "Start your morning right with a Medium Cappuccino and a golden toasted butter croissant or muffin.",
      original_price: 50.00,
      special_price: 38.00,
      image_url: "./images/coffee-brew-storefront.jpg",
      theme: "classic-cream",
      badge: "Morning Special",
      start_date: new Date().toISOString().split("T")[0],
      end_date: null,
      is_active: true,
      display_order: 1
    },
    {
      id: "22222222-2222-2222-2222-222222222222",
      title: "Weekend Burger Happiness Combo",
      description: "100% Pure Beef Burger or Crumbed Chicken Burger served with hot golden chips and a 350ml Iced Coffee.",
      original_price: 95.00,
      special_price: 75.00,
      image_url: "./images/gourmet-toasted-sandwiches.jpg",
      theme: "weekend-special",
      badge: "Save R20",
      start_date: new Date().toISOString().split("T")[0],
      end_date: null,
      is_active: true,
      display_order: 2
    },
    {
      id: "33333333-3333-3333-3333-333333333333",
      title: "Loaded Nutella Waffle & Thick Shake",
      description: "Our famous warm Nutella Brownie bubble waffle paired with a creamy handcrafted thick milkshake.",
      original_price: 105.00,
      special_price: 85.00,
      image_url: "./images/dessert-icecream-cups.jpg",
      theme: "festive-special",
      badge: "Sweet Treat Duo",
      start_date: new Date().toISOString().split("T")[0],
      end_date: null,
      is_active: true,
      display_order: 3
    }
  ];

  if (!client) {
    const demoSpecials = localStorage.getItem("COFFEE_BREW_DEMO_SPECIALS");
    if (demoSpecials) {
      try { 
        const list = JSON.parse(demoSpecials);
        return includeInactive ? list : list.filter(s => s.is_active);
      } catch(e){}
    }
    return defaultSpecials;
  }

  try {
    let query = client.from("specials").select("*").order("display_order", { ascending: true });
    if (!includeInactive) {
      query = query.eq("is_active", true);
    }

    const { data, error } = await query;
    if (error || !data) {
      console.warn("[Supabase] Using default specials:", error);
      return defaultSpecials;
    }

    // Filter by expiry date for public view
    if (!includeInactive) {
      const today = new Date().toISOString().split("T")[0];
      return data.filter(item => {
        if (!item.is_active) return false;
        if (item.end_date && item.end_date < today) return false;
        return true;
      });
    }

    return data;
  } catch (e) {
    return defaultSpecials;
  }
}

export async function fetchSiteSettings() {
  const defaultSettings = {
    id: "main",
    business_name: siteConfig.business.name,
    tagline: siteConfig.business.tagline,
    phone_display: siteConfig.business.contact.phoneDisplay,
    whatsapp_number: siteConfig.business.contact.whatsappNumber,
    instagram_handle: siteConfig.business.contact.instagramHandle,
    instagram_url: siteConfig.business.contact.instagramUrl,
    address_line: siteConfig.business.address.full,
    opening_hours: siteConfig.business.openingHours,
    announcement_banner: "Now Open in Isipingo Beach • Chill. Sip. Repeat.",
    is_banner_active: true
  };

  const client = await getSupabase();
  if (!client) {
    const demoSettings = localStorage.getItem("COFFEE_BREW_DEMO_SETTINGS");
    if (demoSettings) {
      try { return JSON.parse(demoSettings); } catch(e){}
    }
    return defaultSettings;
  }

  try {
    const { data, error } = await client.from("site_settings").select("*").eq("id", "main").single();
    if (error || !data) {
      return defaultSettings;
    }
    return data;
  } catch (e) {
    return defaultSettings;
  }
}

export async function fetchActivityLog(limit = 20) {
  const client = await getSupabase();
  const defaultLog = [
    {
      id: "sample-1",
      action_type: "database_init",
      entity_type: "system",
      entity_name: "Coffee Brew Database",
      old_value: null,
      new_value: "System initialized with 48 menu items",
      user_email: "system@coffeebrew.co.za",
      created_at: new Date(Date.now() - 3600000).toISOString()
    }
  ];

  if (!client) {
    const demoLog = localStorage.getItem("COFFEE_BREW_DEMO_LOG");
    if (demoLog) {
      try { return JSON.parse(demoLog); } catch(e){}
    }
    return defaultLog;
  }

  try {
    const { data, error } = await client
      .from("activity_log")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error || !data) return defaultLog;
    return data;
  } catch (e) {
    return defaultLog;
  }
}

// ============================================================================
// MUTATIONS & AUDIT LOGGING
// ============================================================================

export async function logActivity(actionType, entityType, entityId, entityName, oldValue, newValue, userEmail) {
  const client = await getSupabase();
  const entry = {
    action_type: actionType,
    entity_type: entityType,
    entity_id: String(entityId || ""),
    entity_name: entityName,
    old_value: oldValue ? String(oldValue) : null,
    new_value: newValue ? String(newValue) : null,
    user_email: userEmail || "owner@coffeebrew.co.za",
    created_at: new Date().toISOString()
  };

  if (!client) {
    let currentLogs = [];
    try {
      currentLogs = JSON.parse(localStorage.getItem("COFFEE_BREW_DEMO_LOG") || "[]");
    } catch(e){}
    currentLogs.unshift({ ...entry, id: "demo-" + Date.now() });
    localStorage.setItem("COFFEE_BREW_DEMO_LOG", JSON.stringify(currentLogs.slice(0, 50)));
    return;
  }

  try {
    await client.from("activity_log").insert([entry]);
  } catch(e) {
    console.warn("[Supabase] Failed to write audit log entry:", e);
  }
}

export async function updateMenuItemPrice(id, newBasePrice, sizesObj, adminEmail, itemName = "Menu Item", oldPrice = "") {
  const client = await getSupabase();
  const updatePayload = {
    price: Number(newBasePrice),
    sizes: sizesObj || {},
    updated_at: new Date().toISOString()
  };

  if (!client) {
    let items = siteConfig.menuItems;
    try {
      items = JSON.parse(localStorage.getItem("COFFEE_BREW_DEMO_MENU_ITEMS") || JSON.stringify(siteConfig.menuItems));
    } catch(e){}
    
    const idx = items.findIndex(i => i.id === id);
    if (idx !== -1) {
      items[idx].price = updatePayload.price;
      items[idx].sizes = updatePayload.sizes;
      localStorage.setItem("COFFEE_BREW_DEMO_MENU_ITEMS", JSON.stringify(items));
    }
    await logActivity("price_update", "menu_item", id, itemName, oldPrice, `R${newBasePrice}`, adminEmail);
    return { data: items[idx], error: null };
  }

  const { data, error } = await client
    .from("menu_items")
    .update(updatePayload)
    .eq("id", id)
    .select()
    .single();

  if (!error) {
    await logActivity("price_update", "menu_item", id, itemName, oldPrice, `R${newBasePrice}`, adminEmail);
  }
  return { data, error };
}

export async function toggleMenuItemStatus(id, isActive, adminEmail, itemName = "Menu Item") {
  const client = await getSupabase();
  const updatePayload = {
    is_active: isActive,
    updated_at: new Date().toISOString()
  };

  if (!client) {
    let items = siteConfig.menuItems;
    try {
      items = JSON.parse(localStorage.getItem("COFFEE_BREW_DEMO_MENU_ITEMS") || JSON.stringify(siteConfig.menuItems));
    } catch(e){}
    
    const idx = items.findIndex(i => i.id === id);
    if (idx !== -1) {
      items[idx].is_active = isActive;
      localStorage.setItem("COFFEE_BREW_DEMO_MENU_ITEMS", JSON.stringify(items));
    }
    await logActivity("item_toggle", "menu_item", id, itemName, !isActive ? "Active" : "Hidden", isActive ? "Active" : "Hidden", adminEmail);
    return { data: items[idx], error: null };
  }

  const { data, error } = await client
    .from("menu_items")
    .update(updatePayload)
    .eq("id", id)
    .select()
    .single();

  if (!error) {
    await logActivity("item_toggle", "menu_item", id, itemName, !isActive ? "Active" : "Hidden", isActive ? "Active" : "Hidden", adminEmail);
  }
  return { data, error };
}

export async function saveMenuItem(itemData, adminEmail) {
  const client = await getSupabase();
  const isUpdate = Boolean(itemData.id);
  const now = new Date().toISOString();

  const record = {
    ...itemData,
    price: Number(itemData.price || 0),
    updated_at: now
  };

  if (!isUpdate) {
    record.id = "item-" + Date.now();
    record.created_at = now;
  }

  if (!client) {
    let items = siteConfig.menuItems;
    try {
      items = JSON.parse(localStorage.getItem("COFFEE_BREW_DEMO_MENU_ITEMS") || JSON.stringify(siteConfig.menuItems));
    } catch(e){}

    if (isUpdate) {
      const idx = items.findIndex(i => i.id === record.id);
      if (idx !== -1) items[idx] = { ...items[idx], ...record };
    } else {
      items.push(record);
    }
    localStorage.setItem("COFFEE_BREW_DEMO_MENU_ITEMS", JSON.stringify(items));
    await logActivity(isUpdate ? "item_update" : "item_create", "menu_item", record.id, record.name, null, `R${record.price}`, adminEmail);
    return { data: record, error: null };
  }

  let result;
  if (isUpdate) {
    result = await client.from("menu_items").update(record).eq("id", record.id).select().single();
  } else {
    result = await client.from("menu_items").insert([record]).select().single();
  }

  if (!result.error) {
    await logActivity(isUpdate ? "item_update" : "item_create", "menu_item", record.id, record.name, null, `R${record.price}`, adminEmail);
  }
  return result;
}

export async function deleteMenuItem(id, itemName, adminEmail) {
  const client = await getSupabase();
  if (!client) {
    let items = siteConfig.menuItems;
    try {
      items = JSON.parse(localStorage.getItem("COFFEE_BREW_DEMO_MENU_ITEMS") || JSON.stringify(siteConfig.menuItems));
    } catch(e){}
    items = items.filter(i => i.id !== id);
    localStorage.setItem("COFFEE_BREW_DEMO_MENU_ITEMS", JSON.stringify(items));
    await logActivity("item_delete", "menu_item", id, itemName, "Existed", "Deleted", adminEmail);
    return { error: null };
  }

  const { error } = await client.from("menu_items").delete().eq("id", id);
  if (!error) {
    await logActivity("item_delete", "menu_item", id, itemName, "Existed", "Deleted", adminEmail);
  }
  return { error };
}

export async function saveSpecial(specialData, adminEmail) {
  const client = await getSupabase();
  const isUpdate = Boolean(specialData.id);
  const now = new Date().toISOString();

  const record = {
    title: specialData.title,
    description: specialData.description || "",
    original_price: Number(specialData.original_price),
    special_price: Number(specialData.special_price),
    image_url: specialData.image_url || "./images/coffee-brew-storefront.jpg",
    theme: specialData.theme || "classic-cream",
    badge: specialData.badge || "Special Offer",
    start_date: specialData.start_date || new Date().toISOString().split("T")[0],
    end_date: specialData.end_date || null,
    is_active: specialData.is_active !== undefined ? specialData.is_active : true,
    display_order: Number(specialData.display_order || 0),
    updated_at: now
  };

  if (!client) {
    let specials = [];
    try {
      specials = JSON.parse(localStorage.getItem("COFFEE_BREW_DEMO_SPECIALS") || "[]");
    } catch(e){}

    if (isUpdate) {
      record.id = specialData.id;
      const idx = specials.findIndex(s => s.id === record.id);
      if (idx !== -1) specials[idx] = { ...specials[idx], ...record };
    } else {
      record.id = "special-" + Date.now();
      record.created_at = now;
      specials.unshift(record);
    }
    localStorage.setItem("COFFEE_BREW_DEMO_SPECIALS", JSON.stringify(specials));
    await logActivity(isUpdate ? "special_update" : "special_create", "special", record.id, record.title, null, `R${record.special_price}`, adminEmail);
    return { data: record, error: null };
  }

  let result;
  if (isUpdate) {
    result = await client.from("specials").update(record).eq("id", specialData.id).select().single();
  } else {
    record.created_at = now;
    result = await client.from("specials").insert([record]).select().single();
  }

  if (!result.error) {
    await logActivity(isUpdate ? "special_update" : "special_create", "special", result.data.id, record.title, null, `R${record.special_price}`, adminEmail);
  }
  return result;
}

export async function deleteSpecial(id, specialTitle, adminEmail) {
  const client = await getSupabase();
  if (!client) {
    let specials = [];
    try {
      specials = JSON.parse(localStorage.getItem("COFFEE_BREW_DEMO_SPECIALS") || "[]");
    } catch(e){}
    specials = specials.filter(s => s.id !== id);
    localStorage.setItem("COFFEE_BREW_DEMO_SPECIALS", JSON.stringify(specials));
    await logActivity("special_delete", "special", id, specialTitle, "Active", "Deleted", adminEmail);
    return { error: null };
  }

  const { error } = await client.from("specials").delete().eq("id", id);
  if (!error) {
    await logActivity("special_delete", "special", id, specialTitle, "Active", "Deleted", adminEmail);
  }
  return { error };
}

export async function updateSiteSettings(settingsData, adminEmail) {
  const client = await getSupabase();
  const updatePayload = {
    ...settingsData,
    updated_at: new Date().toISOString()
  };

  if (!client) {
    localStorage.setItem("COFFEE_BREW_DEMO_SETTINGS", JSON.stringify(updatePayload));
    await logActivity("settings_update", "site_settings", "main", "Business Information & Hours", null, "Updated", adminEmail);
    return { data: updatePayload, error: null };
  }

  const { data, error } = await client
    .from("site_settings")
    .update(updatePayload)
    .eq("id", "main")
    .select()
    .single();

  if (!error) {
    await logActivity("settings_update", "site_settings", "main", "Business Information & Hours", null, "Updated", adminEmail);
  }
  return { data, error };
}

// ============================================================================
// REALTIME SUBSCRIPTION ENGINE
// Solves the multi-device sync issue: Automatically updates phone A when phone B edits
// ============================================================================

export async function subscribeToRealtimeChanges(handlers = {}) {
  const client = await getSupabase();
  if (!client) {
    console.log("[Realtime] Running in Demo Mode (Local storage updates only).");
    if (handlers.onStatusChange) handlers.onStatusChange("demo");
    return { unsubscribe: () => {} };
  }

  if (activeChannel) {
    try { activeChannel.unsubscribe(); } catch(e){}
    activeChannel = null;
  }

  if (handlers.onStatusChange) handlers.onStatusChange("connecting");

  const channel = client
    .channel("coffee-brew-public-realtime")
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "menu_items" },
      payload => {
        console.log("[Realtime] Menu Item change received:", payload);
        if (handlers.onMenuItemChange) handlers.onMenuItemChange(payload);
      }
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "specials" },
      payload => {
        console.log("[Realtime] Special promotion change received:", payload);
        if (handlers.onSpecialChange) handlers.onSpecialChange(payload);
      }
    )
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "site_settings" },
      payload => {
        console.log("[Realtime] Site settings change received:", payload);
        if (handlers.onSettingsChange) handlers.onSettingsChange(payload);
      }
    )
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "activity_log" },
      payload => {
        console.log("[Realtime] Activity log entry:", payload);
        if (handlers.onActivityChange) handlers.onActivityChange(payload);
      }
    )
    .subscribe((status) => {
      console.log("[Realtime] Channel status:", status);
      if (handlers.onStatusChange) {
        if (status === "SUBSCRIBED") handlers.onStatusChange("connected");
        else if (status === "TIMED_OUT" || status === "CHANNEL_ERROR") handlers.onStatusChange("error");
        else if (status === "CLOSED") handlers.onStatusChange("disconnected");
      }
    });

  activeChannel = channel;

  // Window visibilitychange listener: Automatically refetches when a user unlocks their phone or switches back to tab
  const handleVisibilityChange = () => {
    if (document.visibilityState === "visible") {
      console.log("[Sync] Tab became visible. Triggering background refresh.");
      if (handlers.onRefetch) handlers.onRefetch();
    }
  };

  const handleOnline = () => {
    console.log("[Sync] Network back online. Reconnecting and refetching.");
    if (handlers.onRefetch) handlers.onRefetch();
  };

  if (typeof window !== "undefined") {
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("online", handleOnline);
  }

  return {
    unsubscribe: () => {
      if (channel) channel.unsubscribe();
      if (typeof window !== "undefined") {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
        window.removeEventListener("online", handleOnline);
      }
    }
  };
}
