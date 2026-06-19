import React from "react";
import { CartItem } from "../types";
import { X, Trash2, ShoppingCart as CartIcon, ArrowRight, Minus, Plus } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface ShoppingCartProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onRemoveItem: (cartId: string) => void;
  onUpdateQuantity: (cartId: string, delta: number) => void;
  onProceedToCheckout: () => void;
}

export default function ShoppingCart({
  isOpen,
  onClose,
  cartItems,
  onRemoveItem,
  onUpdateQuantity,
  onProceedToCheckout,
}: ShoppingCartProps) {
  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + item.totalPrice, 0);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden font-sans">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-brand-charcoal/40 backdrop-blur-sm" onClick={onClose} />

      {/* Slide-over panel */}
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 220 }}
          id="shopping-cart-drawer"
          className="w-screen max-w-md bg-white shadow-2xl flex flex-col h-full border-l border-brand-border"
        >
          {/* Drawer Header */}
          <div className="px-6 py-5 border-b border-brand-border/60 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="bg-brand-cream text-brand-primary p-2.5 rounded-xl border border-brand-border/40">
                <CartIcon size={18} />
              </div>
              <div>
                <h3 className="text-base font-semibold text-brand-text leading-tight font-sans">Your Basket</h3>
                <p className="text-xs text-brand-muted font-sans font-medium">Al Maha Coffee Lab</p>
              </div>
            </div>
            <button
              onClick={onClose}
              id="close-cart-btn"
              className="text-brand-muted hover:text-brand-text p-1.5 hover:bg-brand-cream rounded-lg transition cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>

          {/* Cart items list */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <AnimatePresence initial={false}>
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12">
                  <div className="bg-brand-cream/40 text-brand-muted p-5 rounded-full border border-brand-border border-dashed">
                    <CartIcon size={32} />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-brand-charcoal">Your basket is empty</h4>
                    <p className="text-xs text-brand-muted max-w-xs mx-auto mt-1">
                      Explore our specialty Qatari menu and add some aromatic coffee or delightful pastries to start!
                    </p>
                  </div>
                </div>
              ) : (
                cartItems.map((cartItem) => (
                  <motion.div
                    key={cartItem.cartId}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                    id={`cart-item-${cartItem.cartId}`}
                    className="p-4 rounded-2xl bg-brand-cream/10 border border-brand-border hover:border-brand-primary/10 transition flex gap-3 items-start justify-between"
                  >
                    <div className="flex gap-3">
                      <img
                        src={cartItem.item.image}
                        alt={cartItem.item.name}
                        className="w-16 h-16 rounded-xl object-cover border border-brand-border"
                      />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h4 className="text-sm font-semibold text-brand-text leading-tight font-sans">
                            {cartItem.item.name}
                          </h4>
                          <span className="text-[10px] text-brand-primary font-semibold bg-brand-cream border border-brand-border/40 px-1.5 py-0.2 rounded shrink-0 font-sans">
                            {cartItem.item.arabicName}
                          </span>
                        </div>
                        
                        {/* Customizations summary */}
                        <div className="text-[10px] text-brand-muted space-y-0.5 max-w-[180px] font-sans">
                          {Object.entries(cartItem.customizations).map(([key, val]) => (
                            <div key={key}>
                              <span className="capitalize">{key}:</span> <span className="font-semibold text-brand-charcoal">{Array.isArray(val) ? val.join(", ") : val}</span>
                            </div>
                          ))}
                          {cartItem.customNotes && (
                            <div className="italic text-brand-muted truncate">
                              Note: {cartItem.customNotes}
                            </div>
                          )}
                        </div>
                        
                        <div className="text-xs font-semibold text-brand-primary mt-1">
                          {cartItem.totalPrice} QAR
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end justify-between h-16 shrink-0 font-sans">
                      <button
                        onClick={() => onRemoveItem(cartItem.cartId)}
                        id={`delete-cart-item-${cartItem.cartId}`}
                        className="text-brand-muted hover:text-brand-primary transition p-1 rounded-lg hover:bg-brand-cream cursor-pointer"
                        title="Remove item"
                      >
                        <Trash2 size={14} />
                      </button>
                      
                      {/* +/- stepper */}
                      <div className="flex items-center gap-1.5 border border-brand-border bg-white rounded-lg p-0.5">
                        <button
                          onClick={() => onUpdateQuantity(cartItem.cartId, -1)}
                          id={`dec-cart-qty-${cartItem.cartId}`}
                          className="text-brand-muted hover:text-brand-text hover:bg-brand-cream p-1 rounded transition cursor-pointer"
                        >
                          <Minus size={10} />
                        </button>
                        <span className="text-[11px] font-semibold text-brand-text w-4 text-center select-none font-mono">
                          {cartItem.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(cartItem.cartId, 1)}
                          id={`inc-cart-qty-${cartItem.cartId}`}
                          className="text-brand-muted hover:text-brand-text hover:bg-brand-cream p-1 rounded transition cursor-pointer"
                        >
                          <Plus size={10} />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>

          {/* Drawer Footer summary */}
          {cartItems.length > 0 && (
            <div className="p-6 border-t border-brand-border bg-brand-cream/40 space-y-4 shrink-0 font-sans">
              <div className="flex items-center justify-between text-xs font-semibold text-brand-charcoal">
                <span>Subtotal</span>
                <span className="text-sm font-semibold text-brand-primary">{subtotal.toFixed(0)} QAR</span>
              </div>
              <div className="text-[10px] text-brand-muted leading-relaxed font-sans">
                * Delivery fees & Talabat processing charge are calculated next in checkout based on your Doha location.
              </div>
              <button
                onClick={onProceedToCheckout}
                id="checkout-proceed-btn"
                className="w-full bg-brand-primary hover:bg-[#634129] text-white font-semibold text-sm rounded-xl py-3.5 px-4 transition flex items-center justify-between shadow-sm cursor-pointer group"
              >
                <span>Proceed to Checkout</span>
                <span className="flex items-center gap-1 bg-white/10 px-3 py-1 rounded-lg text-xs leading-none">
                  {subtotal.toFixed(0)} QAR <ArrowRight size={12} className="group-hover:translate-x-1 transition duration-250 ml-0.5" />
                </span>
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
