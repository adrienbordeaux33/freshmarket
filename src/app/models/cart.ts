export interface CartItem {
  productId: number | string;
  quantity: number;
}

export interface ShoppingCart {
  id: number | string;
  userId: number | string;
  items: CartItem[];
}
