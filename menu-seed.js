/**
 * Rolls Singh — Original Seed Menu & Shop Settings (Single Source of Truth)
 * Transcribed directly from the shop's Veg Rolls, Non-Veg Rolls, and Burger & Sandwiches menus.
 * All prices are in INR (₹). Taxes extra.
 */

export const SETTINGS_SEED = {
  whatsappNumber: "919288359253",
  phone: "+91 92883 59253",
  address:
    "Gurdwara Colony, Outer Circle Road, South Park, Bistupur, Jamshedpur, Jharkhand 831001",
  openingTime: "4 PM",
  closingTime: "4 AM"
};

export const MENU_SEED = {
  categories: [
    { id: "veg-rolls", name: "Veg Rolls", order: 1 },
    { id: "nonveg-rolls", name: "Non-Veg Rolls", order: 2 },
    { id: "burgers", name: "Burgers", order: 3 },
    { id: "sandwiches", name: "Sandwiches", order: 4 },
    { id: "fries", name: "Fries", order: 5 },
    { id: "addons", name: "Add-ons", order: 6 }
  ],
  items: [
    // Veg Rolls — Classic
    {
      id: "vr-potato-roll",
      name: "Potato Roll",
      categoryId: "veg-rolls",
      veg: true,
      price: 89,
      mealPrice: 169,
      available: true,
      note: "Classic"
    },

    // Veg Rolls — Favourites
    {
      id: "vr-veg-manchurian-roll",
      name: "Veg Manchurian Roll",
      categoryId: "veg-rolls",
      veg: true,
      price: 169,
      mealPrice: 249,
      available: true,
      note: "Favourites"
    },
    {
      id: "vr-sweet-corn-roll",
      name: "Sweet Corn Roll",
      categoryId: "veg-rolls",
      veg: true,
      price: 169,
      mealPrice: 249,
      available: true,
      note: "Favourites"
    },
    {
      id: "vr-veg-kabab-tikki-roll",
      name: "Veg Kabab Tikki Roll",
      categoryId: "veg-rolls",
      veg: true,
      price: 169,
      mealPrice: 249,
      available: true,
      note: "Favourites"
    },
    {
      id: "vr-hara-bhara-kabab-roll",
      name: "Hara Bhara Kabab Roll",
      categoryId: "veg-rolls",
      veg: true,
      price: 169,
      mealPrice: 249,
      available: true,
      note: "Favourites"
    },
    {
      id: "vr-paneer-roll",
      name: "Paneer Roll",
      categoryId: "veg-rolls",
      veg: true,
      price: 169,
      mealPrice: 249,
      available: true,
      note: "Favourites"
    },

    // Veg Rolls — Signature
    {
      id: "vr-chilli-paneer-roll",
      name: "Chilli Paneer Roll",
      categoryId: "veg-rolls",
      veg: true,
      price: 179,
      mealPrice: 259,
      available: true,
      note: "Signature"
    },
    {
      id: "vr-soya-chaap-roll",
      name: "Soya Chaap Roll",
      categoryId: "veg-rolls",
      veg: true,
      price: 179,
      mealPrice: 259,
      available: true,
      note: "Signature"
    },
    {
      id: "vr-paneer-bhurji-roll",
      name: "Paneer Bhurji Roll",
      categoryId: "veg-rolls",
      veg: true,
      price: 179,
      mealPrice: 259,
      available: true,
      note: "Signature"
    },
    {
      id: "vr-malai-chaap-roll",
      name: "Malai Chaap Roll",
      categoryId: "veg-rolls",
      veg: true,
      price: 179,
      mealPrice: 259,
      available: true,
      note: "Signature"
    },

    // Veg Rolls — Supreme
    {
      id: "vr-veg-seekh-kabab-roll",
      name: "Veg Seekh Kabab Roll",
      categoryId: "veg-rolls",
      veg: true,
      price: 189,
      mealPrice: 269,
      available: true,
      note: "Supreme"
    },
    {
      id: "vr-soya-shami-kabab-roll",
      name: "Soya Shami Kabab Roll",
      categoryId: "veg-rolls",
      veg: true,
      price: 189,
      mealPrice: 269,
      available: true,
      note: "Supreme"
    },
    {
      id: "vr-mushroom-roll",
      name: "Mushroom Roll",
      categoryId: "veg-rolls",
      veg: true,
      price: 189,
      mealPrice: 269,
      available: true,
      note: "Supreme"
    },

    // Veg Rolls — Special
    {
      id: "vr-special-veg-roll",
      name: "Special Veg Roll",
      categoryId: "veg-rolls",
      veg: true,
      price: 249,
      mealPrice: 329,
      available: true,
      note: "Special"
    },

    // Veg Rolls — 2 fillers in 1 roll
    {
      id: "vr-paneer-potato",
      name: "Paneer + Potato",
      categoryId: "veg-rolls",
      veg: true,
      price: 239,
      mealPrice: 319,
      available: true,
      note: "2 fillers in 1 roll"
    },
    {
      id: "vr-kabab-tikki-paneer",
      name: "Kabab Tikki + Paneer",
      categoryId: "veg-rolls",
      veg: true,
      price: 239,
      mealPrice: 319,
      available: true,
      note: "2 fillers in 1 roll"
    },
    {
      id: "vr-mushroom-hara-bhara-kabab",
      name: "Mushroom + Hara Bhara Kabab",
      categoryId: "veg-rolls",
      veg: true,
      price: 239,
      mealPrice: 319,
      available: true,
      note: "2 fillers in 1 roll"
    },
    {
      id: "vr-veg-seekh-paneer-bhurji",
      name: "Veg Seekh + Paneer Bhurji",
      categoryId: "veg-rolls",
      veg: true,
      price: 239,
      mealPrice: 319,
      available: true,
      note: "2 fillers in 1 roll"
    },

    // Non-Veg Rolls — Classic
    {
      id: "nvr-double-egg-roll",
      name: "Double Egg Roll",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 89,
      mealPrice: 169,
      available: true,
      note: "Classic"
    },

    // Non-Veg Rolls — Favourites
    {
      id: "nvr-chicken-manchurian-roll",
      name: "Chicken Manchurian Roll",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 179,
      mealPrice: 259,
      available: true,
      note: "Favourites"
    },
    {
      id: "nvr-chicken-roll",
      name: "Chicken Roll",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 179,
      mealPrice: 259,
      available: true,
      note: "Favourites"
    },
    {
      id: "nvr-bhuna-chicken-roll",
      name: "Bhuna Chicken Roll",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 179,
      mealPrice: 259,
      available: true,
      note: "Favourites"
    },
    {
      id: "nvr-malai-chicken-roll",
      name: "Malai Chicken Roll",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 179,
      mealPrice: 259,
      available: true,
      note: "Favourites"
    },
    {
      id: "nvr-chicken-kabab-tikki-roll",
      name: "Chicken Kabab Tikki Roll",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 179,
      mealPrice: 259,
      available: true,
      note: "Favourites"
    },
    {
      id: "nvr-chicken-seekh-kabab-roll",
      name: "Chicken Seekh Kabab Roll",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 179,
      mealPrice: 259,
      available: true,
      note: "Favourites"
    },

    // Non-Veg Rolls — Signature
    {
      id: "nvr-chilli-chicken-roll",
      name: "Chilli Chicken Roll",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 189,
      mealPrice: 269,
      available: true,
      note: "Signature"
    },
    {
      id: "nvr-butter-chicken-roll",
      name: "Butter Chicken Roll",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 189,
      mealPrice: 269,
      available: true,
      note: "Signature"
    },
    {
      id: "nvr-hot-shot-chicken-roll",
      name: "Hot Shot Chicken Roll",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 189,
      mealPrice: 269,
      available: true,
      note: "Signature"
    },
    {
      id: "nvr-chicken-shami-kabab-roll",
      name: "Chicken Shami Kabab Roll",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 189,
      mealPrice: 269,
      available: true,
      note: "Signature"
    },
    {
      id: "nvr-mutton-seekh-kabab-roll",
      name: "Mutton Seekh Kabab Roll",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 189,
      mealPrice: 269,
      available: true,
      note: "Signature"
    },

    // Non-Veg Rolls — Supreme
    {
      id: "nvr-chicken-egg-keema-roll",
      name: "Chicken Egg Keema Roll",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 229,
      mealPrice: 309,
      available: true,
      note: "Supreme"
    },
    {
      id: "nvr-mutton-egg-keema-roll",
      name: "Mutton Egg Keema Roll",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 229,
      mealPrice: 309,
      available: true,
      note: "Supreme"
    },

    // Non-Veg Rolls — Special
    {
      id: "nvr-non-veg-special-roll",
      name: "Non Veg Special Roll",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 249,
      mealPrice: 329,
      available: true,
      note: "Special"
    },

    // Non-Veg Rolls — 2 fillers in 1 roll
    {
      id: "nvr-bhuna-chicken-seekh",
      name: "Bhuna Chicken + Chicken Seekh Kabab",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 249,
      mealPrice: 329,
      available: true,
      note: "2 fillers in 1 roll"
    },
    {
      id: "nvr-butter-chicken-bhuna",
      name: "Butter Chicken + Bhuna Chicken",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 249,
      mealPrice: 329,
      available: true,
      note: "2 fillers in 1 roll"
    },
    {
      id: "nvr-mutton-seekh-chicken-seekh",
      name: "Mutton Seekh + Chicken Seekh Kabab",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 249,
      mealPrice: 329,
      available: true,
      note: "2 fillers in 1 roll"
    },
    {
      id: "nvr-bhuna-chicken-shami",
      name: "Bhuna Chicken + Chicken Shami",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 249,
      mealPrice: 329,
      available: true,
      note: "2 fillers in 1 roll"
    },
    {
      id: "nvr-butter-chicken-shami",
      name: "Butter Chicken + Chicken Shami",
      categoryId: "nonveg-rolls",
      veg: false,
      price: 249,
      mealPrice: 329,
      available: true,
      note: "2 fillers in 1 roll"
    },

    // Burgers
    {
      id: "bg-crispy-aloo-tikki",
      name: "Crispy Aloo Tikki",
      categoryId: "burgers",
      veg: true,
      price: 59,
      mealPrice: 139,
      available: true
    },
    {
      id: "bg-crispy-veggie",
      name: "Crispy Veggie",
      categoryId: "burgers",
      veg: true,
      price: 69,
      mealPrice: 149,
      available: true
    },
    {
      id: "bg-crispy-paneer",
      name: "Crispy Paneer",
      categoryId: "burgers",
      veg: true,
      price: 99,
      mealPrice: 179,
      available: true
    },
    {
      id: "bg-veg-double-decker",
      name: "Veg Double Decker",
      categoryId: "burgers",
      veg: true,
      price: 119,
      mealPrice: 199,
      available: true
    },
    {
      id: "bg-crispy-chicken",
      name: "Crispy Chicken",
      categoryId: "burgers",
      veg: false,
      price: 99,
      mealPrice: 179,
      available: true
    },
    {
      id: "bg-chicken-double-decker",
      name: "Chicken Double Decker",
      categoryId: "burgers",
      veg: false,
      price: 149,
      mealPrice: 229,
      available: true
    },

    // Sandwiches
    {
      id: "sw-corn-cheese",
      name: "Corn & Cheese Sandwich",
      categoryId: "sandwiches",
      veg: true,
      price: 149,
      mealPrice: 229,
      available: true
    },
    {
      id: "sw-paneer-tikka",
      name: "Paneer Tikka Sandwich",
      categoryId: "sandwiches",
      veg: true,
      price: 159,
      mealPrice: 239,
      available: true
    },
    {
      id: "sw-peri-peri-paneer-tikka",
      name: "Peri Peri Paneer Tikka",
      categoryId: "sandwiches",
      veg: true,
      price: 169,
      mealPrice: 249,
      available: true
    },
    {
      id: "sw-veg-club",
      name: "Veg Club Sandwich",
      categoryId: "sandwiches",
      veg: true,
      price: 179,
      mealPrice: 259,
      available: true
    },
    {
      id: "sw-egg-cheese",
      name: "Egg & Cheese Sandwich",
      categoryId: "sandwiches",
      veg: false,
      price: 129,
      mealPrice: 209,
      available: true
    },
    {
      id: "sw-chicken-tikka",
      name: "Chicken Tikka Sandwich",
      categoryId: "sandwiches",
      veg: false,
      price: 149,
      mealPrice: 229,
      available: true
    },
    {
      id: "sw-peri-peri-chicken",
      name: "Peri Peri Chicken Sandwich",
      categoryId: "sandwiches",
      veg: false,
      price: 169,
      mealPrice: 249,
      available: true
    },
    {
      id: "sw-chicken-club",
      name: "Chicken Club Sandwich",
      categoryId: "sandwiches",
      veg: false,
      price: 189,
      mealPrice: 269,
      available: true
    },

    // Fries
    {
      id: "fr-salted-fries",
      name: "Salted Fries",
      categoryId: "fries",
      veg: true,
      price: 109,
      available: true
    },
    {
      id: "fr-peri-peri-fries",
      name: "Peri Peri Fries",
      categoryId: "fries",
      veg: true,
      price: 119,
      available: true
    },
    {
      id: "fr-loaded-cheesy-fries",
      name: "Loaded Cheesy Fries",
      categoryId: "fries",
      veg: true,
      price: 139,
      available: true
    },

    // Add-ons
    {
      id: "addon-mayonnaise",
      name: "Mayonnaise",
      categoryId: "addons",
      veg: true,
      price: 25,
      available: true,
      note: "For Rolls, Burgers & Sandwiches"
    },
    {
      id: "addon-cheese",
      name: "Cheese",
      categoryId: "addons",
      veg: true,
      price: 35,
      available: true,
      note: "For Burgers & Sandwiches"
    },
    {
      id: "addon-extra-filling-veg",
      name: "Extra Filling (Veg)",
      categoryId: "addons",
      veg: true,
      price: 89,
      available: true,
      note: "For Veg Rolls"
    },
    {
      id: "addon-extra-filling-nonveg",
      name: "Extra Filling (Non-Veg)",
      categoryId: "addons",
      veg: false,
      price: 89,
      available: true,
      note: "For Non-Veg Rolls"
    },
    {
      id: "addon-egg",
      name: "Egg",
      categoryId: "addons",
      veg: false,
      price: 25,
      available: true,
      note: "For Non-Veg Rolls"
    }
  ]
};
