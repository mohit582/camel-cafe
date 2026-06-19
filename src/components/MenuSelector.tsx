import React, { useState } from "react";
import { MenuItem } from "../types";
import { MENU_ITEMS } from "../data";
import { Coffee, RotateCcw, Sparkles, Search, Sparkle, ShoppingBag } from "lucide-react";
import { motion } from "motion/react";

interface MenuSelectorProps {
  onSelectItem: (item: MenuItem) => void;
  cartCount: number;
  onOpenCart: () => void;
  onOpenAIBarista: () => void;
}

export default function MenuSelector({ onSelectItem, cartCount, onOpenCart, onOpenAIBarista }: MenuSelectorProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const categories = [
    { id: "all", name: "All Delights", nameArabic: "الكل" },
    { id: "signatures", name: "Doha Signatures", nameArabic: "توقيع الدوحة" },
    { id: "heritage", name: "Heritage Karak & Coffee", nameArabic: "كرك وتراث" },
    { id: "specialty", name: "Specialty Espresso", nameArabic: "اسبريسو مختص" },
    { id: "pastries", name: "Desserts & Cakes", nameArabic: "حلويات وكعك" },
    { id: "tapas", name: "All-Day Toast", nameArabic: "توست" }
  ];

  // Filtering Menu items
  const filteredItems = MENU_ITEMS.filter((item) => {
    const matchesCategory = selectedCategory === "all" || item.category === selectedCategory;
    const matchesSearch =
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.arabicName.includes(searchQuery) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="w-full">
      {/* Brand Hero Cover */}
      <div className="relative overflow-hidden bg-gradient-to-br from-brand-primary to-[#634129] text-[#FDFCFB]/90 rounded-3xl p-6 md:p-12 mb-8 shadow-md border border-brand-border">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(253,252,251,0.08),transparent_45%)]" />
        <div className="absolute top-0 right-0 w-36 h-36 bg-black/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-brand-cream/10 border border-[#E5E1DA]/20 rounded-full px-3 w-max py-1 text-xs text-[#FDFCFB]/95 font-medium mb-4 select-none tracking-wide">
            <Sparkle size={14} className="animate-spin-slow text-brand-orange" />
            <span>Msheireb Downtown Doha, Qatar</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-white mb-2 font-sans">
            Al Maha Coffee Lab
          </h1>
          <h2 className="text-xl md:text-2xl font-semibold text-brand-cream/90 font-sans mb-3">
            مختبر المها للقهوة المختصة
          </h2>
          <p className="text-sm md:text-base text-brand-cream/80 leading-relaxed max-w-xl">
            Experience our meticulously slow-brewed cardamom Karak, majestic golden saffron lattes, and crispy handmade croissants—prepared in Doha and delivered to your doorstep in minutes via Talabat Qatar.
          </p>

          <div className="flex flex-wrap gap-3 mt-6">
            <button
              onClick={onOpenAIBarista}
              id="ai-barista-hero-btn"
              className="flex items-center gap-2 bg-brand-orange hover:bg-[#e04f00] text-white font-semibold text-sm rounded-xl px-5 py-3 transition shadow-md cursor-pointer"
            >
              <Sparkles size={16} />
              <span>Ask AI Barista for Pairings</span>
            </button>
            <button
              onClick={onOpenCart}
              id="view-cart-hero-btn"
              className="flex items-center gap-2 bg-white/10 hover:bg-white/15 text-white border border-white/25 font-medium text-sm rounded-xl px-5 py-3 transition cursor-pointer"
            >
              <ShoppingBag size={16} />
              <span>Checkout Basket ({cartCount})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Categories & Search Panel */}
      <div className="sticky top-0 z-20 bg-brand-bg/90 backdrop-blur-md pb-4 pt-1 mb-8 border-b border-brand-border/60">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          {/* Categories slide */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 md:mx-0 md:px-0 w-full md:max-w-[70%]">
            {categories.map((cat) => (
              <button
                key={cat.id}
                id={`cat-btn-${cat.id}`}
                onClick={() => setSelectedCategory(cat.id)}
                className={`py-2 px-4 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer flex flex-col items-center justify-center ${
                  selectedCategory === cat.id
                    ? "bg-brand-primary text-white shadow-md border border-brand-primary"
                    : "bg-white text-brand-charcoal hover:bg-brand-cream hover:text-brand-text border border-brand-border"
                }`}
              >
                <span className="font-sans font-semibold tracking-wide">{cat.name}</span>
                <span className="text-[10px] opacity-70 font-sans tracking-normal mt-0.5">{cat.nameArabic}</span>
              </button>
            ))}
          </div>

          {/* Search bar */}
          <div className="relative w-full md:max-w-[30%]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-brand-muted" size={16} />
            <input
              type="text"
              id="menu-search-input"
              placeholder="Search coffee, tea, dessert..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white rounded-xl text-sm border border-brand-border text-brand-text placeholder-brand-muted focus:outline-none focus:ring-2 focus:ring-brand-primary/20 font-sans focus:border-brand-primary transition"
            />
          </div>

        </div>
      </div>

      {/* Menu Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-16 bg-brand-cream/40 rounded-2xl border border-brand-border border-dashed">
          <Coffee className="mx-auto text-brand-muted mb-3" size={40} />
          <p className="text-brand-charcoal text-sm font-medium">None of our Qatari treats match "{searchQuery}"</p>
          <button
            onClick={() => {
              setSelectedCategory("all");
              setSearchQuery("");
            }}
            className="mt-3 text-brand-primary font-semibold text-xs hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw size={12} /> Clear filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <motion.div
              layout
              key={item.id}
              id={`menu-item-card-${item.id}`}
              className="group bg-white rounded-2xl overflow-hidden border border-brand-border hover:border-brand-primary/30 shadow-sm hover:shadow-md transition duration-300 flex flex-col"
            >
              <div className="relative h-48 overflow-hidden bg-brand-cream/30 border-b border-brand-border/30">
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  loading="lazy"
                />
                
                {/* Popularity Badge */}
                {item.isPopular && (
                  <div className="absolute top-3 left-3 bg-brand-orange text-white font-bold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md shadow-md flex items-center gap-1 select-none">
                    <Sparkles size={14} /> Popular
                  </div>
                )}

                {/* Price tag */}
                <div className="absolute bottom-3 right-3 bg-brand-primary text-white border border-[#E5E1DA]/10 px-3 py-1 rounded-lg text-sm font-semibold shadow-md">
                  {item.price} <span className="text-[10px] text-brand-cream font-semibold tracking-wider">QAR</span>
                </div>
              </div>

              <div className="p-5 flex flex-col flex-1 justify-between">
                <div>
                  <div className="flex items-start justify-between gap-1 mb-1">
                    <h3 className="font-semibold text-brand-text group-hover:text-[#7C5133] transition text-base leading-tight font-sans">
                      {item.name}
                    </h3>
                    <span className="text-xs font-semibold text-brand-charcoal bg-[#F5F2EE] border border-[#E5E1DA] px-2 py-0.5 rounded-md shrink-0">
                      {item.arabicName}
                    </span>
                  </div>
                  <p className="text-[#8B8378] text-xs leading-relaxed line-clamp-2 mt-1.5 font-sans">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-brand-border flex items-center justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-muted">
                    {item.category}
                  </span>
                  <button
                    onClick={() => onSelectItem(item)}
                    id={`add-btn-${item.id}`}
                    className="bg-brand-primary hover:bg-[#634129] text-white font-medium text-xs rounded-lg px-4 py-2 transition cursor-pointer shadow-sm"
                  >
                    Select & Customize
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
