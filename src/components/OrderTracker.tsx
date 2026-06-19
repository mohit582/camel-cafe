import React, { useEffect, useState } from "react";
import { Order } from "../types";
import { Check, Clipboard, Loader2, Sparkles, AlertCircle, ShoppingBag, ArrowRight, MessageSquareCode } from "lucide-react";
import { motion } from "motion/react";

interface OrderTrackerProps {
  order: Order;
  onClose: () => void;
}

export default function OrderTracker({ order: initialOrder, onClose }: OrderTrackerProps) {
  const [order, setOrder] = useState<Order>(initialOrder);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  // Poll server for live tracking state updates (since order lifecycle simulates server-side!)
  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const response = await fetch("/api/orders");
        if (response.ok) {
          const orders: Order[] = await response.json();
          const updated = orders.find((o) => o.id === order.id);
          if (updated) {
            setOrder(updated);
          }
        }
      } catch (err) {
        console.error("Tracking status update polling error:", err);
      }
    }, 4500);

    return () => clearInterval(timer);
  }, [order.id]);

  const handleCopyReceipt = () => {
    // Elegant formatted receipt for customer to share on WhatsApp or save
    const itemsText = order.cartItems
      .map(
        (i) =>
          `• ${i.quantity}x ${i.item.name} (${i.totalPrice} QAR)\n  Customizations: ${Object.entries(i.customizations)
            .map(([k, v]) => `${k}: ${v}`)
            .join(", ")}`
      )
      .join("\n");

    const receipt = `=== AL MAHA COFFEE LAB MSHEIREB ===\nOrder ID: ${order.id}\nCustomer: ${order.customerName}\nMobile: ${order.mobile}\nMethod: ${order.orderMode}\nArea: ${order.deliveryArea}\n\nITEMS:\n${itemsText}\n\nSubtotal: ${order.subtotal} QAR\nDelivery: ${order.deliveryFee} QAR\nService Charge: ${order.talabatCharge} QAR\nTOTAL BILL: ${order.total} QAR\n\n*Connected on Talabat Qatar* — Delivery Driver: ${order.talabatDriver || "Assigning..."}\nStatus: ${order.status}`;

    navigator.clipboard.writeText(receipt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  // Step names translation and descriptions
  const steps = [
    { title: "Sent", desc: "Sent to Al Maha Kitchen in Msheireb" },
    { title: "Accepted", desc: "Barista is preparing your coffee & pastries" },
    { title: "Driver Arrived", desc: `${order.talabatDriver || "Talabat Captain"} is at the cafe checking your bag` },
    { title: "Dispatched", desc: `${order.talabatDriver || "Talabat Captain"} is on his way via Doha Express` },
    { title: "Delivered", desc: "Arrived! Enjoy your coffee! Bal'afiah! ☕" },
  ];

  const getStepProgressWidth = () => {
    return `${(order.talabatTrackingStep / 4) * 100}%`;
  };

  return (
    <div className="max-w-xl mx-auto bg-white rounded-3xl border border-brand-border shadow-sm overflow-hidden font-sans p-6 md:p-8 space-y-6">
      
      {/* Header Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border/60 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold uppercase text-brand-muted">Order Ref: {order.id}</span>
            <span className="text-[10px] bg-brand-cream text-brand-primary border border-brand-border/40 font-bold px-2.5 py-0.5 rounded-full uppercase">
              {order.orderMode === "Talabat" ? "Talabat Qatar" : "Dine-in / Pickup"}
            </span>
          </div>
          <h2 className="text-xl font-semibold text-brand-text mt-1 leading-tight font-sans">
            Tracking Your Doha Cravings
          </h2>
        </div>

        {/* Live Status Pill */}
        <div className="flex items-center gap-2 bg-brand-cream rounded-xl py-2 px-3.5 border border-brand-border w-max shrink-0">
          <div className="w-2.5 h-2.5 bg-brand-primary rounded-full animate-pulse" />
          <span className="text-xs font-bold text-brand-primary tracking-wide uppercase">
            {order.status === "Dispatched" && order.orderMode === "Pickup" ? "Ready for Pickup" : order.status}
          </span>
        </div>
      </div>

      {/* Driver Assigned Card (Doha Specific) */}
      {order.orderMode === "Talabat" && (
        <div className="bg-brand-cream/20 border border-brand-border p-4 rounded-2xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-brand-cream border border-brand-border text-brand-primary flex items-center justify-center rounded-xl font-black text-xs">
              🏍️
            </div>
            <div>
              <p className="text-[10px] uppercase font-semibold text-brand-muted">Your Talabat Dispatcher</p>
              <h4 className="text-sm font-semibold text-brand-text mt-0.5">
                {order.talabatDriver || "Finding nearest driver..."}
              </h4>
            </div>
          </div>
          {order.talabatDriver && (
            <span className="text-[10px] text-brand-charcoal bg-white border border-brand-border rounded-full px-2.5 py-1 font-semibold select-none font-sans">
              Qatar Hub #402
            </span>
          )}
        </div>
      )}

      {/* Custom Stepper Visualization */}
      <div className="py-2.5 space-y-6">
        
        {/* Progress Bar Line */}
        <div className="relative pt-1">
          <div className="overflow-hidden h-2 text-xs flex rounded-full bg-brand-cream border border-brand-border/40">
            <motion.div
              style={{ width: getStepProgressWidth() }}
              transition={{ duration: 1 }}
              className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-brand-primary"
            />
          </div>
        </div>

        {/* Vertical Detail steps */}
        <div className="space-y-4">
          {steps.map((st, idx) => {
            const isCompleted = order.talabatTrackingStep >= idx;
            const isCurrent = order.talabatTrackingStep === idx;
            
            // Pickup overrides for step details
            let displayTitle = st.title;
            let displayDesc = st.desc;
            if (order.orderMode === "Pickup") {
               if (idx === 2) return null; // hide driver assignment for self pickup
               if (idx === 3) {
                 displayTitle = "Ready";
                 displayDesc = "Your coffee is hot at the counter. Head down to Msheireb!";
               }
            }

            return (
              <div key={idx} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border transition ${
                      isCompleted
                        ? "bg-brand-primary border-brand-primary text-white"
                        : "bg-white border-brand-border text-brand-muted"
                    } ${isCurrent ? "ring-4 ring-brand-primary/10" : ""}`}
                  >
                    {isCompleted && idx < order.talabatTrackingStep ? <Check size={12} /> : idx + 1}
                  </div>
                  {idx < steps.length - 1 && (
                    <div className={`w-0.5 h-10 ${isCompleted ? "bg-brand-primary" : "bg-brand-cream"}`} />
                  )}
                </div>

                <div className="pt-0.5 font-sans">
                  <h4
                    className={`text-xs font-semibold leading-none ${
                      isCurrent ? "text-brand-primary font-bold" : isCompleted ? "text-brand-text" : "text-brand-muted"
                    }`}
                  >
                    {displayTitle}
                  </h4>
                  <p className="text-[11px] text-brand-muted mt-1">{displayDesc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Copy Receipt Area & Quick Action Buttons */}
      <div className="pt-4 border-t border-brand-border space-y-3.5">
        
        {/* Detail Bill summary widget */}
        <div className="p-4 rounded-2xl bg-brand-cream/30 border border-brand-border/60 space-y-2 text-xs">
          <div className="flex justify-between font-semibold text-brand-charcoal">
            <span>Bill items</span>
            <span className="font-semibold text-brand-muted">{order.cartItems.length} delicacies</span>
          </div>
          <div className="flex justify-between text-brand-muted font-medium">
            <span>Destination</span>
            <span className="text-brand-text truncate max-w-[200px]">{order.deliveryArea}</span>
          </div>
          <div className="flex justify-between text-brand-text font-bold border-t border-brand-border/60 pt-2 text-sm">
            <span>Amount paid</span>
            <span className="text-brand-primary">{order.total} QAR</span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-2">
          
          <button
            onClick={handleCopyReceipt}
            id="copy-receipt-btn"
            className="flex-1 bg-[#FDFCFB] hover:bg-brand-cream text-brand-charcoal font-medium text-xs border border-brand-border rounded-xl py-3.5 px-4 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            {copied ? (
              <>
                <Check size={14} className="text-brand-primary" />
                <span>Copied Receipt!</span>
              </>
            ) : (
              <>
                <Clipboard size={14} />
                <span>Copy Receipt to Clipboard</span>
              </>
            )}
          </button>

          <a
            href={`https://wa.me/97455551234?text=Hello%20Al%20Maha%20Coffee%21%20I%20have%20placed%20order%20${order.id}%20on%20the%20portal.`}
            target="_blank"
            rel="noopener noreferrer"
            id="whatsapp-barista-btn"
            className="flex-1 bg-brand-primary hover:bg-[#634129] text-white font-semibold text-xs rounded-xl py-3.5 px-4 transition flex items-center justify-center gap-2 cursor-pointer text-center"
          >
            <MessageSquareCode size={14} />
            <span>Chat with Barista</span>
          </a>

        </div>

        {/* Talabat Doha direct deep link placeholder */}
        <div className="p-3.5 rounded-2xl bg-brand-cream/30 text-[10px] text-brand-muted flex items-center gap-1.5 justify-center">
          <AlertCircle size={12} className="text-brand-primary shrink-0" />
          <span>Need to update phone/address? Directly open your official </span>
          <a
            href="https://www.talabat.com/qatar"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-primary hover:underline font-bold underline shrink-0"
          >
            Talabat Qatar App
          </a>
        </div>

        <button
          onClick={onClose}
          id="back-to-menu-btn"
          className="w-full bg-white hover:bg-brand-cream text-brand-charcoal border border-brand-border font-semibold text-xs py-3 rounded-xl transition cursor-pointer text-center flex items-center justify-center gap-1.5"
        >
          <ShoppingBag size={14} /> Back to Doha Menu
        </button>

      </div>

    </div>
  );
}
