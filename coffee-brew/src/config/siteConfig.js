/**
 * COFFEE BREW - Central Site & Menu Configuration
 * Source of Truth: Original Coffee Brew Menu Artwork & Google Maps Verified Listing
 * Location: Shop 4, 21 The Avenue East, Isipingo Beach, KZN, South Africa
 * Coordinates: -29.9905904, 30.9432587
 */

export const siteConfig = {
  business: {
    name: "COFFEE BREW",
    tagline: "MORE THAN JUST COFFEE",
    established: "2021",
    phrases: [
      "Chill. Sip. Repeat.",
      "Good drinks, brighter days.",
      "Great food, better company.",
      "Burger happiness"
    ],
    address: {
      line1: "Shop 4, 21 The Avenue East",
      suburb: "Isipingo Beach",
      province: "KwaZulu-Natal",
      country: "South Africa",
      full: "Shop 4, 21 The Avenue East, Isipingo Beach, KwaZulu-Natal, South Africa"
    },
    contact: {
      phoneDisplay: "06 786 34567",
      phoneInternational: "+27 67 863 4567",
      whatsappNumber: "27678634567",
      whatsappUrl: "https://wa.me/27678634567",
      instagramHandle: "@coffeebrew_1",
      instagramUrl: "https://www.instagram.com/coffeebrew_1/"
    },
    googleMaps: {
      query: "Coffee brew, Shop 4, 21 The Avenue East, Isipingo Beach, KwaZulu-Natal, South Africa",
      coordinates: {
        lat: -29.9905904,
        lng: 30.9432587
      },
      placeUrl: "https://www.google.com/maps/place/Coffee+brew/@-29.9905904,30.9432587,17z/data=!3m1!4b1!4m6!3m5!1s0x1ef7ad0045405189:0xaa4a9b69bc58c362!8m2!3d-29.9905904!4d30.9432587!16s%2Fg%2F11wj5mxywz",
      embedUrl: "https://maps.google.com/maps?q=-29.9905904,30.9432587&hl=en&z=17&output=embed",
      directionUrl: "https://www.google.com/maps/dir/?api=1&destination=-29.9905904,30.9432587"
    },
    openingHours: [
      { days: "Mon – Thu", hours: "07:00 – 19:00", display: "7am – 7pm", dayNums: [1, 2, 3, 4], openHour: 7, closeHour: 19 },
      { days: "Fri – Sat", hours: "08:00 – 20:00", display: "8am – 8pm", dayNums: [5, 6], openHour: 8, closeHour: 20 },
      { days: "Sunday", hours: "09:00 – 18:00", display: "9am – 6pm", dayNums: [0], openHour: 9, closeHour: 18 }
    ],
    currency: "R"
  },

  theme: {
    colors: {
      bgWarm: "#F7F1E5",
      primaryGreen: "#465333",
      primaryGreenDark: "#313b24",
      primaryGreenLight: "#596a42",
      darkText: "#171714",
      charcoalMuted: "#5c5c54",
      secondaryBeige: "#E8DDC9",
      beigeLight: "#F2ECE0",
      white: "#FFFFFF"
    }
  },

  categories: [
    { 
      id: "hot-drinks", 
      name: "Hot Drinks", 
      icon: "☕", 
      subtitle: "Small 250ml • Medium 350ml • Large 500ml",
      quote: "Chill • Sip • Repeat"
    },
    { 
      id: "cold-drinks", 
      name: "Cold Drinks & Freezos", 
      icon: "🧊", 
      subtitle: "Blended over ice • Medium & Large",
      quote: "Good drinks, brighter days"
    },
    { 
      id: "shakes-boba", 
      name: "Shakes & Boba", 
      icon: "🥤", 
      subtitle: "Handcrafted gourmet shakes & popping pearls" 
    },
    { 
      id: "specialty-drinks", 
      name: "Specialty Drinks", 
      icon: "🍹", 
      subtitle: "Signature iced refreshers • One size" 
    },
    { 
      id: "burgers-chicken", 
      name: "Burgers & Chicken", 
      icon: "🍔", 
      subtitle: "Toasted bun, lettuce, caramelised onions & sauce",
      quote: "Burger happiness"
    },
    { 
      id: "sandwiches", 
      name: "Sandwiches", 
      icon: "🥪", 
      subtitle: "Two slices of golden toasted bread",
      image: "./images/gourmet-toasted-sandwiches.jpg"
    },
    { 
      id: "pies", 
      name: "Puff Pies", 
      icon: "🥧", 
      subtitle: "Full puff pastry pies, served piping hot",
      image: "./images/fresh-puff-pies.jpg"
    },
    { 
      id: "savouries", 
      name: "Savouries", 
      icon: "🥟", 
      subtitle: "Mince, chicken, potato, cheese & corn" 
    },
    { 
      id: "bubble-waffles", 
      name: "Bubble Waffles", 
      icon: "🧇", 
      subtitle: "Freshly pressed warm bubble waffles & loaded toppings" 
    },
    { 
      id: "baking", 
      name: "Baking & Cakes", 
      icon: "🍰", 
      subtitle: "Muffins, brownies, doughnuts & fresh cakes",
      image: "./images/chocolate-cake-slice.jpg",
      quote: "Great food, better company"
    }
  ],

  menuItems: [
    // ---------------- HOT DRINKS ----------------
    {
      id: "hot-cappuccino",
      name: "Cappuccino",
      category: "hot-drinks",
      description: "Rich espresso topped with smooth velvety microfoam and dusted with fine cocoa powder.",
      sizes: {
        Small: { label: "Small (250 ml)", price: 25 },
        Medium: { label: "Medium (350 ml)", price: 30 },
        Large: { label: "Large (500 ml)", price: 35 }
      },
      defaultSize: "Medium",
      availableExtras: ["extra-espresso", "syrup"],
      tags: ["Popular", "Barista Classic"]
    },
    {
      id: "hot-americano",
      name: "Americano",
      category: "hot-drinks",
      description: "Bold double espresso lengthened with hot filtered water for a clean, aromatic coffee experience.",
      sizes: {
        Small: { label: "Small (250 ml)", price: 20 },
        Medium: { label: "Medium (350 ml)", price: 25 },
        Large: { label: "Large (500 ml)", price: 30 }
      },
      defaultSize: "Medium",
      availableExtras: ["extra-espresso", "syrup"]
    },
    {
      id: "hot-latte",
      name: "Latte",
      category: "hot-drinks",
      description: "Silky steamed milk poured over a shot of espresso with a delicate cream layer.",
      sizes: {
        Small: { label: "Small (250 ml)", price: 22 },
        Medium: { label: "Medium (350 ml)", price: 27 },
        Large: { label: "Large (500 ml)", price: 32 }
      },
      defaultSize: "Medium",
      availableExtras: ["extra-espresso", "syrup"]
    },
    {
      id: "hot-cafe-mocha",
      name: "Café Mocha",
      category: "hot-drinks",
      description: "Rich chocolate ganache infused with dark espresso and topped with steamed milk foam.",
      sizes: {
        Small: { label: "Small (250 ml)", price: 30 },
        Medium: { label: "Medium (350 ml)", price: 35 },
        Large: { label: "Large (500 ml)", price: 40 }
      },
      defaultSize: "Medium",
      availableExtras: ["extra-espresso", "syrup"]
    },
    {
      id: "hot-nutella-mocha",
      name: "Nutella Mocha",
      category: "hot-drinks",
      description: "Decadent pure Nutella hazelnut cocoa blended with rich espresso and warm textured milk.",
      sizes: {
        Medium: { label: "Medium (350 ml)", price: 40 },
        Large: { label: "Large (500 ml)", price: 45 }
      },
      defaultSize: "Medium",
      availableExtras: ["extra-espresso", "syrup"],
      tags: ["House Special"]
    },
    {
      id: "hot-flat-white",
      name: "Flat White",
      category: "hot-drinks",
      description: "Expertly pulled double ristretto blended seamlessly with smooth steamed whole milk.",
      sizes: {
        Small: { label: "Small (250 ml)", price: 35 }
      },
      defaultSize: "Small",
      availableExtras: ["extra-espresso", "syrup"]
    },
    {
      id: "hot-cortado",
      name: "Cortado",
      category: "hot-drinks",
      description: "Equal parts intense espresso and warm silky milk in a classic barista glass.",
      sizes: {
        Small: { label: "Small (250 ml)", price: 30 }
      },
      defaultSize: "Small",
      availableExtras: ["extra-espresso"]
    },
    {
      id: "hot-chocolate",
      name: "Hot Chocolate",
      category: "hot-drinks",
      description: "Comforting premium Dutch cocoa melted into creamy steamed milk.",
      sizes: {
        Small: { label: "Small (250 ml)", price: 25 },
        Medium: { label: "Medium (350 ml)", price: 30 },
        Large: { label: "Large (500 ml)", price: 35 }
      },
      defaultSize: "Medium",
      availableExtras: ["syrup"]
    },
    {
      id: "hot-white-chocolate",
      name: "White Hot Chocolate",
      category: "hot-drinks",
      description: "Velvety melted white chocolate swirled with warm froth and vanilla aromatics.",
      sizes: {
        Small: { label: "Small (250 ml)", price: 25 },
        Medium: { label: "Medium (350 ml)", price: 30 },
        Large: { label: "Large (500 ml)", price: 35 }
      },
      defaultSize: "Medium",
      availableExtras: ["syrup"]
    },
    {
      id: "hot-chai-latte",
      name: "Chai Latte",
      category: "hot-drinks",
      description: "Spiced black tea infused with cardamom, cinnamon, clove, ginger and warm honey milk.",
      sizes: {
        Small: { label: "Small (250 ml)", price: 25 },
        Medium: { label: "Medium (350 ml)", price: 30 },
        Large: { label: "Large (500 ml)", price: 35 }
      },
      defaultSize: "Medium",
      availableExtras: ["extra-espresso", "syrup"]
    },
    {
      id: "hot-tea",
      name: "Tea",
      category: "hot-drinks",
      description: "Traditional brewed Ceylon tea served piping hot with milk and sugar to taste.",
      sizes: {
        Medium: { label: "Medium (350 ml)", price: 15 }
      },
      defaultSize: "Medium"
    },

    // ---------------- COLD DRINKS & FREEZOS ----------------
    {
      id: "cold-iced-coffee",
      name: "Iced Coffee",
      category: "cold-drinks",
      description: "Freshly pulled espresso poured over crisp ice and blended with chilled milk.",
      sizes: {
        Medium: { label: "Medium", price: 30 },
        Large: { label: "Large", price: 40 }
      },
      defaultSize: "Medium",
      tags: ["Refreshing"]
    },
    {
      id: "cold-mocha-freezo",
      name: "Mocha Freezo",
      category: "cold-drinks",
      description: "Blended over ice with rich dark chocolate, roasted espresso and topped creamy.",
      sizes: {
        Medium: { label: "Medium", price: 30 },
        Large: { label: "Large", price: 40 }
      },
      defaultSize: "Medium"
    },
    {
      id: "cold-salted-caramel-freezo",
      name: "Salted Caramel Freezo",
      category: "cold-drinks",
      description: "Golden buttery salted caramel crushed with ice and coffee into a thick chilled indulgence.",
      sizes: {
        Medium: { label: "Medium", price: 30 },
        Large: { label: "Large", price: 40 }
      },
      defaultSize: "Medium",
      tags: ["Bestseller"]
    },
    {
      id: "cold-chai-freezo",
      name: "Chai Freezo",
      category: "cold-drinks",
      description: "Aromatic spicy chai spices blended frost-cold over crushed ice.",
      sizes: {
        Medium: { label: "Medium", price: 30 },
        Large: { label: "Large", price: 40 }
      },
      defaultSize: "Medium"
    },
    {
      id: "cold-fudge-freezo",
      name: "Fudge Freezo",
      category: "cold-drinks",
      description: "White chocolate and butterscotch blended thick over ice.",
      sizes: {
        Medium: { label: "Medium", price: 30 },
        Large: { label: "Large", price: 40 }
      },
      defaultSize: "Medium",
      tags: ["Signature"]
    },
    {
      id: "cold-variety-cold-drinks",
      name: "Variety Cold Drinks",
      category: "cold-drinks",
      description: "Coke, Sprite, Fanta, Stoney, Still Water and more chilled beverages.",
      price: 15,
      pricePrefix: "From",
      options: ["Coke", "Sprite", "Fanta", "Stoney Ginger Beer", "Still Mineral Water", "Sparkling Water"]
    },

    // ---------------- SHAKES & BOBA ----------------
    {
      id: "shake-nutella-milkshake",
      name: "Nutella Milkshake",
      category: "shakes-boba",
      description: "Decadent thick milkshake blended with generous spoonfuls of real Nutella, cream and hazelnut drizzle.",
      sizes: {
        Medium: { label: "Medium", price: 40 },
        Large: { label: "Large", price: 50 }
      },
      defaultSize: "Medium",
      tags: ["Must Try"]
    },
    {
      id: "shake-classic-milkshake",
      name: "Milkshake",
      category: "shakes-boba",
      description: "Thick creamy dairy milkshake available in 10 classic handcrafted flavours.",
      sizes: {
        Medium: { label: "Medium", price: 30 },
        Large: { label: "Large", price: 35 }
      },
      defaultSize: "Medium",
      options: [
        "Vanilla", "Chocolate", "Strawberry", "Lime", "Bubblegum",
        "Cotton Candy", "Marshmallow", "Salted Caramel", "Liquorice", "Iced Coffee"
      ]
    },
    {
      id: "shake-popping-boba",
      name: "Fizzy Popping Boba",
      category: "shakes-boba",
      description: "Fizzy refreshing fruit tea drink loaded with popping juice pearls.",
      sizes: {
        Medium: { label: "Medium", price: 20 },
        Large: { label: "Large", price: 30 }
      },
      defaultSize: "Medium",
      options: ["Passion fruit", "Strawberry", "Blueberry"],
      tags: ["Refreshing"]
    },
    {
      id: "shake-affogato",
      name: "Affogato",
      category: "shakes-boba",
      description: "Velvety soft serve ice cream drowned in a freshly extracted double shot of dark espresso.",
      sizes: {
        Medium: { label: "Medium", price: 40 },
        Large: { label: "Large", price: 45 }
      },
      defaultSize: "Medium"
    },

    // ---------------- SPECIALTY DRINKS ----------------
    {
      id: "special-vietnamese-coffee",
      name: "Vietnamese Iced Coffee",
      category: "specialty-drinks",
      description: "Bold dark roast coffee slow-damped over sweetened condensed milk and poured over crystal ice.",
      price: 40,
      sizeNote: "One size",
      tags: ["Specialty"]
    },
    {
      id: "special-biscoff-freezo",
      name: "Biscoff Freezo",
      category: "specialty-drinks",
      description: "Blended Lotus Biscoff speculoos biscuits, caramelized spiced spread and frosted cream.",
      price: 55,
      sizeNote: "One size",
      tags: ["Customer Favourite"]
    },
    {
      id: "special-red-bull-freezo",
      name: "Red Bull Freezo",
      category: "specialty-drinks",
      description: "Red Bull energy boost, Sprite and a fruit cordial of your choice blended icy cool.",
      price: 50,
      sizeNote: "One size"
    },
    {
      id: "special-strawberry-daiquiri",
      name: "Strawberry Daiquiri (Alcohol-Free)",
      category: "specialty-drinks",
      description: "Zesty crushed strawberries, freshly squeezed lime juice and frosted slush.",
      price: 45,
      sizeNote: "One size",
      tags: ["Zero Alcohol"]
    },
    {
      id: "special-summer-splash",
      name: "Summer Splash",
      category: "specialty-drinks",
      description: "Sprite, fruit cordial and a scoop of creamy fruity ice cream.",
      price: 40,
      sizeNote: "One size"
    },

    // ---------------- BURGERS & CHICKEN ----------------
    {
      id: "burger-beef-solo",
      name: "100% Beef Burger",
      category: "burgers-chicken",
      description: "Pure beef patty on a toasted bun with fresh crisp lettuce, caramelised onions and house sauce.",
      price: 50,
      availableExtras: ["add-cheese", "extra-chips"],
      tags: ["Burger Happiness"]
    },
    {
      id: "burger-beef-combo",
      name: "Beef Burger + Chips",
      category: "burgers-chicken",
      description: "100% beef burger on a toasted bun with caramelised onions, fresh lettuce and sauce, served with golden hot chips.",
      price: 65,
      availableExtras: ["add-cheese", "extra-chips"],
      tags: ["Combo Deal"]
    },
    {
      id: "burger-chicken-solo",
      name: "Crumbed Chicken Burger",
      category: "burgers-chicken",
      description: "Crispy golden crumbed chicken breast on toasted bun with crisp lettuce, caramelised onions and zesty peri-mayo sauce.",
      price: 40,
      availableExtras: ["add-cheese", "extra-chips"]
    },
    {
      id: "burger-chicken-combo",
      name: "Crumbed Chicken Burger + Chips",
      category: "burgers-chicken",
      description: "Crumbed chicken burger with peri-mayo, caramelised onions and lettuce, served with seasoned golden chips.",
      price: 55,
      availableExtras: ["add-cheese", "extra-chips"],
      tags: ["Top Value"]
    },
    {
      id: "chicken-strips-chips",
      name: "Chicken Strips and Chips",
      category: "burgers-chicken",
      description: "4 succulent crumbed chicken breast strips, golden crispy chips and our signature peri-mayo dip.",
      price: 40,
      availableExtras: ["add-cheese", "extra-chips"]
    },
    {
      id: "chicken-steak-roll",
      name: "Chicken & Steak Roll",
      category: "burgers-chicken",
      description: "Tender seasoned chicken and savoury steak strips packed into a soft toasted roll with grilled onions and house basting.",
      price: 40,
      availableExtras: ["add-cheese", "extra-chips"]
    },
    {
      id: "chicken-steak-roti",
      name: "Chicken & Steak Roti Wraps",
      category: "burgers-chicken",
      description: "Warm flaky roti wrapped around juicy spiced chicken & tender steak with onions and peri-mayo.",
      price: 40,
      availableExtras: ["add-cheese", "extra-chips"]
    },

    // ---------------- SANDWICHES ----------------
    {
      id: "sandwich-chicken-mayo",
      name: "Chicken Mayo Sandwich",
      category: "sandwiches",
      description: "Two slices of toasted bread filled with tender chicken, creamy mayo and crisp lettuce.",
      price: 40,
      tags: ["Freshly Toasted"]
    },
    {
      id: "sandwich-steak",
      name: "Steak Sandwich",
      category: "sandwiches",
      description: "Two slices of toasted bread packed with juicy steak slices, peri-mayo and crisp lettuce.",
      price: 50,
      tags: ["Rich & Tender"]
    },
    {
      id: "sandwich-chip-cheese",
      name: "Chip and Cheese Sandwich",
      category: "sandwiches",
      description: "Two slices of toasted bread loaded with hot potato chips, melted cheese and peri-mayo.",
      price: 25,
      tags: ["Local Classic"]
    },
    {
      id: "sandwich-cheese-tomato",
      name: "Cheese and Tomato Sandwich",
      category: "sandwiches",
      description: "Two slices of toasted bread with melted golden cheese and fresh ripe sliced tomatoes.",
      price: 25
    },

    // ---------------- PIES ----------------
    {
      id: "pie-variety",
      name: "Variety of Pies",
      category: "pies",
      description: "Full puff pastry pies with rich savoury fillings, baked golden and served steaming hot.",
      price: 30,
      options: ["Chicken peri-peri", "Mutton karahi", "Mutton curry", "Pepper steak"],
      tags: ["Full Puff", "Hot & Flaky"]
    },

    // ---------------- SAVOURIES ----------------
    {
      id: "savoury-samoosa-each",
      name: "Samoosas (Single)",
      category: "savouries",
      description: "Crispy golden triangular pastry fried crisp with savoury spice filling.",
      price: 7,
      sizeNote: "R7 each",
      options: ["Mince", "Chicken", "Potato", "Cheese and corn"]
    },
    {
      id: "savoury-samoosas-trio",
      name: "3 Samoosas",
      category: "savouries",
      description: "Trio of freshly fried golden samoosas with your choice of savory fillings.",
      price: 20,
      sizeNote: "3 for R20",
      options: ["Assorted", "Mince", "Chicken", "Potato", "Cheese and corn"],
      tags: ["Great Value"]
    },
    {
      id: "savoury-variety",
      name: "Variety of Savouries",
      category: "savouries",
      description: "Freshly prepared savoury pastries including mince, chicken, potato, cheese and corn.",
      price: 10,
      pricePrefix: "From",
      options: ["Mince", "Chicken", "Potato", "Cheese and corn"]
    },

    // ---------------- BUBBLE WAFFLES ----------------
    {
      id: "waffle-plain",
      name: "Bubble Waffle - Plain + 1 Topping",
      category: "bubble-waffles",
      description: "Golden warm bubble waffle freshly baked to a crisp finish, served with your choice of 1 topping.",
      price: 55,
      options: ["Vanilla Soft Serve", "Chocolate Drizzle", "Caramel Sauce", "Sprinkles", "Fresh Strawberries"]
    },
    {
      id: "waffle-nutella-brownie",
      name: "Nutella Brownie Bubble Waffle",
      category: "bubble-waffles",
      description: "Warm bubble waffle folded with gooey chocolate brownie chunks, warm Nutella sauce and ice cream.",
      price: 65,
      tags: ["Most Indulgent"]
    },
    {
      id: "waffle-peppermint-aero",
      name: "Peppermint Aero Bubble Waffle",
      category: "bubble-waffles",
      description: "Crushed Nestlé Peppermint Aero mint chocolate bubbles, chocolate fudge drizzle and creamy soft serve.",
      price: 65
    },
    {
      id: "waffle-ferrero",
      name: "Ferrero Bubble Waffle",
      category: "bubble-waffles",
      description: "Crushed Ferrero Rocher hazelnut chocolates, warm cocoa cream and roasted nut crumble.",
      price: 65
    },
    {
      id: "waffle-biscoff",
      name: "Biscoff Bubble Waffle",
      category: "bubble-waffles",
      description: "Spiced Lotus Biscoff biscuit crumble, velvety speculoos spread and cold vanilla ice cream.",
      price: 65,
      tags: ["Fan Favourite"]
    },
    {
      id: "waffle-mini",
      name: "Mini Bubble Waffle",
      category: "bubble-waffles",
      description: "A compact portion of freshly baked bubble waffle with sweet toppings, ideal for a quick treat.",
      price: 45
    },

    // ---------------- BAKING & CAKES ----------------
    {
      id: "bake-muffin",
      name: "Artisan Muffin",
      category: "baking",
      description: "Freshly baked large muffin bursting with rich fillings.",
      price: 20,
      options: ["Choc-chip", "Cappuccino", "Blueberry", "Lemon and poppy seed"]
    },
    {
      id: "bake-brownie",
      name: "Chocolate Brownie",
      category: "baking",
      description: "Dense, chewy dark chocolate fudge brownie with a glossy cracked crust.",
      price: 20
    },
    {
      id: "bake-brownie-ice-cream",
      name: "Brownie + Ice Cream",
      category: "baking",
      description: "Warm chocolate fudge brownie served straight from the oven with a scoop of vanilla ice cream.",
      price: 30,
      tags: ["Sweet Harmony"]
    },
    {
      id: "bake-doughnut",
      name: "Long Cream Doughnut",
      category: "baking",
      description: "Piped choux style long doughnut filled with sweetened whipped dairy cream and sugar dust.",
      price: 20
    },
    {
      id: "bake-biscuits",
      name: "Artisan Biscuits",
      category: "baking",
      description: "Freshly baked crisp butter biscuits, perfect companion to hot cappuccino and tea.",
      price: 15
    },
    {
      id: "bake-fresh-cakes",
      name: "Fresh Whole & Sliced Cakes",
      category: "baking",
      description: "Daily selection of fresh gourmet celebration and teatime cakes in our bakery display counter.",
      price: 0,
      isPriceOnRequest: true,
      priceDisplay: "Price on request",
      tags: ["Daily Fresh Display"]
    }
  ],

  // Common extras for customization
  extrasList: {
    "extra-espresso": { id: "extra-espresso", name: "Extra espresso shot", price: 15 },
    "syrup": { id: "syrup", name: "Flavour syrup (Vanilla / Caramel / Hazelnut)", price: 10 },
    "add-cheese": { id: "add-cheese", name: "Add cheese slice", price: 7 },
    "extra-chips": { id: "extra-chips", name: "Portion of chips", price: 15 }
  },

  // Food & drink gallery items - Real photos from Google Maps & Menu Artwork
  gallery: [
    {
      id: "g-storefront",
      title: "Coffee Brew Cafe & Storefront",
      category: "Cafe & Atmosphere",
      caption: "Our welcoming cafe entrance at Shop 4, 21 The Avenue East, Isipingo Beach.",
      src: "./images/coffee-brew-storefront.jpg"
    },
    {
      id: "g-sandwiches",
      title: "Our Gourmet Toasted Sandwiches",
      category: "Food",
      caption: "Juicy Steak & Melted Cheese, Tender Chicken Mayo, Savoury Veg, and Crispy Chip & Cheese.",
      src: "./images/gourmet-toasted-sandwiches.jpg"
    },
    {
      id: "g-pies",
      title: "Freshly Baked Golden Puff Pies",
      category: "Food",
      caption: "Fresh out of the oven: Chicken peri-peri, mutton curry, mutton karahi and pepper steak puff pies.",
      src: "./images/fresh-puff-pies.jpg"
    },
    {
      id: "g-cake",
      title: "Decadent Layered Chocolate Fudge Cake",
      category: "Food",
      caption: "Rich triple-layer chocolate fudge cake topped with fresh cream, served daily.",
      src: "./images/chocolate-cake-slice.jpg"
    },
    {
      id: "g-dessert-cups",
      title: "Soft Serve Sundaes & Marshmallow Cups",
      category: "Food",
      caption: "Handcrafted soft serve sundaes loaded with mini marshmallows, crushed Oreos and chocolate flakes.",
      src: "./images/dessert-icecream-cups.jpg"
    },
    {
      id: "g-strawberries",
      title: "Fresh Strawberry & Cookie Crumble Sundae",
      category: "Food",
      caption: "Creamy soft serve loaded with sliced fresh strawberries and crunchy chocolate cookie crumble.",
      src: "./images/softserve-strawberries.jpg"
    },
    {
      id: "g-marshmallows",
      title: "Marshmallow & Flake Sweet Treat",
      category: "Food",
      caption: "Being freshly prepared: dessert cups with fluffy marshmallows and dusted chocolate flakes.",
      src: "./images/marshmallow-treats.jpg"
    },
    {
      id: "menu-art-drinks",
      title: "Original Coffee Brew Drinks Menu Artwork",
      category: "Menu Artwork",
      caption: "Verified original drinks menu with hot drinks, cold freezos, boba and specialty drinks.",
      src: "./images/original-menu-drinks.webp"
    },
    {
      id: "menu-art-food",
      title: "Original Coffee Brew Food Menu Artwork",
      category: "Menu Artwork",
      caption: "Verified original food menu featuring burgers, sandwiches, pies, savouries, waffles and baking.",
      src: "./images/original-menu-food.webp"
    }
  ]
};

// Make accessible to browser scripts
if (typeof window !== "undefined") {
  window.COFFEE_BREW_CONFIG = siteConfig;
}
