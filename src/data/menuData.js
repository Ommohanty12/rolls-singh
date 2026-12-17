/**
 * Rolls Singh — Shop Configuration & Full Categorized Menu Data
 * Transcribed directly from the shop's Veg Rolls, Non-Veg Rolls, and Burger & Sandwiches menus.
 * All prices are in INR (₹). Taxes extra.
 */

export const SHOP_CONFIG = {
  name: "Rolls Singh",
  tagline: "Food that makes you happy.",
  hours: "Open till 4 AM",
  closesText: "Closes 4 AM",
  address:
    "Gurdwara Colony, Outer Circle Road, South Park, Bistupur, Jamshedpur, Jharkhand 831001",
  phoneDisplay: "092883 59253",
  // Single variable for phone & WhatsApp number (country code + 10 digits, no '+')
  whatsappNumber: "919288359253",
  zomatoUrl: "https://www.zomato.com/jamshedpur/rolls-singh-1-bistupur",
  swiggyUrl:
    "https://www.swiggy.com/city/jamshedpur/rolls-singh-bistupur-rest1331638",
  mapsDirectionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=Rolls+Singh,+Gurdwara+Colony,+Outer+Circle+Road,+South+Park,+Bistupur,+Jamshedpur,+Jharkhand+831001",
  mapsEmbedUrl:
    "https://maps.google.com/maps?q=Rolls%20Singh%2C%20Gurdwara%20Colony%2C%20Outer%20Circle%20Road%2C%20South%20Park%2C%20Bistupur%2C%20Jamshedpur%2C%20Jharkhand%20831001&t=&z=16&ie=UTF8&iwloc=&output=embed"
};

export const SERVING_CATEGORIES = [
  {
    id: "rolls",
    name: "Rolls",
    note: "Veg & Non-Veg · Single & Meal",
    menuTab: "rolls",
    image: "images/hero-rolls.jpg",
    placeholderLabel: "Add photo: images/hero-rolls.jpg"
  },
  {
    id: "burgers",
    name: "Burgers",
    note: "Veg & Chicken · Single & Meal",
    menuTab: "burgers",
    image: "images/cat-burgers.jpg",
    placeholderLabel: "Add photo: images/cat-burgers.jpg"
  },
  {
    id: "sandwiches",
    name: "Sandwiches",
    note: "Grilled · Single & Meal",
    menuTab: "sandwiches",
    image: "images/cat-sandwiches.jpg",
    placeholderLabel: "Add photo: images/cat-sandwiches.jpg"
  },
  {
    id: "fries",
    name: "Fries",
    note: "Salted, Peri Peri & Cheesy",
    menuTab: "fries",
    image: "images/cat-fries.jpg",
    placeholderLabel: "Add photo: images/cat-fries.jpg"
  },
  {
    id: "momos",
    name: "Momos",
    note: "Ask at the counter",
    menuTab: null,
    image: "images/cat-momos.jpg",
    placeholderLabel: "Add photo: images/cat-momos.jpg"
  },
  {
    id: "chinese",
    name: "Chinese",
    note: "Ask at the counter",
    menuTab: null,
    image: "images/cat-chinese.jpg",
    placeholderLabel: "Add photo: images/cat-chinese.jpg"
  }
];

export const MENU_TABS = [
  { id: "rolls", label: "Rolls" },
  { id: "burgers", label: "Burgers" },
  { id: "sandwiches", label: "Sandwiches" },
  { id: "fries", label: "Fries" }
];

export const ROLLS_MENU = {
  veg: {
    label: "Veg",
    mealComboNote: "Meal = 1 Veg Roll + Fries + Cold Drink (250ml)",
    groups: [
      {
        tier: "Classic",
        singlePrice: 89,
        mealPrice: 169,
        items: ["Potato Roll"]
      },
      {
        tier: "Favourites",
        singlePrice: 169,
        mealPrice: 249,
        items: [
          "Veg Manchurian Roll",
          "Sweet Corn Roll",
          "Veg Kabab Tikki Roll",
          "Hara Bhara Kabab Roll",
          "Paneer Roll"
        ]
      },
      {
        tier: "Signature",
        singlePrice: 179,
        mealPrice: 259,
        items: [
          "Chilli Paneer Roll",
          "Soya Chaap Roll",
          "Paneer Bhurji Roll",
          "Malai Chaap Roll"
        ]
      },
      {
        tier: "Supreme",
        singlePrice: 189,
        mealPrice: 269,
        items: [
          "Veg Seekh Kabab Roll",
          "Soya Shami Kabab Roll",
          "Mushroom Roll"
        ]
      },
      {
        tier: "Special Veg Roll",
        singlePrice: 249,
        mealPrice: 329,
        items: ["Special Veg Roll"]
      },
      {
        tier: "2 Fillers in 1 Roll",
        singlePrice: 239,
        mealPrice: 319,
        items: [
          "Paneer + Potato",
          "Kabab Tikki + Paneer",
          "Mushroom + Hara Bhara Kabab",
          "Veg Seekh + Paneer Bhurji"
        ]
      }
    ],
    addons: [
      { id: "veg-roll-addon-mayo", name: "Mayonnaise", price: 25, diet: "veg" },
      {
        id: "veg-roll-addon-extra-filling",
        name: "Extra Filling",
        price: 89,
        diet: "veg"
      }
    ]
  },
  nonveg: {
    label: "Non-veg",
    mealComboNote: "Meal = 1 Non Veg Roll + Fries + Cold Drink",
    groups: [
      {
        tier: "Classic",
        singlePrice: 89,
        mealPrice: 169,
        items: ["Double Egg Roll"]
      },
      {
        tier: "Favourites",
        singlePrice: 179,
        mealPrice: 259,
        items: [
          "Chicken Manchurian Roll",
          "Chicken Roll",
          "Bhuna Chicken Roll",
          "Malai Chicken Roll",
          "Chicken Kabab Tikki Roll",
          "Chicken Seekh Kabab Roll"
        ]
      },
      {
        tier: "Signature",
        singlePrice: 189,
        mealPrice: 269,
        items: [
          "Chilli Chicken Roll",
          "Butter Chicken Roll",
          "Hot Shot Chicken Roll",
          "Chicken Shami Kabab Roll",
          "Mutton Seekh Kabab Roll"
        ]
      },
      {
        tier: "Supreme",
        singlePrice: 229,
        mealPrice: 309,
        items: ["Chicken Egg Keema Roll", "Mutton Egg Keema Roll"]
      },
      {
        tier: "Non Veg Special Roll",
        singlePrice: 249,
        mealPrice: 329,
        items: ["Non Veg Special Roll"]
      },
      {
        tier: "2 Fillers in 1 Roll",
        singlePrice: 249,
        mealPrice: 329,
        items: [
          "Bhuna Chicken + Chicken Seekh Kabab",
          "Butter Chicken + Bhuna Chicken",
          "Mutton Seekh + Chicken Seekh Kabab",
          "Bhuna Chicken + Chicken Shami",
          "Butter Chicken + Chicken Shami"
        ]
      }
    ],
    addons: [
      {
        id: "nonveg-roll-addon-mayo",
        name: "Mayonnaise",
        price: 25,
        diet: "nonveg"
      },
      {
        id: "nonveg-roll-addon-extra-filling",
        name: "Extra Filling",
        price: 89,
        diet: "nonveg"
      },
      { id: "nonveg-roll-addon-egg", name: "Egg", price: 25, diet: "nonveg" }
    ]
  }
};

export const BURGERS_MENU = {
  mealComboNote: "Meal = Burger + Fries + Cold Drink",
  items: [
    { name: "Crispy Aloo Tikki", diet: "veg", singlePrice: 59, mealPrice: 139 },
    { name: "Crispy Veggie", diet: "veg", singlePrice: 69, mealPrice: 149 },
    { name: "Crispy Paneer", diet: "veg", singlePrice: 99, mealPrice: 179 },
    { name: "Veg Double Decker", diet: "veg", singlePrice: 119, mealPrice: 199 },
    { name: "Crispy Chicken", diet: "nonveg", singlePrice: 99, mealPrice: 179 },
    {
      name: "Chicken Double Decker",
      diet: "nonveg",
      singlePrice: 149,
      mealPrice: 229
    }
  ],
  addons: [
    { id: "bs-addon-mayo", name: "Mayonnaise", price: 25, diet: "veg" },
    { id: "bs-addon-cheese", name: "Cheese", price: 35, diet: "veg" }
  ]
};

export const SANDWICHES_MENU = {
  mealComboNote: "Meal = Sandwich + Fries + Cold Drink",
  items: [
    {
      name: "Corn & Cheese Sandwich",
      diet: "veg",
      singlePrice: 149,
      mealPrice: 229
    },
    {
      name: "Paneer Tikka Sandwich",
      diet: "veg",
      singlePrice: 159,
      mealPrice: 239
    },
    {
      name: "Peri Peri Paneer Tikka",
      diet: "veg",
      singlePrice: 169,
      mealPrice: 249
    },
    {
      name: "Veg Club Sandwich",
      diet: "veg",
      singlePrice: 179,
      mealPrice: 259
    },
    {
      name: "Egg & Cheese Sandwich",
      diet: "nonveg",
      singlePrice: 129,
      mealPrice: 209
    },
    {
      name: "Chicken Tikka Sandwich",
      diet: "nonveg",
      singlePrice: 149,
      mealPrice: 229
    },
    {
      name: "Peri Peri Chicken Sandwich",
      diet: "nonveg",
      singlePrice: 169,
      mealPrice: 249
    },
    {
      name: "Chicken Club Sandwich",
      diet: "nonveg",
      singlePrice: 189,
      mealPrice: 269
    }
  ],
  addons: [
    { id: "bs-addon-mayo", name: "Mayonnaise", price: 25, diet: "veg" },
    { id: "bs-addon-cheese", name: "Cheese", price: 35, diet: "veg" }
  ]
};

export const FRIES_MENU = {
  items: [
    { name: "Salted Fries", diet: "veg", singlePrice: 109 },
    { name: "Peri Peri Fries", diet: "veg", singlePrice: 119 },
    { name: "Loaded Cheesy Fries", diet: "veg", singlePrice: 139 }
  ]
};
