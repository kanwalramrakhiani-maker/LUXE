export type Category = "Jewelry" | "Bags & Wallets" | "Watches" | "Eyewear" | "Hair Accessories" | "Phone Accessories" | "Belts & Scarves" | "Seasonal";

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  images: string[];
  rating: number;
  reviewCount: number;
  stock: number;
  discount?: number;
  colors?: string[];
  brand?: string;
  material?: string;
  gender?: "Men" | "Women" | "Unisex";
  occasion?: string;
  createdAt: any;
}

export interface CartItem extends Product {
  quantity: number;
  selectedColor?: string;
}

export type OrderStatus = "Pending" | "Packed" | "Shipped" | "Delivered";

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  totalAmount: number;
  status: OrderStatus;
  shippingAddress: string;
  contactNumber: string;
  paymentMethod: "COD" | "JazzCash" | "Easypaisa" | "Card";
  createdAt: any;
  updatedAt: any;
}

export interface UserProfile {
  uid: string;
  email: string;
  role: "Admin" | "Customer";
  wishlist: string[];
  points: number;
  displayName?: string;
}
