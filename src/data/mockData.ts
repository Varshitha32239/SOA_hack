import type { Delivery, Notice, Order, Product, Supplier, TeamMember } from '../types'

export const initialOrders: Order[] = [
  { id: 'ORD-2841', customer: 'Olivia Martinez', email: 'olivia.m@email.com', date: 'Today, 10:42 AM', items: 8, total: 648, priority: 'High', status: 'Picking', delivery: 'Home delivery' },
  { id: 'ORD-2840', customer: 'Ethan Chen', email: 'ethan.chen@email.com', date: 'Today, 10:18 AM', items: 12, total: 924, priority: 'Normal', status: 'Confirmed', delivery: 'Home delivery' },
  { id: 'ORD-2839', customer: 'Ava Thompson', email: 'ava.t@email.com', date: 'Today, 9:56 AM', items: 5, total: 382, priority: 'Urgent', status: 'Ready for Dispatch', delivery: 'Pickup' },
  { id: 'ORD-2838', customer: 'Noah Williams', email: 'noah.w@email.com', date: 'Today, 9:32 AM', items: 16, total: 1286, priority: 'Normal', status: 'Packing', delivery: 'Home delivery' },
  { id: 'ORD-2837', customer: 'Sophia Patel', email: 'sophia.p@email.com', date: 'Today, 9:10 AM', items: 7, total: 543, priority: 'High', status: 'Dispatched', delivery: 'Home delivery' },
  { id: 'ORD-2836', customer: 'Liam Johnson', email: 'liam.j@email.com', date: 'Today, 8:48 AM', items: 4, total: 275, priority: 'Normal', status: 'Delivered', delivery: 'Pickup' },
  { id: 'ORD-2835', customer: 'Isabella Brown', email: 'isabella.b@email.com', date: 'Today, 8:15 AM', items: 9, total: 769, priority: 'Normal', status: 'Pending', delivery: 'Home delivery' },
]

export const initialProducts: Product[] = [
  { id: '1', sku: 'FR-2048', name: 'Organic Hass Avocado', category: 'Fruits', brand: 'Green Valley', unit: 'each', stock: 18, reserved: 6, threshold: 25, price: 89, expiry: 'Oct 31, 2026', location: 'A-04-12' },
  { id: '2', sku: 'DA-1021', name: 'Whole Milk, 1 L', category: 'Dairy', brand: 'Meadow Fresh', unit: 'carton', stock: 42, reserved: 8, threshold: 20, price: 68, expiry: 'Oct 29, 2026', location: 'C-02-08' },
  { id: '3', sku: 'VG-3092', name: 'Baby Spinach, 200 g', category: 'Vegetables', brand: 'Earthbound', unit: 'pack', stock: 0, reserved: 0, threshold: 15, price: 45, expiry: 'Oct 28, 2026', location: 'A-01-03' },
  { id: '4', sku: 'BK-4010', name: 'Sourdough Country Loaf', category: 'Bakery', brand: 'Daily Crust', unit: 'loaf', stock: 12, reserved: 3, threshold: 10, price: 75, expiry: 'Oct 30, 2026', location: 'B-05-02' },
  { id: '5', sku: 'FR-2088', name: 'Strawberries, 250 g', category: 'Fruits', brand: 'Sunrise Farms', unit: 'pack', stock: 9, reserved: 2, threshold: 18, price: 99, expiry: 'Oct 29, 2026', location: 'A-02-06' },
  { id: '6', sku: 'BV-5134', name: 'Sparkling Water, 8 pk', category: 'Beverages', brand: 'Clear Spring', unit: 'case', stock: 67, reserved: 11, threshold: 24, price: 99, expiry: 'Mar 12, 2027', location: 'D-03-11' },
  { id: '7', sku: 'FR-2102', name: 'Bananas, organic', category: 'Fruits', brand: 'Green Valley', unit: 'bunch', stock: 24, reserved: 4, threshold: 20, price: 42, expiry: 'Oct 30, 2026', location: 'A-04-09' },
  { id: '8', sku: 'FZ-6102', name: 'Sweet Peas, frozen', category: 'Frozen foods', brand: 'Harvest Table', unit: 'bag', stock: 31, reserved: 5, threshold: 12, price: 89, expiry: 'Jan 18, 2027', location: 'E-01-04' },
  { id: '9', sku: 'SN-7018', name: 'Sea Salt Potato Chips', category: 'Snacks', brand: 'Good & Gather', unit: 'bag', stock: 36, reserved: 3, threshold: 12, price: 25, expiry: 'Feb 11, 2027', location: 'D-05-07' },
  { id: '10', sku: 'HH-8110', name: 'Plant-Based Dish Soap', category: 'Household', brand: 'Seventh Grove', unit: 'bottle', stock: 22, reserved: 1, threshold: 8, price: 99, expiry: '', location: 'F-02-09' },
  { id: '11', sku: 'PG-9005', name: 'Organic Penne Pasta', category: 'Packaged groceries', brand: 'Field & Fork', unit: 'box', stock: 48, reserved: 6, threshold: 16, price: 55, expiry: 'Aug 09, 2027', location: 'D-07-12' },
  { id: '12', sku: 'DA-1054', name: 'Greek Yogurt, plain', category: 'Dairy', brand: 'Meadow Fresh', unit: 'tub', stock: 27, reserved: 5, threshold: 14, price: 65, expiry: 'Nov 02, 2026', location: 'C-02-10' },
  { id: '13', sku: 'BV-5201', name: 'Cold Brew Coffee', category: 'Beverages', brand: 'Daybreak Coffee', unit: 'bottle', stock: 19, reserved: 2, threshold: 10, price: 110, expiry: 'Dec 13, 2026', location: 'D-04-02' },
  { id: '14', sku: 'VG-3160', name: 'Heirloom Tomatoes', category: 'Vegetables', brand: 'Sunrise Farms', unit: 'kg', stock: 23, reserved: 4, threshold: 12, price: 59, expiry: 'Oct 30, 2026', location: 'A-03-08' },
  { id: '15', sku: 'FR-2117', name: 'Red Delicious Apples', category: 'Fruits', brand: 'Orchard Lane', unit: 'bag', stock: 45, reserved: 6, threshold: 15, price: 129, expiry: 'Dec 05, 2026', location: 'A-04-04' },
  { id: '16', sku: 'FR-2123', name: 'Navel Oranges', category: 'Fruits', brand: 'Citrus Grove', unit: 'kg', stock: 38, reserved: 4, threshold: 14, price: 89, expiry: 'Dec 03, 2026', location: 'A-03-05' },
  { id: '17', sku: 'FR-2141', name: 'Blueberries, 125 g', category: 'Fruits', brand: 'Sunrise Farms', unit: 'punnet', stock: 22, reserved: 3, threshold: 12, price: 149, expiry: 'Dec 01, 2026', location: 'A-02-09' },
  { id: '18', sku: 'VG-3184', name: 'Rainbow Carrots', category: 'Vegetables', brand: 'Earthbound', unit: 'bunch', stock: 32, reserved: 5, threshold: 12, price: 49, expiry: 'Dec 02, 2026', location: 'A-01-08' },
  { id: '19', sku: 'VG-3205', name: 'Broccoli Crowns', category: 'Vegetables', brand: 'Green Valley', unit: 'each', stock: 26, reserved: 4, threshold: 10, price: 69, expiry: 'Dec 01, 2026', location: 'A-01-11' },
  { id: '20', sku: 'VG-3217', name: 'Red Bell Peppers', category: 'Vegetables', brand: 'Sunrise Farms', unit: 'pack', stock: 29, reserved: 3, threshold: 11, price: 95, expiry: 'Dec 03, 2026', location: 'A-03-10' },
  { id: '21', sku: 'DA-1068', name: 'Mature Cheddar Cheese', category: 'Dairy', brand: 'Meadow Fresh', unit: 'block', stock: 24, reserved: 4, threshold: 10, price: 120, expiry: 'Dec 22, 2026', location: 'C-02-05' },
  { id: '22', sku: 'DA-1082', name: 'Free-Range Eggs, 12 ct', category: 'Dairy', brand: 'Meadow Fresh', unit: 'carton', stock: 31, reserved: 5, threshold: 12, price: 145, expiry: 'Dec 16, 2026', location: 'C-01-03' },
  { id: '23', sku: 'DA-1104', name: 'Salted Butter, 200 g', category: 'Dairy', brand: 'Meadow Fresh', unit: 'pack', stock: 28, reserved: 3, threshold: 11, price: 88, expiry: 'Dec 28, 2026', location: 'C-02-06' },
  { id: '24', sku: 'BK-4028', name: 'Butter Croissants, 4 ct', category: 'Bakery', brand: 'Daily Crust', unit: 'pack', stock: 18, reserved: 2, threshold: 8, price: 135, expiry: 'Dec 02, 2026', location: 'B-05-04' },
  { id: '25', sku: 'BK-4042', name: 'Cinnamon Raisin Bagels, 4 ct', category: 'Bakery', brand: 'Daily Crust', unit: 'pack', stock: 21, reserved: 3, threshold: 9, price: 109, expiry: 'Dec 04, 2026', location: 'B-05-06' },
  { id: '26', sku: 'BK-4057', name: 'Multigrain Sandwich Bread', category: 'Bakery', brand: 'Daily Crust', unit: 'loaf', stock: 25, reserved: 4, threshold: 10, price: 79, expiry: 'Dec 05, 2026', location: 'B-05-08' },
  { id: '27', sku: 'BV-5224', name: 'Fresh Orange Juice, 1 L', category: 'Beverages', brand: 'Citrus Grove', unit: 'bottle', stock: 34, reserved: 5, threshold: 12, price: 115, expiry: 'Dec 14, 2026', location: 'D-04-05' },
  { id: '28', sku: 'BV-5240', name: 'Matcha Green Tea, 12 pk', category: 'Beverages', brand: 'Clear Spring', unit: 'pack', stock: 27, reserved: 3, threshold: 10, price: 129, expiry: 'Apr 18, 2027', location: 'D-03-06' },
  { id: '29', sku: 'BV-5256', name: 'Coconut Water, 1 L', category: 'Beverages', brand: 'Clear Spring', unit: 'bottle', stock: 39, reserved: 6, threshold: 14, price: 89, expiry: 'May 11, 2027', location: 'D-03-08' },
  { id: '30', sku: 'FZ-6124', name: 'Frozen Mixed Berries, 500 g', category: 'Frozen foods', brand: 'Harvest Table', unit: 'bag', stock: 25, reserved: 4, threshold: 10, price: 199, expiry: 'Jun 12, 2027', location: 'E-01-06' },
  { id: '31', sku: 'FZ-6140', name: 'Margherita Pizza', category: 'Frozen foods', brand: 'Harvest Table', unit: 'each', stock: 19, reserved: 2, threshold: 8, price: 249, expiry: 'Jul 08, 2027', location: 'E-02-03' },
  { id: '32', sku: 'FZ-6158', name: 'Vegetable Dumplings, 400 g', category: 'Frozen foods', brand: 'Harvest Table', unit: 'bag', stock: 23, reserved: 3, threshold: 9, price: 179, expiry: 'Aug 21, 2027', location: 'E-02-07' },
  { id: '33', sku: 'SN-7041', name: 'Roasted Almonds, 200 g', category: 'Snacks', brand: 'Good & Gather', unit: 'pouch', stock: 33, reserved: 4, threshold: 12, price: 159, expiry: 'Sep 14, 2027', location: 'D-05-04' },
  { id: '34', sku: 'SN-7063', name: 'Oat & Honey Granola Bars, 6 ct', category: 'Snacks', brand: 'Field & Fork', unit: 'box', stock: 41, reserved: 5, threshold: 14, price: 119, expiry: 'Aug 02, 2027', location: 'D-05-09' },
  { id: '35', sku: 'SN-7080', name: 'Classic Trail Mix, 250 g', category: 'Snacks', brand: 'Good & Gather', unit: 'pouch', stock: 28, reserved: 3, threshold: 10, price: 139, expiry: 'Oct 16, 2027', location: 'D-05-11' },
]

export const initialSuppliers: Supplier[] = [
  { id: 'SUP-01', name: 'Green Valley Produce', contact: 'Maria Santos', email: 'orders@greenvalley.co', category: 'Fresh produce', rating: 4.9, leadTime: 1, status: 'Active' },
  { id: 'SUP-02', name: 'Meadow Fresh Dairy', contact: 'James Wilson', email: 'supply@meadowfresh.co', category: 'Dairy & eggs', rating: 4.7, leadTime: 2, status: 'Active' },
  { id: 'SUP-03', name: 'Daily Crust Bakery', contact: 'Aiden Brooks', email: 'hello@dailycrust.co', category: 'Bakery', rating: 4.6, leadTime: 1, status: 'Active' },
  { id: 'SUP-04', name: 'Northstar Grocery Co.', contact: 'Priya Shah', email: 'procurement@northstar.co', category: 'Packaged goods', rating: 4.3, leadTime: 3, status: 'Pending' },
]

export const initialDeliveries: Delivery[] = [
  { id: 'DEL-9012', orderId: 'ORD-2837', customer: 'Sophia Patel', partner: 'Marcus Reed', vehicle: 'Electric van', eta: '11:25 AM', status: 'In transit' },
  { id: 'DEL-9011', orderId: 'ORD-2839', customer: 'Ava Thompson', partner: 'Store pickup', vehicle: 'Pickup', eta: 'Ready now', status: 'Preparing' },
  { id: 'DEL-9010', orderId: 'ORD-2836', customer: 'Liam Johnson', partner: 'Store pickup', vehicle: 'Pickup', eta: '10:12 AM', status: 'Delivered' },
  { id: 'DEL-9009', orderId: 'ORD-2834', customer: 'Mia Davis', partner: 'Jasmine Cole', vehicle: 'E-bike', eta: '10:05 AM', status: 'Delayed' },
]

export const initialNotices: Notice[] = [
  { id: 'N-1', title: 'Stock running low', description: 'Organic Hass Avocado is below its reorder point (18 left).', time: '5 min ago', type: 'Inventory', read: false },
  { id: 'N-2', title: 'New order received', description: 'Order ORD-2841 from Olivia Martinez is ready to pick.', time: '12 min ago', type: 'Order', read: false },
  { id: 'N-3', title: 'Delivery running late', description: 'DEL-9009 is 15 minutes behind its estimated arrival.', time: '28 min ago', type: 'Delivery', read: false },
  { id: 'N-4', title: 'Expiry date approaching', description: 'Baby Spinach has a best-by date in 2 days.', time: '1 hour ago', type: 'Inventory', read: true },
]

export const initialTeam: TeamMember[] = [
  { id: 'USR-01', name: 'Alex Morgan', email: 'alex@freshflow.com', role: 'Admin', status: 'Active' },
  { id: 'USR-02', name: 'Jordan Lee', email: 'jordan@freshflow.com', role: 'Store Manager', status: 'Active' },
  { id: 'USR-03', name: 'Casey Rivera', email: 'casey@freshflow.com', role: 'Store Manager', status: 'Active' },
  { id: 'USR-04', name: 'Taylor Kim', email: 'taylor@freshflow.com', role: 'User', status: 'Inactive' },
]
