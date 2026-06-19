import React, { useState, useEffect } from "react";
import { MenuItem, SelectedCustomizations, CartItem } from "../types";
import { X, Check, HeartCrack, Plus, Minus } from "lucide-react";
import { motion } from "motion/react";

interface ItemCustomizerProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToCart: (cartItem: CartItem) => void;
}

export default function ItemCustomizer({ item, onClose, onAddToCart }: ItemCustomizerProps) {
  if (!item) return null;

  const [quantity, setQuantity] = useState<number>(1);
  const [selectedOptions, setSelectedOptions] = useState<SelectedCustomizations>({});
  const [customNotes, setCustomNotes] = useState<string>("");
  const [itemPriceSum, setItemPriceSum] = useState<number>(item.price);

  // Initialize options with defaults
  useEffect(() => {
    const defaults: SelectedCustomizations = {};
    item.customizationOptions.forEach((opt) => {
      defaults[opt.id] = opt.choices[0];
    });
    setSelectedOptions(defaults);
    setQuantity(1);
    setCustomNotes("");
  }, [item]);

  // Calculate price dynamically based on selections
  useEffect(() => {
    let basePrice = item.price;
    item.customizationOptions.forEach((opt) => {
      const selectedChoice = selectedOptions[opt.id];
      if (selectedChoice && typeof selectedChoice === "string" && opt.priceAdjustments) {
        const adjustment = opt.priceAdjustments[selectedChoice] || 0;
        basePrice += adjustment;
      }
    });
    setItemPriceSum(basePrice);
  }, [selectedOptions, item]);

  const handleChoiceSelect = (optionId: string, choice: string) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [optionId]: choice,
    }));
  };

  const handleAddQty = () => setQuantity((q) => q + 1);
  const handleDecQty = () => setQuantity((q) => (q > 1 ? q - 1 : 1));

  const handleAddSubmit = () => {
    // Generate a unique cart id based on selections to differentiate identical items with different customizations
    const customKeys = Object.entries(selectedOptions)
      .map(([k, v]) => `${k}:${v}`)
      .join("|");
    const cartId = `${item.id}-${customKeys}-${customNotes ? hashString(customNotes) : "none"}`;

    const cartItem: CartItem = {
      cartId,
      item,
      customizations: selectedOptions,
      customNotes: customNotes.trim() || undefined,
      quantity,
      totalPrice: itemPriceSum * quantity,
    };

    onAddToCart(cartItem);
    onClose();
  };

  // Quick helper to generate a short distinct hash
  function hashString(str: string): string {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash).toString(36);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-charcoal/40 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        id="item-customizer-modal"
        className="bg-white rounded-3xl overflow-hidden shadow-xl max-w-lg w-full border border-brand-border flex flex-col max-h-[90vh]"
      >
        {/* Banner header image */}
        <div className="relative h-44 overflow-hidden bg-brand-cream shrink-0">
          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-5 pt-12">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-xl font-bold text-white font-sans">{item.name}</h3>
                <h4 className="text-sm font-semibold text-brand-cream font-sans mt-0.5">{item.arabicName}</h4>
              </div>
              <div className="bg-brand-primary text-white font-semibold px-3 py-1 rounded-xl text-sm shadow-md">
                {itemPriceSum} QAR
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            id="close-customizer-btn"
            className="absolute top-4 right-4 bg-black/50 hover:bg-black/70 text-white rounded-full p-1.5 transition cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Customization choices form scroll area */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 font-sans">
          
          {/* Description */}
          <div className="text-brand-muted text-xs leading-relaxed border-b border-brand-border pb-4">
            {item.description}
          </div>

          {/* Customization loops */}
          {item.customizationOptions.map((opt) => (
            <div key={opt.id} className="space-y-2.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-brand-muted">
                {opt.name}
              </label>
              
              <div className="grid grid-cols-2 gap-2.5">
                {opt.choices.map((choice) => {
                  const isSelected = selectedOptions[opt.id] === choice;
                  const priceAdjustment = opt.priceAdjustments ? opt.priceAdjustments[choice] : 0;
                  
                  return (
                    <button
                      key={choice}
                      type="button"
                      id={`choice-${opt.id}-${choice.replace(/\s+/g, "-")}`}
                      onClick={() => handleChoiceSelect(opt.id, choice)}
                      className={`flex items-center justify-between p-3 rounded-xl border text-xs font-semibold text-left transition cursor-pointer ${
                        isSelected
                          ? "bg-brand-cream border-brand-primary text-brand-primary ring-2 ring-brand-primary/10"
                          : "bg-[#FDFCFB] border-brand-border text-brand-charcoal hover:bg-brand-cream"
                      }`}
                    >
                      <span>{choice}</span>
                      {priceAdjustment ? (
                        <span className="text-[10px] bg-brand-cream text-brand-primary px-1.5 py-0.5 rounded-md font-bold shrink-0">
                          +{priceAdjustment} QAR
                        </span>
                      ) : (
                        isSelected && <Check size={14} className="text-brand-primary shrink-0 ml-1" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {/* Customer Barista Note input */}
          <div className="space-y-2">
            <label htmlFor="custom-notes-input" className="block text-xs font-semibold uppercase tracking-wider text-brand-muted">
              Special Barista Notes (Optional)
            </label>
            <textarea
              id="custom-notes-input"
              rows={2}
              maxLength={150}
              placeholder="e.g., extra hot, less cardamom, sweetness splash..."
              value={customNotes}
              onChange={(e) => setCustomNotes(e.target.value)}
              className="w-full text-xs bg-[#FDFCFB] rounded-xl p-3 border border-brand-border focus:outline-none focus:ring-2 focus:ring-brand-primary/20 text-brand-text placeholder-brand-muted"
            />
          </div>

        </div>

        {/* Footer controls: Quantity and Add to Cart action */}
        <div className="p-6 bg-brand-cream border-t border-brand-border shrink-0 flex items-center justify-between gap-4 font-sans">
          
          {/* Quantity stepper */}
          <div className="flex items-center gap-3 border border-brand-border bg-white rounded-xl p-1 shrink-0">
            <button
              onClick={handleDecQty}
              id="dec-qty-btn"
              className="text-brand-muted hover:text-brand-text hover:bg-brand-cream p-1.5 rounded-lg transition cursor-pointer"
            >
              <Minus size={14} />
            </button>
            <span id="qty-indicator" className="text-sm font-bold text-brand-text w-6 text-center select-none">
              {quantity}
            </span>
            <button
              onClick={handleAddQty}
              id="inc-qty-btn"
              className="text-brand-muted hover:text-brand-text hover:bg-brand-cream p-1.5 rounded-lg transition cursor-pointer"
            >
              <Plus size={14} />
            </button>
          </div>

          {/* Submit action */}
          <button
            onClick={handleAddSubmit}
            id="add-to-cart-submit-btn"
            className="flex-1 bg-brand-primary hover:bg-[#634129] text-white font-semibold text-sm rounded-xl py-3 px-4 transition flex items-center justify-between shadow-sm cursor-pointer"
          >
            <span>Add to Basket</span>
            <span className="bg-white/10 px-2.5 py-0.5 rounded-lg text-xs tracking-wide">
              {(itemPriceSum * quantity).toFixed(0)} QAR
            </span>
          </button>

        </div>
      </motion.div>
    </div>
  );
}
