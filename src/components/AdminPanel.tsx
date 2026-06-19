import React, { useState, useEffect } from "react";
import { Order, OrderStatus } from "../types";
import { Coffee, CheckCheck, RefreshCw, Layers, TrendingUp, DollarSign, Users, LayoutDashboard, Truck, Store, XCircle } from "lucide-react";
import { motion } from "motion/react";

interface AdminPanelProps {
  onBackToMenu: () => void;
}

export default function AdminPanel({ onBackToMenu }: AdminPanelProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterState, setFilterState] = useState<string>("all");
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Load orders from API
  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const response = await fetch("/api/orders");
        if (response.ok) {
          const data: Order[] = await response.json();
          setOrders(data);
        }
      } catch (err) {
        console.error("Admin error fetching orders:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, [refreshTrigger]);

  // Handle Order Status Transitions
  const handleUpdateStatus = async (orderId: string, nextStatus: OrderStatus) => {
    try {
      const response = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (response.ok) {
        setRefreshTrigger((prev) => prev + 1);
      }
    } catch (err) {
      console.error("Failed to update status", err);
    }
  };

  // Filter computation
  const filteredOrders = orders.filter((o) => filterState === "all" || o.status === filterState);

  // Metrics calculations
  const totalSalesInQar = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((acc, o) => acc + o.total, 0);

  const completedOrdersCount = orders.filter((o) => o.status === "Delivered").length;
  const dispatchingCount = orders.filter((o) => o.status === "Dispatched").length;
  const cookingCount = orders.filter((o) => o.status === "Preparing" || o.status === "Pending").length;

  const talabatOrdersCount = orders.filter((o) => o.orderMode === "Talabat" && o.status !== "Cancelled").length;
  const pickupOrdersCount = orders.filter((o) => o.orderMode === "Pickup" && o.status !== "Cancelled").length;

  return (
    <div className="w-full font-sans space-y-8 max-w-6xl mx-auto">
      
      {/* Admin Title Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-5">
        <div>
          <h2 className="text-2xl font-semibold text-brand-text tracking-tight flex items-center gap-2">
            <LayoutDashboard className="text-brand-primary" size={24} />
            <span>Al Maha Barista Command Console</span>
          </h2>
          <p className="text-xs text-brand-muted mt-1">Real-time incoming orders from Doha, Msheireb Downtown, Lusail and West Bay</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setRefreshTrigger((prev) => prev + 1)}
            id="admin-refresh-orders-btn"
            className="bg-[#FDFCFB] hover:bg-brand-cream text-brand-charcoal border border-brand-border rounded-xl p-2.5 transition flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            <span>Refresh list</span>
          </button>
          <button
            onClick={onBackToMenu}
            id="admin-back-menu-btn"
            className="bg-brand-primary hover:bg-[#634129] text-white rounded-xl py-2.5 px-4 text-xs font-semibold transition cursor-pointer"
          >
            Back to menu
          </button>
        </div>
      </div>

      {/* Analytics Bento Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        {/* Total Sales */}
        <div className="p-5 rounded-2xl bg-white border border-brand-border shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-brand-muted font-sans">
            <span className="text-[10px] font-semibold uppercase tracking-wider">Total Sales (Today)</span>
            <TrendingUp size={16} className="text-brand-primary" />
          </div>
          <div className="mt-2.5 font-sans">
            <div className="text-2xl font-semibold text-brand-text">{totalSalesInQar} QAR</div>
            <p className="text-[10px] text-brand-muted mt-1">Excludes cancelled transactions</p>
          </div>
        </div>

        {/* Cooking status */}
        <div className="p-5 rounded-2xl bg-white border border-brand-border shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-brand-muted font-sans">
            <span className="text-[10px] font-semibold uppercase tracking-wider">Kitchen Queue</span>
            <Coffee size={16} className="text-brand-primary" />
          </div>
          <div className="mt-2.5 font-sans">
            <div className="text-2xl font-semibold text-brand-text">{cookingCount} active</div>
            <p className="text-[10px] text-brand-muted mt-1">Unprocessed or brewing</p>
          </div>
        </div>

        {/* On Route dispatcher status */}
        <div className="p-5 rounded-2xl bg-white border border-brand-border shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-brand-muted font-sans">
            <span className="text-[10px] font-semibold uppercase tracking-wider">Talabat On Route</span>
            <Truck size={16} className="text-[#FF5A00]" />
          </div>
          <div className="mt-2.5 font-sans">
            <div className="text-2xl font-semibold text-brand-text">{dispatchingCount} in flight</div>
            <p className="text-[10px] text-brand-muted mt-1">Carried by Doha Captains</p>
          </div>
        </div>

        {/* Mode delivery summary */}
        <div className="p-5 rounded-2xl bg-white border border-brand-border shadow-sm flex flex-col justify-between font-sans">
          <div className="flex items-center justify-between text-brand-muted">
            <span className="text-[10px] font-semibold uppercase tracking-wider">App Channel Mix</span>
            <Layers size={16} className="text-brand-primary" />
          </div>
          <div className="mt-2.5">
            <div className="text-sm font-semibold text-brand-text flex items-center justify-between">
              <span className="flex items-center gap-1"><Truck size={12} className="text-brand-primary" /> Talabat: {talabatOrdersCount}</span>
              <span className="flex items-center gap-1"><Store size={12} className="text-brand-primary" /> Pickup: {pickupOrdersCount}</span>
            </div>
            <p className="text-[10px] text-brand-muted mt-1.5">Delivery vs Self-pickup ratio</p>
          </div>
        </div>

      </div>

      {/* Orders Controller panel */}
      <div className="bg-white rounded-3xl border border-brand-border shadow-sm overflow-hidden p-6 space-y-6">
        
        {/* Filter controls */}
        <div className="flex gap-2 overflow-x-auto pb-1 border-b border-brand-border font-sans">
          {["all", "Pending", "Preparing", "Dispatched", "Delivered", "Cancelled"].map((st) => (
            <button
              key={st}
              id={`admin-filter-status-${st}`}
              onClick={() => setFilterState(st)}
              className={`py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                filterState === st
                  ? "bg-brand-primary text-white shadow-xs"
                  : "bg-brand-cream text-brand-muted hover:bg-brand-cream/80"
              }`}
            >
              {st === "all" ? "All Orders" : st}
            </button>
          ))}
        </div>

        {/* Orders list */}
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12 text-brand-muted space-y-2">
            <Layers size={36} className="mx-auto opacity-40" />
            <p className="text-xs font-semibold font-sans">No Doha orders under "{filterState}" filter</p>
          </div>
        ) : (
          <div className="divide-y divide-brand-border">
             {filteredOrders.map((ord) => (
              <div key={ord.id} id={`admin-ord-row-${ord.id}`} className="py-5 first:pt-0 last:pb-0 flex flex-col lg:flex-row justify-between gap-4 transition hover:bg-brand-cream/10 rounded-xl px-1">
                
                {/* ID & Customer Area Details */}
                <div className="space-y-1.5 max-w-sm font-sans">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-semibold text-brand-text bg-brand-cream border border-brand-border/40 px-2.5 py-0.5 rounded-lg select-all">
                      {ord.id}
                    </span>
                    <span className="text-[10px] text-brand-muted font-medium">
                      {new Date(ord.createdAt).toLocaleTimeString()}
                    </span>
                    <span className={`text-[9px] font-bold px-2.5 py-0.5 rounded-full uppercase shrink-0 border ${
                      ord.orderMode === "Talabat" 
                        ? "bg-[#FF5A00]/5 text-brand-orange border-brand-orange/20" 
                        : "bg-brand-cream text-brand-primary border-brand-border/60"
                    }`}>
                      {ord.orderMode === "Talabat" ? "Talabat Delivery" : "Self-Pickup"}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-brand-text">{ord.customerName}</h4>
                    <p className="text-xs text-brand-charcoal flex items-center gap-1 mt-0.5">
                      <Store size={12} className="text-brand-muted inline" /> {ord.mobile} • {ord.deliveryArea}
                    </p>
                  </div>
                </div>

                {/* Items & details */}
                <div className="lg:max-w-md flex-1 font-sans">
                  <div className="space-y-1">
                    {ord.cartItems.map((ci, k) => (
                      <div key={k} className="text-xs text-brand-charcoal flex items-start gap-1">
                        <span className="font-bold text-brand-primary whitespace-nowrap">{ci.quantity}x</span> check
                        <span className="font-medium text-brand-text">{ci.item.name}</span>
                        {ci.customizations && (
                          <span className="text-[10px] text-brand-muted italic">
                            ({Object.values(ci.customizations).join(", ")})
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                  {ord.notes && (
                    <p className="text-[10px] bg-brand-cream border border-brand-border/40 text-brand-charcoal p-1.5 rounded-lg italic mt-1.5 leading-tight select-none">
                      Barista instructions: {ord.notes}
                    </p>
                  )}
                </div>

                {/* Totals & Status Action buttons */}
                <div className="flex flex-col sm:flex-row lg:flex-col sm:items-center lg:items-end justify-between lg:justify-start gap-3.5 shrink-0 self-center font-sans">
                  
                  {/* Total indicator */}
                  <div className="text-right">
                    <span className="text-[10px] text-brand-muted block font-medium">Amount Due</span>
                    <span className="text-sm font-semibold text-brand-primary block mt-0.5">{ord.total} QAR</span>
                  </div>

                  {/* Actions buttons */}
                  <div className="flex items-center gap-1.5">
                    {ord.status === "Pending" && (
                      <button
                        onClick={() => handleUpdateStatus(ord.id, "Preparing")}
                        id={`admin-btn-accept-${ord.id}`}
                        className="bg-brand-primary text-white font-semibold text-[10px] uppercase tracking-wider px-3.5 py-2 rounded-lg transition cursor-pointer hover:bg-[#634129] shadow-xs"
                      >
                        Accept Order
                      </button>
                    )}
                    {ord.status === "Preparing" && (
                      <button
                        onClick={() => handleUpdateStatus(ord.id, "Dispatched")}
                        id={`admin-btn-dispatch-${ord.id}`}
                        className="bg-brand-charcoal text-white font-semibold text-[10px] uppercase tracking-wider px-3.5 py-2 rounded-lg transition cursor-pointer hover:bg-brand-text shadow-xs"
                      >
                        {ord.orderMode === "Talabat" ? "Dispatch to Captain" : "Set Ready"}
                      </button>
                    )}
                    {ord.status === "Dispatched" && (
                      <button
                        onClick={() => handleUpdateStatus(ord.id, "Delivered")}
                        id={`admin-btn-deliver-${ord.id}`}
                        className="bg-white hover:bg-brand-cream text-brand-charcoal border border-brand-border font-semibold text-[10px] uppercase tracking-wider px-3.5 py-2 rounded-lg transition cursor-pointer shadow-xs"
                      >
                        delivered
                      </button>
                    )}
                    {ord.status !== "Delivered" && ord.status !== "Cancelled" && (
                      <button
                        onClick={() => handleUpdateStatus(ord.id, "Cancelled")}
                        id={`admin-btn-cancel-${ord.id}`}
                        className="text-brand-muted hover:text-brand-orange p-1.5 transition rounded-lg cursor-pointer"
                        title="Cancel Order"
                      >
                        <XCircle size={15} />
                      </button>
                    )}
                    {(ord.status === "Delivered" || ord.status === "Cancelled") && (
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-muted px-3 py-1">
                        Completed
                      </span>
                    )}
                  </div>

                </div>

              </div>
            ))}
          </div>
        )}

      </div>

    </div>
  );
}
