import { MenuItem } from "./types";

export const MENU_ITEMS: MenuItem[] = [
  // Signatures
  {
    id: "s1",
    name: "Saffron Latte Supreme",
    arabicName: "لاتيه الزعفران الفاخر",
    description: "Our signature double shot espresso infused with pure Qatari saffron threads, velvety steamed milk, and a touch of gold leaf.",
    price: 28,
    category: "signatures",
    image: "https://images.unsplash.com/photo-1570968915860-54d5c301fc9f?q=80&w=600&auto=format&fit=crop",
    isPopular: true,
    customizationOptions: [
      {
        id: "milk",
        name: "Milk Type",
        choices: ["Full Cream", "Low Fat", "Oat Milk (+3 QAR)", "Almond Milk (+3 QAR)"],
        priceAdjustments: { "Oat Milk (+3 QAR)": 3, "Almond Milk (+3 QAR)": 3 }
      },
      {
        id: "sweetness",
        name: "Sweetness",
        choices: ["Regular Sweet", "Less Sweet", "No Sugar"]
      }
    ]
  },
  {
    id: "s2",
    name: "Doha Rose Cold Brew",
    arabicName: "كولد برو الورد الدوحة",
    description: "24-hour slow-dripped single origin coffee steeped with organic organic damask rosewater, served over crystal clear ice spheres.",
    price: 32,
    category: "signatures",
    image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?q=80&w=600&auto=format&fit=crop",
    isPopular: true,
    customizationOptions: [
      {
        id: "sweetness",
        name: "Sweetness",
        choices: ["Slightly Sweet", "No Sugar"]
      }
    ]
  },
  {
    id: "s3",
    name: "Pistachio Velvet Frappé",
    arabicName: "فرابيه الفستق المخملي",
    description: "Blended double espresso, home-ground authentic organic Iranian pistachios, premium vanilla pod gelato, and organic dairy crumbles.",
    price: 30,
    category: "signatures",
    image: "https://images.unsplash.com/photo-1572490122747-3968b75cc699?q=80&w=600&auto=format&fit=crop",
    customizationOptions: [
      {
        id: "milk",
        name: "Milk Type",
        choices: ["Full Cream", "Oat Milk (+3 QAR)"],
        priceAdjustments: { "Oat Milk (+3 QAR)": 3 }
      }
    ]
  },

  // Heritage Brews
  {
    id: "h1",
    name: "Karak Cardamom Royale",
    arabicName: "كرك الهيل الملكي",
    description: "A rich, slow-simmered blend of premium black tea, evaporated milk, freshly crushed organic cardamom pods, and a secret touch of saffron.",
    price: 18,
    category: "heritage",
    image: "https://images.unsplash.com/photo-1576092768241-dec231879fc3?q=80&w=600&auto=format&fit=crop",
    isPopular: true,
    customizationOptions: [
      {
        id: "sweetness",
        name: "Sweetness",
        choices: ["Traditional Sweet", "Less Sweet", "No Sugar Added"]
      }
    ]
  },
  {
    id: "h2",
    name: "Authentic Qatari Dallah Pot",
    arabicName: "دلة القهوة القطرية الأصلية",
    description: "Lightly roasted Arabica beans brewed with green cardamom and saffron. Served in a traditional thermostatic Dallah pot, accompanied by premium Qatari Khalas dates.",
    price: 45,
    category: "heritage",
    image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?q=80&w=600&auto=format&fit=crop",
    customizationOptions: [
      {
        id: "additions",
        name: "Accompaniment Extras",
        choices: ["Standard Platter (Dates)", "With Tahini Dip (+5 QAR)", "With Sesame & Nuts (+8 QAR)"],
        priceAdjustments: { "With Tahini Dip (+5 QAR)": 5, "With Sesame & Nuts (+8 QAR)": 8 }
      }
    ]
  },

  // Specialty Coffee
  {
    id: "sp1",
    name: "Flat White Msheireb",
    arabicName: "فلات وايت مشيرب",
    description: "Perfectly balanced double ristretto of our seasonal Ethiopian Gesha beans, combined with silk-textured Microfoam.",
    price: 22,
    category: "specialty",
    image: "https://images.unsplash.com/photo-1577968897966-3d4325b36b61?q=80&w=600&auto=format&fit=crop",
    customizationOptions: [
      {
        id: "milk",
        name: "Milk Type",
        choices: ["Full Cream", "Low Fat", "Oat Milk (+3 QAR)", "Almond Milk (+3 QAR)"],
        priceAdjustments: { "Oat Milk (+3 QAR)": 3, "Almond Milk (+3 QAR)": 3 }
      }
    ]
  },
  {
    id: "sp2",
    name: "V60 Hand Pour Filter",
    arabicName: "قهوة مقطرة V60",
    description: "Single-origin filter coffee carefully hand-poured to highlight complex fruity and floral tasting notes. Rotated weekly.",
    price: 26,
    category: "specialty",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?q=80&w=600&auto=format&fit=crop",
    customizationOptions: [
      {
        id: "beans",
        name: "Origin Selection",
        choices: ["Ethiopia - Sidama (Berry, Jasmine)", "Colombia - Pink Bourbon (Caramel, Citrus)", "Yemen - Harazi Ancestral (+8 QAR)"],
        priceAdjustments: { "Yemen - Harazi Ancestral (+8 QAR)": 8 }
      },
      {
        id: "temp",
        name: "Serving Temp",
        choices: ["Hot Brew", "Over Ice"]
      }
    ]
  },
  {
    id: "sp3",
    name: "Cortado",
    arabicName: "كورتادو",
    description: "Equal parts double shot espresso and warm, textured milk, creating a robust yet satisfyingly smooth experience.",
    price: 20,
    category: "specialty",
    image: "https://images.unsplash.com/photo-1510591509388-75197d26b01b?q=80&w=600&auto=format&fit=crop",
    customizationOptions: [
      {
        id: "milk",
        name: "Milk Type",
        choices: ["Full Cream", "Oat Milk (+2 QAR)", "Almond Milk (+2 QAR)"],
        priceAdjustments: { "Oat Milk (+2 QAR)": 2, "Almond Milk (+2 QAR)": 2 }
      }
    ]
  },

  // Pastries & Desserts
  {
    id: "p1",
    name: "Saffron Tres Leches Cake",
    arabicName: "كيكة الحليب بالزعفران",
    description: "A heavenly Qatari social favorite: sponge cake soaked in saffron-infused triple milk blend, topped with fresh whipped cream and dried rose petals.",
    price: 36,
    category: "pastries",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=600&auto=format&fit=crop",
    isPopular: true,
    customizationOptions: []
  },
  {
    id: "p2",
    name: "Pistachio Kunafa Croissant",
    arabicName: "كرواسون كنافة بالفستق",
    description: "Double baked French butter croissant filled with local crispy kunafa pastry, organic pistachio paste, and sweet orange blossom syrup drizzle.",
    price: 26,
    category: "pastries",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?q=80&w=600&auto=format&fit=crop",
    isPopular: true,
    customizationOptions: []
  },
  {
    id: "p3",
    name: "Warm Date Cardamom Pudding",
    arabicName: "بودينغ التمر الدافئ بالهيل",
    description: "Traditional local Khalas date pudding baked with cardamom, served warm with homemade butterscotch caramel sauce and vanilla bean ice cream.",
    price: 34,
    category: "pastries",
    image: "https://images.unsplash.com/photo-1508737027454-e6454ef45afd?q=80&w=600&auto=format&fit=crop",
    customizationOptions: [
      {
        id: "icecream",
        name: "Extra Topping",
        choices: ["Standard (Vanilla Ice Cream)", "Double Ice Cream Scoop (+5 QAR)"],
        priceAdjustments: { "Double Ice Cream Scoop (+5 QAR)": 5 }
      }
    ]
  },

  // Tapas & All Day Bowls
  {
    id: "t1",
    name: "Grilled Halloumi & Mint Honey Toast",
    arabicName: "توست الحلوم المشوي وعسل النعناع",
    description: "Thick slice of rustic sourdough topped with grilled Cyprus halloumi, fresh pomegranate pearls, mint leaf pesto, and Qatar wildflower organic honey.",
    price: 38,
    category: "tapas",
    image: "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?q=80&w=600&auto=format&fit=crop",
    isPopular: true,
    customizationOptions: [
      {
        id: "extra",
        name: "Add On",
        choices: ["Standard", "Add Poached Egg (+5 QAR)", "Add Sliced Fresh Avocado (+8 QAR)"],
        priceAdjustments: { "Add Poached Egg (+5 QAR)": 5, "Add Sliced Fresh Avocado (+8 QAR)": 8 }
      }
    ]
  },
  {
    id: "t2",
    name: "Al Maha Spiced Shakshuka",
    arabicName: "شكشوكة المها المتبلة",
    description: "Slow-roasted sweet bell peppers, organic tomatoes, fresh coriander, cumin seeds, topped with three organic poached eggs and organic goat cheese crumbles. Served with fresh flatbread.",
    price: 42,
    category: "tapas",
    image: "https://images.unsplash.com/photo-1590412200988-a436bb7050a4?q=80&w=600&auto=format&fit=crop",
    customizationOptions: []
  }
];

export const QATAR_DELIVERY_AREAS = [
  "Msheireb Downtown",
  "West Bay & Diplomatic Area",
  "The Pearl-Qatar (Porto Arabia, Medina Centrale)",
  "Lusail City (Marina, Fox Hills)",
  "Al Sadd",
  "Al Waab & Aspire Zone",
  "Souq Waqif & Old Al Ghanim",
  "Abu Hamour",
  "Duhail & Landmark Area",
  "Madinat Khalifa"
];

export const TALABAT_CHARGES = {
  DELIVERY_FEE: 10, // standard Talabat delivery fee in Doha
  SERVICE_CHARGE: 2 // standard platform service fee
};
