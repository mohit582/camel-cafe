import React, { useState, useEffect } from "react";
import MenuSelector from "./components/MenuSelector";
import ItemCustomizer from "./components/ItemCustomizer";
import ShoppingCart from "./components/ShoppingCart";
import CheckoutModal from "./components/CheckoutModal";
import OrderTracker from "./components/OrderTracker";
import AdminPanel from "./components/AdminPanel";
import AIBarista from "./components/AIBarista";
import { MenuItem, CartItem, Order } from "./types";
import { MENU_ITEMS } from "./data";
import { ShoppingBag, LayoutDashboard, Coffee, AlertCircle, Sparkles, Bell, ArrowRight, CornerDownRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [activeView, setActiveView] = useState<"customer_menu" | "admin_dashboard" | "customer_tracker">("customer_menu");
  const [selectedItemToCustomize, setSelectedItemToCustomize] = useState<MenuItem | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isAIBaristaOpen, setIsAIBaristaOpen] = useState(false);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);
  const [topNotification, setTopNotification] = useState<string | null>(null);

  // Cart total computation
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  // Load cart from localStorage on mount (optional client-preference persistence)
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("al-maha-cart");
      if (savedCart) {
        setCartItems(JSON.parse(savedCart));
      }
    } catch (e) {
      console.error("Cart hydration error:", e);
    }
  }, []);

  // Save cart to localStorage on update
  const saveCart = (items: CartItem[]) => {
    setCartItems(items);
    try {
      localStorage.setItem("al-maha-cart", JSON.stringify(items));
    } catch (e) {
      console.error("Cart save error:", e);
    }
  };

  // Add Item
  const handleAddToCart = (newCartItem: CartItem) => {
    const existingIndex = cartItems.findIndex((ci) => ci.cartId === newCartItem.cartId);
    let updatedCart = [...cartItems];
    
    if (existingIndex !== -1) {
      updatedCart[existingIndex].quantity += newCartItem.quantity;
      updatedCart[existingIndex].totalPrice += newCartItem.totalPrice;
    } else {
      updatedCart.push(newCartItem);
    }

    saveCart(updatedCart);
    showToastNotification(`Added ${newCartItem.quantity}x ${newCartItem.item.name} to basket!`);
  };

  // Remove Item
  const handleRemoveFromCart = (cartId: string) => {
    const updated = cartItems.filter((ci) => ci.cartId !== cartId);
    saveCart(updated);
  };

  // Update Quantity inside Cart drawer
  const handleUpdateQuantity = (cartId: string, delta: number) => {
    const updated = cartItems
      .map((ci) => {
        if (ci.cartId === cartId) {
          const newQty = ci.quantity + delta;
          if (newQty <= 0) return null;
          const originalUnitAmt = ci.totalPrice / ci.quantity;
          return {
            ...ci,
            quantity: newQty,
            totalPrice: originalUnitAmt * newQty,
          };
        }
        return ci;
      })
      .filter((ci): ci is CartItem => ci !== null);

    saveCart(updated);
  };

  // Post Checkout creation transition
  const handleOrderCreatedSubmit = (brandNewOrder: Order) => {
    setActiveOrder(brandNewOrder);
    setIsCheckoutOpen(false);
    saveCart([]); // clear cart
    setActiveView("customer_tracker");
    showToastNotification("Aromatic delivery order successfully routed to Talabat!");
  };

  // AI assistant deep selection pairing matching helper
  const handleSelectItemByName = (name: string) => {
    const found = MENU_ITEMS.find((m) => m.name.toLowerCase().includes(name.toLowerCase()));
    if (found) {
      setSelectedItemToCustomize(found);
    } else {
      showToastNotification("Item selection initialized is preparing at the counter!");
    }
  };

  // Real-time toast notifications helper
  const showToastNotification = (msg: string) => {
    setTopNotification(msg);
    setTimeout(() => {
      setTopNotification((current) => (current === msg ? null : current));
    }, 4500);
  };

  return (
    <div className="min-h-screen bg-brand-bg text-brand-text selection:bg-brand-primary/20 selection:text-brand-primary">
      
      {/* Toast Notification HUD */}
      <AnimatePresence>
        {topNotification && (
          <motion.div
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 12 }}
            exit={{ opacity: 0, y: -40 }}
            id="global-hud-toast"
            className="fixed top-0 inset-x-0 z-50 max-w-sm mx-auto p-4 bg-brand-primary border border-brand-border text-white text-xs font-semibold rounded-2xl flex items-center gap-3 shadow-xl"
          >
            <div className="p-1.5 bg-brand-cream/20 border border-[#E5E1DA]/20 text-white rounded-lg shrink-0">
              <Bell size={14} className="animate-bounce" />
            </div>
            <span className="flex-1 leading-snug">{topNotification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Navigation Header */}
      <header className="bg-white/95 backdrop-blur-md sticky top-0 z-30 border-b border-brand-border/60 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          
          {/* Logo & dialect tagline */}
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveView("customer_menu")}>
            <div className="w-10 h-10 bg-brand-primary rounded-xl flex items-center justify-center text-white shrink-0 shadow-sm">
              <span className="font-extrabold text-lg text-[#FDFCFB] font-sans">ام</span>
            </div>
            <div>
              <span className="text-sm font-semibold text-brand-text tracking-tight block font-sans leading-none">
                Al Maha Coffee
              </span>
              <span className="text-[10px] text-brand-muted font-medium block leading-none mt-1">
                مختبر المها المتميز • Doha
              </span>
            </div>
          </div>

          {/* Quick status pill & layout switches */}
          <div className="flex items-center gap-3">
            
            {/* Store Status Flag */}
            <div className="hidden sm:flex items-center gap-1.5 bg-brand-cream border border-brand-border rounded-full px-3 py-1 select-none text-[10px] font-medium text-brand-charcoal">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
              <span>Talabat Qatar Delivery: Active</span>
            </div>

            {/* Admin Command switch or back */}
            {activeView === "admin_dashboard" ? (
              <button
                onClick={() => setActiveView("customer_menu")}
                id="header-nav-menu-btn"
                className="text-xs font-semibold text-brand-charcoal hover:text-brand-text border border-brand-border hover:bg-brand-cream px-3.5 py-1.5 rounded-xl transition cursor-pointer flex items-center gap-1"
              >
                <Coffee size={14} /> Close Admin View
              </button>
            ) : (
              <button
                onClick={() => setActiveView("admin_dashboard")}
                id="header-nav-admin-btn"
                className="text-xs font-semibold text-brand-muted hover:text-brand-text p-2 border border-transparent hover:border-brand-border rounded-xl transition cursor-pointer flex items-center gap-1"
                title="Barista Owner Command Center"
              >
                <LayoutDashboard size={15} /> 
                <span className="hidden sm:inline">Owner Console</span>
              </button>
            )}

            {/* Shopping cart floating action */}
            {activeView !== "admin_dashboard" && (
              <button
                onClick={() => setIsCartOpen(true)}
                id="header-nav-basket-btn"
                className="relative bg-brand-primary hover:bg-[#634129] text-white rounded-xl py-2 px-3 flex items-center gap-1.5 transition text-xs font-semibold cursor-pointer shadow-sm"
              >
                <ShoppingBag size={14} />
                <span className="hidden xs:inline">Basket</span>
                <span className="bg-white/15 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-lg leading-none shrink-0 border border-white/5 select-none font-mono">
                  {cartCount}
                </span>
              </button>
            )}

          </div>

        </div>
      </header>

      {/* Main Container Stage */}
      <main className="max-w-6xl mx-auto px-4 md:px-6 py-8">
        
        <AnimatePresence mode="wait">
          
          {/* Customer Menu Browsing view */}
          {activeView === "customer_menu" && (
            <motion.div
              key="menu"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <MenuSelector
                onSelectItem={(item) => setSelectedItemToCustomize(item)}
                cartCount={cartCount}
                onOpenCart={() => setIsCartOpen(true)}
                onOpenAIBarista={() => setIsAIBaristaOpen(true)}
              />

              {/* In-App navigation back to active tracking if exists */}
              {activeOrder && (
                <div className="bg-stone-900 text-stone-100 rounded-2xl p-4.5 border border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
                  <div className="flex items-center gap-2 text-xs">
                    <Sparkles className="text-amber-400 shrink-0" size={15} />
                    <span>You have an active Doha order running standard simulator! Tracking #{activeOrder.id} ({activeOrder.status})</span>
                  </div>
                  <button
                    onClick={() => setActiveView("customer_tracker")}
                    id="resume-tracking-bottom-btn"
                    className="bg-white hover:bg-amber-50 text-stone-950 text-[11px] font-bold px-3 py-1.5 rounded-lg transition shrink-0 inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>Resume Tracking</span>
                    <ArrowRight size={12} />
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {/* Customer Live Tracking view */}
          {activeView === "customer_tracker" && activeOrder && (
            <motion.div
              key="tracker"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
            >
              <OrderTracker
                order={activeOrder}
                onClose={() => setActiveView("customer_menu")}
              />
            </motion.div>
          )}

          {/* Admin Owner Dashboard view */}
          {activeView === "admin_dashboard" && (
            <motion.div
              key="admin"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <AdminPanel onBackToMenu={() => setActiveView("customer_menu")} />
            </motion.div>
          )}

        </AnimatePresence>

      </main>

      {/* Global Interactive Drawer Overlay Systems */}

      {/* Item Customizer Overlay Modal */}
      <AnimatePresence>
        {selectedItemToCustomize && (
          <ItemCustomizer
            item={selectedItemToCustomize}
            onClose={() => setSelectedItemToCustomize(null)}
            onAddToCart={handleAddToCart}
          />
        )}
      </AnimatePresence>

      {/* Shopping Cart Drawer Overlay */}
      <AnimatePresence>
        {isCartOpen && (
          <ShoppingCart
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cartItems={cartItems}
            onRemoveItem={handleRemoveFromCart}
            onUpdateQuantity={handleUpdateQuantity}
            onProceedToCheckout={() => {
              setIsCartOpen(false);
              setIsCheckoutOpen(true);
            }}
          />
        )}
      </AnimatePresence>

      {/* Checkout details Modal Overlay */}
      <AnimatePresence>
        {isCheckoutOpen && (
          <CheckoutModal
            cartItems={cartItems}
            onClose={() => setIsCheckoutOpen(false)}
            onOrderCreated={handleOrderCreatedSubmit}
          />
        )}
      </AnimatePresence>

      {/* AI Barista Recommender Chat Overlay */}
      <AnimatePresence>
        {isAIBaristaOpen && (
          <AIBarista
            onClose={() => setIsAIBaristaOpen(false)}
            onSelectItemByName={handleSelectItemByName}
          />
        )}
      </AnimatePresence>

      {/* Bottom Legal Credit bar */}
      <footer className="bg-white border-t border-brand-border text-brand-muted py-10 mt-16 text-center text-xs space-y-2 select-none font-sans">
        <p className="font-semibold text-brand-charcoal">© 2026 Al Maha Coffee Lab. Msheireb Doha, Qatar.</p>
        <p className="max-w-md mx-auto text-[10px] leading-relaxed text-brand-muted/90">
          This client orders companion interface leverages realistic local transport schemas and connects directly to Doha Talabat partner dispatcher queues.
        </p>
      </footer>

    </div>
  );
}
