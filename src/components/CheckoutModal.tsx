import React, { useState } from "react";
import { CartItem, Order } from "../types";
import { QATAR_DELIVERY_AREAS, TALABAT_CHARGES } from "../data";
import { X, Smartphone, MapPin, Truck, Store, ArrowLeft, Check, Lock } from "lucide-react";
import { motion } from "motion/react";

interface CheckoutModalProps {
  cartItems: CartItem[];
  onClose: () => void;
  onOrderCreated: (order: Order) => void;
}

export default function CheckoutModal({ cartItems, onClose, onOrderCreated }: CheckoutModalProps) {
  const subtotal = cartItems.reduce((acc, item) => acc + item.totalPrice, 0);

  const [customerName, setCustomerName] = useState("");
  const [mobile, setMobile] = useState("");
  const [orderMode, setOrderMode] = useState<"Talabat" | "Pickup">("Talabat");
  const [deliveryArea, setDeliveryArea] = useState(QATAR_DELIVERY_AREAS[0]);
  const [addressDetails, setAddressDetails] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"talabat_pay" | "cash_on_delivery">("talabat_pay");
  const [validationError, setValidationError] = useState("");

  const deliveryFee = orderMode === "Talabat" ? TALABAT_CHARGES.DELIVERY_FEE : 0;
  const talabatCharge = orderMode === "Talabat" ? TALABAT_CHARGES.SERVICE_CHARGE : 0;
  const grandTotal = subtotal + deliveryFee + talabatCharge;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");

    // Simple validations
    if (!customerName.trim()) {
      setValidationError("Please enter your name");
      return;
    }

    if (!mobile.trim()) {
      setValidationError("Please enter your Qatar mobile number");
      return;
    }

    // Clean Qatar mobile format (normally 8 digits, optional +974 prefix)
    const cleanedMobile = mobile.replace(/\s+/g, "");
    if (!/^(?:\+?974)?[3567]\d{7}$/.test(cleanedMobile)) {
      setValidationError("Please enter a valid Qatari mobile number (+974 xx xxxxxx)");
      return;
    }

    setIsSubmitting(true);

    try {
      // Map CartItems to schema matching backend expectations
      const mappedItems = cartItems.map((c) => ({
        cartId: c.cartId,
        item: {
          id: c.item.id,
          name: c.item.name,
          arabicName: c.item.arabicName,
          price: c.item.price,
          category: c.item.category,
        },
        customizations: c.customizations,
        customNotes: c.customNotes,
        quantity: c.quantity,
        totalPrice: c.totalPrice,
      }));

      const finalNotes = orderMode === "Talabat" 
        ? `${addressDetails ? 'Address: ' + addressDetails : ''}`.trim() 
        : "Self Pickup at Msheireb Outlet";

      const orderPayload = {
        customerName,
        mobile: cleanedMobile.startsWith("+") ? cleanedMobile : `+974 ${cleanedMobile}`,
        deliveryArea: orderMode === "OnTheWay" ? "Pickup" : deliveryArea,
        orderMode,
        cartItems: mappedItems,
        subtotal,
        deliveryFee,
        talabatCharge,
        total: grandTotal,
        notes: finalNotes,
      };

      const response = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderPayload),
      });

      if (!response.ok) {
        throw new Error("Failed to place order with cafe server");
      }

      const createdOrder: Order = await response.json();
      onOrderCreated(createdOrder);
    } catch (err: any) {
      console.error(err);
      setValidationError(err.message || "Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-charcoal/40 backdrop-blur-sm overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        id="checkout-modal-container"
        className="bg-white rounded-3xl shadow-xl max-w-2xl w-full border border-brand-border overflow-hidden flex flex-col my-8 font-sans"
      >
        {/* Header */}
        <div className="p-6 border-b border-brand-border flex items-center justify-between bg-brand-cream shrink-0">
          <div>
            <h3 className="text-lg font-semibold text-brand-text flex items-center gap-2">
              <span>Checkout Order</span>
              <span className="text-[10px] bg-brand-orange text-white font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                Talabat Connector
              </span>
            </h3>
            <p className="text-xs text-brand-muted mt-0.5">Doha, Qatar Order Portal</p>
          </div>
          <button
            onClick={onClose}
            id="close-checkout-btn"
            className="text-brand-muted hover:text-brand-text p-1.5 hover:bg-white rounded-lg border border-transparent hover:border-brand-border transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Checkout Split Columns */}
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-brand-border overflow-y-auto max-h-[80vh]">
          
          {/* Inputs Section */}
          <div className="p-6 md:w-3/5 space-y-5 overflow-y-auto">
            <h4 className="text-xs font-semibold uppercase tracking-widest text-brand-muted border-b border-brand-border pb-2 flex items-center gap-1.5">
              <Smartphone size={12} className="text-brand-primary" /> Contact & Mode
            </h4>

            {validationError && (
              <div className="text-xs bg-red-50 text-red-700/90 border border-red-200 p-3 rounded-xl font-medium">
                {validationError}
              </div>
            )}

            {/* Name */}
            <div className="space-y-1.5">
              <label htmlFor="checkout-name" className="block text-xs font-semibold text-brand-charcoal">
                Customer Name <span className="text-brand-orange">*</span>
              </label>
              <input
                type="text"
                id="checkout-name"
                required
                placeholder="Enter full name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full text-xs bg-[#FDFCFB] rounded-xl p-3 border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-primary/20 text-brand-text placeholder-brand-muted"
              />
            </div>

            {/* Mobile (Qatar) */}
            <div className="space-y-1.5">
              <label htmlFor="checkout-mobile" className="block text-xs font-semibold text-brand-charcoal">
                Qatari Mobile Number <span className="text-brand-orange">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-brand-muted select-none">
                  +974
                </span>
                <input
                  type="tel"
                  id="checkout-mobile"
                  required
                  placeholder="3344 5566"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full text-xs bg-[#FDFCFB] rounded-xl p-3 pl-14 border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-primary/20 font-sans text-brand-text placeholder-brand-muted"
                />
              </div>
              <span className="text-[10px] text-brand-muted block mt-1">
                E.g. 8 digits starting with 3, 5, 6, or 7.
              </span>
            </div>

            {/* Order Mode Tab Select */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-brand-charcoal">
                Order Delivery Method <span className="text-brand-orange">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  id="mode-talabat-btn"
                  onClick={() => setOrderMode("Talabat")}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition cursor-pointer ${
                    orderMode === "Talabat"
                      ? "bg-brand-cream border-brand-primary text-brand-primary ring-1 ring-brand-primary/10"
                      : "bg-[#FDFCFB] border-brand-border text-brand-charcoal hover:bg-brand-cream"
                  }`}
                >
                  <Truck size={16} className="mb-1 text-brand-primary" />
                  <span className="text-xs font-semibold">Talabat Delivery</span>
                  <span className="text-[10px] opacity-75 mt-0.5">Delivered to Doha area</span>
                </button>
                <button
                  type="button"
                  id="mode-pickup-btn"
                  onClick={() => setOrderMode("Pickup")}
                  className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition cursor-pointer ${
                    orderMode === "Pickup"
                      ? "bg-brand-cream border-brand-primary text-brand-primary ring-1 ring-brand-primary/10"
                      : "bg-[#FDFCFB] border-brand-border text-brand-charcoal hover:bg-brand-cream"
                  }`}
                >
                  <Store size={16} className="mb-1 text-brand-primary" />
                  <span className="text-xs font-semibold">Self-Pickup (Msheireb)</span>
                  <span className="text-[10px] opacity-75 mt-0.5">Ready in 15 minutes</span>
                </button>
              </div>
            </div>

            {/* Location Fields (Only for Talabat) */}
            {orderMode === "Talabat" && (
              <div className="space-y-3 p-3 bg-brand-cream/30 rounded-2xl border border-brand-border/60 animate-fade-in">
                <div className="space-y-1.5">
                  <label htmlFor="delivery-area-select" className="block text-xs font-semibold text-brand-charcoal flex items-center gap-1">
                    <MapPin size={12} className="text-brand-muted" /> Delivery Zone in Qatar
                  </label>
                  <select
                    id="delivery-area-select"
                    value={deliveryArea}
                    onChange={(e) => setDeliveryArea(e.target.value)}
                    className="w-full text-xs bg-white rounded-xl p-2.5 border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-primary/20 text-brand-text"
                  >
                    {QATAR_DELIVERY_AREAS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="checkout-address" className="block text-xs font-semibold text-brand-charcoal">
                    Address details / Tower / Apt Number
                  </label>
                  <textarea
                    id="checkout-address"
                    rows={2}
                    placeholder="E.g. Floor 12, Barahat Msheireb Building C, Apt 1204"
                    value={addressDetails}
                    onChange={(e) => setAddressDetails(e.target.value)}
                    className="w-full text-xs bg-white rounded-xl p-2.5 border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-primary/10 text-brand-text placeholder-brand-muted"
                  />
                </div>
              </div>
            )}

            {/* Payment Method Selector */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-brand-charcoal">
                Payment Method (Simulated)
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FDFCFB] border border-brand-border cursor-pointer text-xs">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "talabat_pay"}
                    onChange={() => setPaymentMethod("talabat_pay")}
                    className="text-brand-primary focus:ring-brand-primary"
                  />
                  <div>
                    <span className="font-semibold text-brand-text block">Talabat Pay / Credit Card</span>
                    <span className="text-[10px] text-brand-muted block">Secure instant payment via Doha Bank gateway</span>
                  </div>
                </label>
                <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#FDFCFB] border border-brand-border cursor-pointer text-xs">
                  <input
                    type="radio"
                    name="payment"
                    checked={paymentMethod === "cash_on_delivery"}
                    onChange={() => setPaymentMethod("cash_on_delivery")}
                    className="text-brand-primary focus:ring-brand-primary"
                  />
                  <div>
                    <span className="font-semibold text-brand-text block">Cash on Delivery</span>
                    <span className="text-[10px] text-brand-muted block">Hand cash to Captain upon arrival in Doha</span>
                  </div>
                </label>
              </div>
            </div>

          </div>

          {/* Cart & Billing Summary column */}
          <div className="p-6 md:w-2/5 bg-brand-cream/15 flex flex-col justify-between overflow-y-auto">
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-widest text-brand-muted border-b border-brand-border pb-2 mb-4">
                Summary Receipt
              </h4>

              {/* Items shortlist */}
              <div className="max-h-[220px] overflow-y-auto space-y-3 pr-1 mb-4">
                {cartItems.map((cartItem) => (
                  <div key={cartItem.cartId} className="flex items-start justify-between text-xs gap-3">
                    <div>
                      <span className="font-bold text-brand-primary">{cartItem.quantity}x</span>{" "}
                      <span className="text-brand-charcoal">{cartItem.item.name}</span>
                      <div className="text-[9px] text-brand-muted font-mono mt-0.5 leading-none">
                        {Object.values(cartItem.customizations)
                          .map((val) => (Array.isArray(val) ? val.join(",") : val))
                          .join(" • ")}
                      </div>
                    </div>
                    <span className="font-semibold text-brand-text shrink-0">{cartItem.totalPrice} QAR</span>
                  </div>
                ))}
              </div>

              {/* Bill totals breakdown */}
              <div className="border-t border-brand-border pt-4 space-y-2.5 text-xs text-brand-muted">
                <div className="flex items-center justify-between">
                  <span>Basket Subtotal</span>
                  <span className="font-semibold text-brand-text">{subtotal.toFixed(0)} QAR</span>
                </div>
                {orderMode === "Talabat" && (
                  <>
                    <div className="flex items-center justify-between">
                      <span>Talabat Delivery Fee</span>
                      <span className="font-semibold text-brand-text">{deliveryFee} QAR</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Talabat Service Surcharge</span>
                      <span className="font-semibold text-brand-text">{talabatCharge} QAR</span>
                    </div>
                  </>
                )}
                <div className="border-t border-brand-border pt-3 flex items-center justify-between text-brand-text font-bold">
                  <span className="text-brand-charcoal font-sans text-sm">Total sum</span>
                  <span className="text-brand-primary font-sans text-base">{grandTotal.toFixed(0)} QAR</span>
                </div>
              </div>
            </div>

            {/* Direct talabat secure locks block */}
            <div className="pt-6 mt-6 md:mt-0 space-y-3">
              <div className="flex items-center gap-2 bg-brand-cream p-2.5 text-[10px] text-brand-charcoal border border-brand-border rounded-xl leading-relaxed">
                <Lock size={12} className="text-brand-primary shrink-0" />
                <span>Encrypted connection. Transmitted to Cafe's kitchen and linked to Doha Talabat partner dispatcher.</span>
              </div>

              <button
                type="submit"
                id="place-order-submit-btn"
                disabled={isSubmitting}
                className="w-full bg-brand-primary hover:bg-[#634129] text-white font-semibold text-sm rounded-xl py-3.5 transition flex items-center justify-center gap-2 shadow-sm cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Sending Order to Kitchen...</span>
                ) : (
                  <>
                    <Check size={16} />
                    <span>Confirm & Send Order ({grandTotal.toFixed(0)} QAR)</span>
                  </>
                )}
              </button>
            </div>

          </div>

        </form>
      </motion.div>
    </div>
  );
}
