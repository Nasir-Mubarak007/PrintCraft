export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin';
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  colors: string[];
  sizes: string[];
  finishes: string[];
}

export interface DesignElement {
  id: string;
  type: 'image' | 'text';
  url?: string;
  text?: string;
  left: number;
  top: number;
  scaleX: number;
  scaleY: number;
  angle: number;
}

export interface DesignSide {
  elements: DesignElement[];
  canvas_width: number;
  canvas_height: number;
}

export interface DesignState {
  sides: {
    front: DesignSide;
    back: DesignSide;
  };
}

export interface Order {
  id: string;
  userId: string;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'refunded';
  address: string;
  trackingNumber?: string;
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  design: DesignState;
  previewImages: {
    front: string;
    back: string;
  };
  options: {
    color: string;
    size: string;
    finish: string;
  };
}

export interface Analytics {
  revenue: number;
  monthlySales: { month: string; sales: number }[];
  topProducts: { name: string; count: number }[];
}
