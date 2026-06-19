import React, { useState, useRef, useEffect } from "react";
import { ChatMessage, MenuItem } from "../types";
import { MENU_ITEMS } from "../data";
import { Bot, User, Send, Sparkles, X, Coffee, Plus, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AIBaristaProps {
  onClose: () => void;
  onSelectItemByName: (name: string) => void;
}

export default function AIBarista({ onClose, onSelectItemByName }: AIBaristaProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "wel",
      role: "model",
      text: "Marhaba! 👋 Welcome to Al Maha Coffee Lab in Msheireb Downtown, Doha. I am your premium AI Barista! Ask me anything about our specialty brews, Qatari heritage cardamoms, or let me craft the perfect custom coffee & pastry pairing according to your mood today!\n\nWhat are you craving? (Bal'afiah!)",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestionPrompts = [
    "What goes nicely with our Saffron Milk Cake?",
    "Suggest a refreshing cold brew for Doha summer heat.",
    "Recommend a traditional Qatari breakfast combination.",
    "I need an afternoon focus pickup. What coffee is best?",
  ];

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: "u-" + Date.now(),
      role: "user",
      text: textToSend,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");
    setIsTyping(true);

    try {
      // Build history payload matching Express API expected format
      const historyPayload = messages.map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const response = await fetch("/api/barista/recommend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: textToSend,
          history: historyPayload,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to communicate with recommendation AI");
      }

      const data = await response.json();
      
      setMessages((prev) => [
        ...prev,
        {
          id: "m-" + Date.now(),
          role: "model",
          text: data.text || "I apologize, my milk foaming wand got stuck. Please try again or order our signature Flat White!",
        },
      ]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: "m-err-" + Date.now(),
          role: "model",
          text: "I apologize. My coffee grinders are running warm due to the heat! Please type again or choose from our classic Doha menu options directly.",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // Detect any exact menu items mentioned in response to show rapid 'Add to Basket' inline badges
  const getMentionedItems = (text: string): MenuItem[] => {
    return MENU_ITEMS.filter((item) => {
      const lowerName = item.name.toLowerCase();
      const lowerText = text.toLowerCase();
      return lowerText.includes(lowerName) || lowerText.includes(item.arabicName);
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-end p-4 bg-stone-900/40 backdrop-blur-sm font-sans">
      <div className="absolute inset-0" onClick={onClose} />

      <motion.div
        initial={{ x: "100%", opacity: 0.8 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: "100%", opacity: 0.8 }}
        transition={{ type: "spring", damping: 26, stiffness: 220 }}
        id="ai-barista-drawer"
        className="relative z-10 w-full max-w-lg bg-stone-950 text-stone-100 flex flex-col h-full shadow-2xl border-l border-stone-800 rounded-l-3xl overflow-hidden"
      >
        {/* Banner header inside AI */}
        <div className="p-6 bg-gradient-to-r from-stone-900 to-amber-970/40 border-b border-amber-900/20 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-2xl animate-pulse-slow">
              <Bot size={22} />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white tracking-tight flex items-center gap-1.5 leading-none">
                <span>Al Maha AI Barista</span>
                <span className="text-[9px] bg-amber-500 text-stone-950 font-black px-1.5 py-0.5 rounded-full uppercase tracking-wide">
                  Gemini
                </span>
              </h3>
              <p className="text-[10px] text-stone-400 mt-1 leading-none">Msheireb Coffee Lab Consultant</p>
            </div>
          </div>
          <button
            onClick={onClose}
            id="close-ai-barista-btn"
            className="text-stone-400 hover:text-white p-1.5 hover:bg-stone-800 rounded-lg transition shrink-0 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Chat History Flow Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 scrollbar-thin scrollbar-thumb-stone-800">
          
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 max-w-[85%] ${msg.role === "user" ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                {/* Micro avatar */}
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                  msg.role === "user" 
                    ? "bg-stone-800 border-stone-700 text-stone-200" 
                    : "bg-amber-500/10 border-amber-500/20 text-amber-400"
                }`}>
                  {msg.role === "user" ? <User size={14} /> : <Bot size={14} />}
                </div>

                <div className="space-y-2">
                  <div className={`p-4.5 rounded-2xl text-xs leading-relaxed ${
                    msg.role === "user"
                      ? "bg-amber-500 text-stone-950 font-bold shadow-lg shadow-amber-500/5 rounded-tr-none"
                      : "bg-stone-900 border border-stone-800 text-stone-200 rounded-tl-none whitespace-pre-line"
                  }`}>
                    {msg.text}
                  </div>

                  {/* Inline suggested menu pairings mentions if model replied */}
                  {msg.role === "model" && getMentionedItems(msg.text).length > 0 && (
                    <div className="flex flex-wrap gap-1.5 items-center pl-2">
                      <span className="text-[9px] text-stone-400 uppercase font-bold tracking-wider mr-1">Pairings found:</span>
                      {getMentionedItems(msg.text).map((item) => (
                        <button
                          key={item.id}
                          id={`ai-helper-item-badge-${item.id}`}
                          onClick={() => onSelectItemByName(item.name)}
                          className="flex items-center gap-1 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-550/30 text-amber-300 font-bold text-[10px] px-2.5 py-1 rounded-lg transition shrink-0 cursor-pointer"
                        >
                          <Plus size={10} />
                          <span>Customize {item.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <div className="flex gap-3 max-w-[85%] mr-auto items-center">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                <Bot size={14} />
              </div>
              <div className="p-3.5 rounded-2xl bg-stone-900 border border-stone-800 text-stone-400 text-xs flex items-center gap-1.5">
                <Sparkles size={12} className="animate-spin text-amber-400 shrink-0" />
                <span className="italic leading-none">Barista is grinding beans and choosing recomendation...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Prompts Grid panel */}
        {messages.length === 1 && (
          <div className="p-6 bg-stone-900/40 border-t border-stone-900/60 shrink-0 space-y-2.5">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-stone-400 flex items-center gap-1">
              <HelpCircle size={12} /> Suggestion Questions
            </h4>
            <div className="grid grid-cols-2 gap-2">
              {suggestionPrompts.map((p) => (
                <button
                  key={p}
                  id={`suggested-prompt-${p.length}`}
                  onClick={() => handleSend(p)}
                  className="p-2.5 rounded-xl text-left text-[11px] font-semibold text-stone-300 hover:text-white bg-stone-900 hover:bg-stone-850 hover:border-amber-500/20 border border-stone-800 transition cursor-pointer leading-tight"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Chat input controller */}
        <div className="p-6 bg-stone-900 border-t border-stone-900 shrink-0 flex items-center gap-2">
          <input
            type="text"
            id="ai-barista-chat-input"
            disabled={isTyping}
            placeholder="Suggest a perfect evening saffron treat..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend(inputValue)}
            className="flex-1 bg-stone-950 text-white rounded-xl py-3 px-4 text-xs border border-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-500/30 placeholder-stone-400 transition"
          />
          <button
            onClick={() => handleSend(inputValue)}
            id="ai-send-message-btn"
            disabled={isTyping || !inputValue.trim()}
            className="bg-amber-450 hover:bg-amber-500 disabled:opacity-50 text-stone-950 p-3 rounded-xl transition cursor-pointer font-bold shrink-0 bg-amber-400"
          >
            <Send size={14} />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
