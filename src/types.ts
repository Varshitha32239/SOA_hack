export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Picking'
  | 'Packing'
  | 'Ready for Dispatch'
  | 'Dispatched'
  | 'Delivered'
  | 'Cancelled'

export type ProductStatus = 'In stock' | 'Low stock' | 'Out of stock'

export interface Order {
  id: string
  customer: string
  email: string
  date: string
  items: number
  total: number
  priority: 'Normal' | 'High' | 'Urgent'
  status: OrderStatus
  delivery: 'Home delivery' | 'Pickup'
}

export interface Product {
  id: string
  sku: string
  name: string
  category: string
  brand: string
  unit: string
  stock: number
  reserved: number
  threshold: number
  price: number
  expiry: string
  location: string
}

export interface Supplier {
  id: string
  name: string
  contact: string
  email: string
  category: string
  rating: number
  leadTime: number
  status: 'Active' | 'Pending'
}

export interface Delivery {
  id: string
  orderId: string
  customer: string
  partner: string
  vehicle: string
  eta: string
  status: 'Preparing' | 'In transit' | 'Delivered' | 'Delayed'
}

export interface TeamMember {
  id: string
  name: string
  email: string
  role: string
  status: 'Active' | 'Inactive'
}

export interface Notice {
  id: string
  title: string
  description: string
  time: string
  type: 'Inventory' | 'Order' | 'Delivery' | 'System'
  read: boolean
}
