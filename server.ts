import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory/File database for Doha Cafe Orders
const ORDERS_FILE = path.join(process.cwd(), "orders.json");

interface OrderItem {
  cartId: string;
  item: {
    id: string;
    name: string;
    arabicName: string;
    price: number;
    category: string;
  };
  customizations: Record<string, string | string[]>;
  customNotes?: string;
  quantity: number;
  totalPrice: number;
}

interface Order {
  id: string;
  customerName: string;
  mobile: string;
  deliveryArea: string;
  orderMode: "Talabat" | "Pickup";
  cartItems: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  talabatCharge: number;
  total: number;
  status: string;
  notes?: string;
  createdAt: string;
  talabatDriver?: string;
  talabatTrackingStep: number;
}

// Load initial orders from file or memory
let orders: Order[] = [];
try {
  if (fs.existsSync(ORDERS_FILE)) {
    orders = JSON.parse(fs.readFileSync(ORDERS_FILE, "utf-8"));
  }
} catch (err) {
  console.error("Failed to load orders, starting with empty array", err);
}

// Save orders utility
function saveOrders() {
  try {
    fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
  } catch (err) {
    console.error("Failed to save orders helper", err);
  }
}

// Generate unique ID
function generateId() {
  return "AM-" + Math.floor(1000 + Math.random() * 9000);
}

// Qatar Talabat Drivers Pool for realistic tracking simulations
const DRIVERS = ["Captain Farhan", "Captain Ahmed", "Captain Bilal", "Captain Mohammed", "Captain Karim", "Captain Jassim"];

// --- API ROUTES ---

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Menu retrieve
app.get("/api/orders", (req, res) => {
  res.json(orders);
});

// Create Order in Doha
app.post("/api/orders", (req, res) => {
  const { customerName, mobile, deliveryArea, orderMode, cartItems, subtotal, deliveryFee, talabatCharge, total, notes } = req.body;

  if (!customerName || !mobile || !cartItems || cartItems.length === 0) {
    res.status(400).json({ error: "Missing customerName, mobile, or cart items" });
    return;
  }

  const newOrder: Order = {
    id: generateId(),
    customerName,
    mobile,
    deliveryArea: deliveryArea || "Msheireb",
    orderMode: orderMode || "Pickup",
    cartItems,
    subtotal,
    deliveryFee: orderMode === "Talabat" ? deliveryFee : 0,
    talabatCharge: orderMode === "Talabat" ? talabatCharge : 0,
    total: orderMode === "Talabat" ? total : subtotal,
    status: "Pending",
    notes: notes || "",
    createdAt: new Date().toISOString(),
    talabatDriver: orderMode === "Talabat" ? DRIVERS[Math.floor(Math.random() * DRIVERS.length)] : undefined,
    talabatTrackingStep: 0,
  };

  orders.unshift(newOrder); // Add to beginning
  saveOrders();

  // If order is Talabat, start the order lifecycle simulator!
  if (orderMode === "Talabat") {
    simulateTalabatLifecycle(newOrder.id);
  } else {
    simulatePickupLifecycle(newOrder.id);
  }

  res.status(201).json(newOrder);
});

// Update Order Status (for Owner dashboard)
app.patch("/api/orders/:id", (req, res) => {
  const { id } = req.params;
  const { status, talabatTrackingStep } = req.body;

  const orderIndex = orders.findIndex((o) => o.id === id);
  if (orderIndex === -1) {
    res.status(404).json({ error: "Order not found" });
    return;
  }

  if (status) {
    orders[orderIndex].status = status;
  }
  if (typeof talabatTrackingStep === "number") {
    orders[orderIndex].talabatTrackingStep = talabatTrackingStep;
  }

  saveOrders();
  res.json(orders[orderIndex]);
});

// Simulate the Talabat Qatar lifecycle in real-time
function simulateTalabatLifecycle(orderId: string) {
  let step = 0;
  const intervals = [12000, 20000, 25000, 30000]; // simulate minutes compressed into seconds for responsive prototyping

  function runNextStep() {
    const orderIndex = orders.findIndex((o) => o.id === orderId);
    if (orderIndex === -1 || orders[orderIndex].status === "Cancelled") return;

    step++;
    orders[orderIndex].talabatTrackingStep = step;

    if (step === 1) {
      orders[orderIndex].status = "Preparing";
    } else if (step === 2) {
      orders[orderIndex].status = "Preparing"; // driver at cafe picking up
    } else if (step === 3) {
      orders[orderIndex].status = "Dispatched"; // driver on the way
    } else if (step === 4) {
      orders[orderIndex].status = "Delivered"; // driver delivers it
    }

    saveOrders();

    if (step < 4) {
      setTimeout(runNextStep, intervals[step]);
    }
  }

  // First step: Cafe accepts order after 6 seconds
  setTimeout(runNextStep, 6000);
}

// Simulate standard Dine-in / self-pickup lifecycle
function simulatePickupLifecycle(orderId: string) {
  // Cafe accepts & starts cooking after 7 seconds, then sets ready in 25 seconds
  setTimeout(() => {
    const orderIndex = orders.findIndex((o) => o.id === orderId);
    if (orderIndex !== -1 && orders[orderIndex].status === "Pending") {
      orders[orderIndex].status = "Preparing";
      saveOrders();
    }
  }, 7000);

  setTimeout(() => {
    const orderIndex = orders.findIndex((o) => o.id === orderId);
    if (orderIndex !== -1 && orders[orderIndex].status === "Preparing") {
      orders[orderIndex].status = "Dispatched"; // used here as 'Ready for Pickup'
      saveOrders();
    }
  }, 32000);
}

// AI Barista Recommendation Route using Gemini 3.5 Flash
app.post("/api/barista/recommend", async (req, res) => {
  const { message, history } = req.body;

  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === "MY_GEMINI_API_KEY" || process.env.GEMINI_API_KEY.includes("YOUR")) {
    console.warn("GEMINI_API_KEY is not set or placeholder. Falling back to local rule-based response.");
    res.json({
      text: "Marhaba! 👋 Welcome to Al Maha Coffee Lab in Msheireb! Since the AI Barista Engine is initializing, let me warmly suggest our house favorite: **Karak Cardamom Royale** with traditional Qatari Khalas dates, or our rich **Saffron Latte Supreme** with steamed oat milk. Both pair beautifully with our famous **Pistachio Kunafa Croissant**! Bal'afiah (with wellness)!",
    });
    return;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    // Provide full menu context to Gemini so recommendations are real
    const prompt = `You are "Al Maha Cafe Barista", a sweet, highly skilled corporate barista at "Al Maha Coffee Lab", situated in the stunning chic district of Msheireb Downtown, Doha, Qatar.
Your character is warm, hospitable, and proudly representative of Qatari specialty food craftsmanship.
You love using Qatari dialect expressions like "Marhaba" (Welcome), "Ya Hala", "Bal'afiah" (Bon appétit / with health), and "Faddal".

Below is our current actual premium menu:
1. Saffron Latte Supreme (28 QAR): Double shot espresso with saffron threads, steamed milk, gold leaf. Pairings: Saffron tres leches.
2. Doha Rose Cold Brew (32 QAR): 24-hour slow drip coffee infused with Damask rosewater, served over ice. Pairings: Pistachio Kunafa Croissant.
3. Pistachio Velvet Frappé (30 QAR): Double espresso blender with home-ground Iranian pistachios and premium vanilla gelato.
4. Karak Cardamom Royale (18 QAR): Slow-simmered premium black tea with cardamoms, evaporated milk, and saffron touch. Very traditional!
5. Authentic Qatari Dallah Pot (45 QAR): Arabica beans with cardamom/saffron, served in a traditional pot with premium Khalas dates.
6. Flat White Msheireb (22 QAR): Ristretto of Ethiopian Gesha beans with silky microfoam.
7. V60 Hand Pour Filter (26 QAR): Pour-over (Ethiopia Sidama, Colombia Pink Bourbon, Yemen Harazi +8 QAR).
8. Saffron Tres Leches Cake (36 QAR): Sponge cake soaked in saffron triple-milk, topped with rose petals.
9. Pistachio Kunafa Croissant (26 QAR): Croissant filled with crispy kunafa pastry and pistachio cream.
10. Warm Date Cardamom Pudding (34 QAR): Date pudding topped with caramel butterscotch and vanilla cream.
11. Grilled Halloumi & Mint Honey Toast (38 QAR): Sourdough topped with Cyprus halloumi, pomegranate, mint, and local honey.
12. Al Maha Spiced Shakshuka (42 QAR): Bell pepper & tomato slow stew, poached eggs, and goat cheese with bread.

Your goal: Recommend exactly 1 or 2 real items from this menu matching the user's taste preference, mood, search, or time of day.
Do NOT invent fake menu items. Support up to 3 options of customizations (like almond/oat milk, extra cardamom, less sweetness).
Keep the tone exceptionally hospitable, clean, short (max 4-5 sentences), and beautifully styled in Markdown. If the user writes in Arabic, reply in Arabic (or bilingual).

Customer asks: "${message}"`;

    const chatHistory = history ? history.map((h: any) => ({
      role: h.role,
      parts: [{ text: h.text }]
    })) : [];

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: [
        ...chatHistory,
        { text: prompt }
      ],
      config: {
        temperature: 0.7,
      },
    });

    res.json({ text: response.text });
  } catch (error) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: "Failed to connect to AI Barista", details: error instanceof Error ? error.message : String(error) });
  }
});

// --- VITE AND WEB SERVER INTEGRATION ---

const isProd = process.env.NODE_ENV === "production";

async function startServer() {
  if (!isProd) {
    // Merge Vite Dev middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Mounted Vite development middleware");
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static bundle from 'dist/'");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Al Maha Coffee Lab server is active on http://0.0.0.0:${PORT} [ENV: ${process.env.NODE_ENV || "development"}]`);
  });
}

startServer();
