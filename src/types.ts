export interface CustomizationOption {
  id: string;
  name: string;
  choices: string[];
  priceAdjustments?: Record<string, number>;
}

export interface MenuItem {
  id: string;
  name: string;
  arabicName: string;
  description: string;
  price: number; // in QAR
  category: "signatures" | "specialty" | "heritage" | "pastries" | "tapas";
  image: string;
  customizationOptions: CustomizationOption[];
  isPopular?: boolean;
}

export interface SelectedCustomizations {
  milk?: string;
  sweetness?: string;
  size?: string;
  extras?: string[];
  [key: string]: string | string[] | undefined;
}

export interface CartItem {
  cartId: string; // unique ID for this cart variation
  item: MenuItem;
  customizations: SelectedCustomizations;
  customNotes?: string;
  quantity: number;
  totalPrice: number; // base * qty + options
}

export type OrderStatus = "Pending" | "Preparing" | "Dispatched" | "Delivered" | "Cancelled";

export interface Order {
  id: string;
  customerName: string;
  mobile: string;
  deliveryArea: string;
  orderMode: "Talabat" | "Pickup";
  cartItems: CartItem[];
  subtotal: number;
  deliveryFee: number;
  talabatCharge: number;
  total: number;
  status: OrderStatus;
  notes?: string;
  createdAt: string;
  talabatDriver?: string;
  talabatTrackingStep: number; // 0 to 4
}

export interface ChatMessage {
  role: "user" | "model";
  text: string;
  id: string;
}
