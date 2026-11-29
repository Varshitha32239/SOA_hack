import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { BrowserRouter, Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import {
  Activity, AlertTriangle, ArrowDown, ArrowDownRight, ArrowRight, ArrowUpRight, BarChart3, Bell,
  Boxes, Building2, CalendarDays, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight,
  CircleHelp, ClipboardList, Clock3, Download, Ellipsis, Eye, EyeOff, Filter, LayoutDashboard,
  Leaf, LogOut, MapPin, Menu, MoreHorizontal, Package, PackageCheck, Plus, Search, Settings,
  Pencil, ShieldCheck, ShoppingBag, ShoppingCart, Sparkles, Trash2, Truck, Users, Warehouse,
  X, Zap,
} from 'lucide-react'
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { initialDeliveries, initialNotices, initialOrders, initialProducts, initialSuppliers, initialTeam } from './data/mockData'
import type { Delivery, Notice, Order, OrderStatus, Product, Supplier, TeamMember } from './types'

type Toast = { id: number; message: string; tone: 'success' | 'error' }
type NavItem = { label: string; path: string; icon: typeof LayoutDashboard }

const navigation: NavItem[] = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { label: 'Orders', path: '/orders', icon: ShoppingCart },
  { label: 'Fulfillment Center', path: '/fulfillment', icon: Zap },
  { label: 'Inventory', path: '/inventory', icon: Package },
  { label: 'Warehouse', path: '/warehouse', icon: Warehouse },
  { label: 'Dispatch & Delivery', path: '/dispatch', icon: Truck },
  { label: 'Suppliers & Procurement', path: '/suppliers', icon: Building2 },
  { label: 'Analytics & Reports', path: '/analytics', icon: BarChart3 },
  { label: 'Notifications', path: '/notifications', icon: Bell },
  { label: 'User Management', path: '/users', icon: Users },
  { label: 'Settings', path: '/settings', icon: Settings },
  { label: 'Logout', path: '/login', icon: LogOut },
]

const orderStages: OrderStatus[] = ['Pending', 'Confirmed', 'Picking', 'Packing', 'Ready for Dispatch', 'Dispatched', 'Delivered']
const categories = ['Fruits', 'Vegetables', 'Dairy', 'Bakery', 'Beverages', 'Frozen foods', 'Snacks', 'Household', 'Packaged groceries']
const roleOptions = ['Admin', 'User', 'Store Manager'] as const
type AppRole = (typeof roleOptions)[number]
const DELIVERY_FREE_THRESHOLD = 499
const DELIVERY_FEE = 30
const PRODUCT_CATALOG_VERSION_KEY = 'freshflow-products-catalog-version'
const PRODUCT_CATALOG_VERSION = '2'
const chartOrders = [
  { time: '8 AM', orders: 18, lastWeek: 14 }, { time: '9 AM', orders: 32, lastWeek: 24 },
  { time: '10 AM', orders: 27, lastWeek: 31 }, { time: '11 AM', orders: 48, lastWeek: 35 },
  { time: '12 PM', orders: 39, lastWeek: 30 }, { time: '1 PM', orders: 58, lastWeek: 45 },
  { time: '2 PM', orders: 46, lastWeek: 38 }, { time: '3 PM', orders: 64, lastWeek: 48 },
]
const fulfillmentMix = [
  { name: 'Delivered', value: 42, color: '#1d7858' }, { name: 'In progress', value: 28, color: '#82c6a5' },
  { name: 'Pending', value: 18, color: '#f0b968' }, { name: 'Exceptions', value: 12, color: '#e6958c' },
]
const weeklyRevenue = [
  { day: 'Mon', revenue: 4380 }, { day: 'Tue', revenue: 5210 }, { day: 'Wed', revenue: 4890 },
  { day: 'Thu', revenue: 6120 }, { day: 'Fri', revenue: 7380 }, { day: 'Sat', revenue: 6940 }, { day: 'Sun', revenue: 5820 },
]
const money = (value: number) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value)
const AUTH_ROLE_KEY = 'freshflow-auth-role'
function migrateProductCatalog(products: Product[]): Product[] {
  if (localStorage.getItem(PRODUCT_CATALOG_VERSION_KEY) === PRODUCT_CATALOG_VERSION) return products
  const existingIds = new Set(products.map((product) => product.id))
  const updatedProducts = [...products, ...initialProducts.filter((product) => !existingIds.has(product.id))]
  return updatedProducts
}

function getAuthRole(): AppRole | null {
  const savedRole = localStorage.getItem(AUTH_ROLE_KEY)
  return roleOptions.includes(savedRole as AppRole) ? savedRole as AppRole : null
}

function useStoredState<T>(key: string, initialValue: T, migrate?: (value: T) => T) {
  const [value, setValue] = useState<T>(() => {
    const saved = localStorage.getItem(key)
    if (!saved) return migrate ? migrate(initialValue) : initialValue
    try {
      const parsed = JSON.parse(saved) as T
      return migrate ? migrate(parsed) : parsed
    } catch (error) {
      console.error(`Could not read saved ${key} demo data.`, error)
      return initialValue
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error(`Could not save ${key} demo data to this browser.`, error)
    }
  }, [key, value])
  return [value, setValue] as const
}

function App() {
  const [orders, setOrders] = useStoredState<Order[]>('freshflow-orders-v3', initialOrders)
  const [products, setProducts] = useStoredState<Product[]>('freshflow-products-v4', initialProducts, migrateProductCatalog)
  useEffect(() => {
    try {
      localStorage.setItem(PRODUCT_CATALOG_VERSION_KEY, PRODUCT_CATALOG_VERSION)
    } catch (error) {
      console.error('Could not save the product catalog version in this browser.', error)
    }
  }, [products])
  const [suppliers, setSuppliers] = useStoredState<Supplier[]>('freshflow-suppliers', initialSuppliers)
  const [deliveries, setDeliveries] = useStoredState<Delivery[]>('freshflow-deliveries-v3', initialDeliveries)
  const [cart, setCart] = useStoredState<Record<string, number>>('freshflow-cart-v3', {})
  const [notices, setNotices] = useStoredState<Notice[]>('freshflow-notices', initialNotices)
  const [team, setTeam] = useStoredState<TeamMember[]>('freshflow-team-v2', initialTeam)
  const [favorites, setFavorites] = useStoredState<string[]>('freshflow-favorites-v3', [])
  const [toasts, setToasts] = useState<Toast[]>([])
  const [collapsed, setCollapsed] = useState(false)

  const notify = (message: string, tone: Toast['tone'] = 'success') => {
    const id = Date.now()
    setToasts((current) => [...current, { id, message, tone }])
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 3200)
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RoleHomeRedirect />} />
        <Route path="/login" element={<LoginPage onSuccess={(role) => { localStorage.setItem(AUTH_ROLE_KEY, role); notify(`Signed in as ${role}.`); return role === 'Admin' ? '/admin' : role === 'Store Manager' ? '/store-manager' : '/shop' }} />} />
        <Route path="/shop" element={<RequireRole allowed={['User']}><StorefrontPage products={products} setProducts={setProducts} orders={orders} setOrders={setOrders} deliveries={deliveries} setDeliveries={setDeliveries} cart={cart} setCart={setCart} favorites={favorites} setFavorites={setFavorites} notify={notify} /></RequireRole>} />
        <Route path="/store-manager" element={<RequireRole allowed={['Store Manager']}><StoreManagerPage products={products} orders={orders} setOrders={setOrders} notify={notify} /></RequireRole>} />
        <Route element={<AppShell collapsed={collapsed} onToggleSidebar={() => setCollapsed(!collapsed)} unreadCount={notices.filter((item) => !item.read).length} />}>
          <Route path="/admin" element={<RequireRole allowed={['Admin']}><DashboardPage orders={orders} products={products} /></RequireRole>} />
          <Route path="/orders" element={<RequireRole allowed={['Admin', 'Store Manager']}><OrdersPage orders={orders} setOrders={setOrders} notify={notify} /></RequireRole>} />
          <Route path="/fulfillment" element={<RequireRole allowed={['Admin', 'Store Manager']}><FulfillmentPage orders={orders} setOrders={setOrders} notify={notify} /></RequireRole>} />
          <Route path="/inventory" element={<RequireRole allowed={['Admin', 'Store Manager']}><InventoryPage products={products} setProducts={setProducts} notify={notify} /></RequireRole>} />
          <Route path="/warehouse" element={<RequireRole allowed={['Admin']}><WarehousePage products={products} /></RequireRole>} />
          <Route path="/dispatch" element={<RequireRole allowed={['Admin']}><DispatchPage deliveries={deliveries} setDeliveries={setDeliveries} notify={notify} /></RequireRole>} />
          <Route path="/suppliers" element={<RequireRole allowed={['Admin', 'Store Manager']}><SuppliersPage suppliers={suppliers} setSuppliers={setSuppliers} notify={notify} /></RequireRole>} />
          <Route path="/analytics" element={<RequireRole allowed={['Admin']}><AnalyticsPage orders={orders} products={products} /></RequireRole>} />
          <Route path="/notifications" element={<RequireRole allowed={['Admin']}><NotificationsPage notices={notices} setNotices={setNotices} notify={notify} /></RequireRole>} />
          <Route path="/users" element={<RequireRole allowed={['Admin']}><UsersPage team={team} setTeam={setTeam} notify={notify} /></RequireRole>} />
          <Route path="/settings" element={<RequireRole allowed={['Admin']}><SettingsPage notify={notify} /></RequireRole>} />
        </Route>
        <Route path="*" element={<Navigate to="/shop" replace />} />
      </Routes>
      <div className="toast-stack" aria-live="polite">
        {toasts.map((toast) => <div className={`toast ${toast.tone}`} key={toast.id}><CheckCircle2 size={17} />{toast.message}<button aria-label="Dismiss notification" onClick={() => setToasts((items) => items.filter((item) => item.id !== toast.id))}><X size={15} /></button></div>)}
      </div>
    </BrowserRouter>
  )
}

function RoleHomeRedirect() {
  const role = getAuthRole()
  return <Navigate to={role === 'Admin' ? '/admin' : role === 'Store Manager' ? '/store-manager' : role === 'User' ? '/shop' : '/login'} replace />
}

function RequireRole({ allowed, children }: { allowed: AppRole[]; children: ReactNode }) {
  const location = useLocation()
  const role = getAuthRole()
  if (role && allowed.includes(role)) return children
  const requestedRole: AppRole = location.pathname === '/shop' ? 'User' : location.pathname === '/store-manager' ? 'Store Manager' : 'Admin'
  return <Navigate to={`/login?role=${encodeURIComponent(requestedRole)}`} replace />
}

function AppShell({ collapsed, onToggleSidebar, unreadCount }: { collapsed: boolean; onToggleSidebar: () => void; unreadCount: number }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [globalQuery, setGlobalQuery] = useState('')
  const activeRole = getAuthRole() ?? 'Admin'
  const active = navigation.find((item) => item.path === location.pathname)?.label ?? 'Dashboard'
  const visibleNavigation = activeRole === 'Admin'
    ? navigation
    : navigation.filter((item) => ['/admin', '/orders', '/fulfillment', '/inventory', '/suppliers', '/login'].includes(item.path))
  const workspaceNavigation = activeRole === 'Store Manager'
    ? [{ label: 'Dashboard', path: '/store-manager', icon: LayoutDashboard }, ...visibleNavigation.filter((item) => ['/orders', '/fulfillment', '/inventory', '/suppliers'].includes(item.path))]
    : visibleNavigation.filter((item) => ['/admin', '/orders', '/fulfillment', '/inventory', '/warehouse', '/dispatch', '/suppliers'].includes(item.path))
  const insightsNavigation = visibleNavigation.filter((item) => ['/analytics', '/notifications', '/users', '/settings', '/login'].includes(item.path))
  return (
    <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      {mobileOpen && <button className="mobile-sidebar-backdrop" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside className="sidebar">
        <Link className="brand" to="/" aria-label="Freshflow home">
          <span className="brand-mark"><Leaf size={21} fill="currentColor" /></span>
          {!collapsed && <span className="brand-copy"><strong>freshflow</strong><small>GROCERY OPERATIONS</small></span>}
        </Link>
        <button className="collapse-toggle" onClick={onToggleSidebar} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>{collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}</button>
        <div className="nav-section">WORKSPACE</div>
        <nav className="side-nav">
          {workspaceNavigation.map((item) => <SidebarLink key={item.path} item={item} collapsed={collapsed} onNavigate={() => setMobileOpen(false)} />)}
        </nav>
        <div className="nav-section nav-section-spaced">INSIGHTS & ADMIN</div>
        <nav className="side-nav">
          {insightsNavigation.map((item) => <SidebarLink key={item.path} item={item} collapsed={collapsed} badge={item.path === '/notifications' ? unreadCount : undefined} onNavigate={() => setMobileOpen(false)} />)}
        </nav>
        {!collapsed && <div className="sidebar-bottom">
          <div className="help-card"><span className="help-icon"><CircleHelp size={17} /></span><strong>Need a hand?</strong><p>Visit our help center for quick answers.</p><button>Open help center <ArrowRight size={13} /></button></div>
          <div className="workspace-user"><span className="avatar">{activeRole === 'Store Manager' ? 'TK' : 'AM'}</span><span className="user-copy"><strong>{activeRole === 'Store Manager' ? 'Taylor Kim' : 'Alex Morgan'}</strong><small>{activeRole === 'Store Manager' ? 'Store manager' : 'Operations admin'}</small></span><MoreHorizontal size={17} /></div>
        </div>}
      </aside>
      <div className="main-column">
        <header className="topbar">
          <div className="breadcrumb"><button className="mobile-menu" aria-label="Open menu" onClick={() => setMobileOpen(true)}><Menu size={19} /></button><span>Workspace</span><ChevronRight size={14} /><strong>{active}</strong></div>
          <div className="topbar-actions">
            <label className="global-search"><Search size={16} /><input value={globalQuery} onChange={(event) => setGlobalQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && globalQuery.trim()) navigate(`/orders?search=${encodeURIComponent(globalQuery.trim())}`) }} placeholder="Search anything..." aria-label="Search anything" /><kbd>⌘ K</kbd></label>
            <span className="topbar-divider" />
            <span className="today-date"><CalendarDays size={15} /> Tue, Oct 27</span>
            <Link to="/notifications" className="icon-button notification-button" aria-label={`${unreadCount} unread notifications`}><Bell size={18} />{unreadCount > 0 && <span className="notification-dot" />}</Link>
            <RoleSwitcher activeRole={activeRole} />
          </div>
        </header>
        <main className="page-content"><Outlet /></main>
        <footer className="app-footer"><span>© 2026 Freshflow Operations</span><span><span className="live-dot" /> Demo environment · Changes saved locally in this browser</span></footer>
      </div>
    </div>
  )
}

function SidebarLink({ item, collapsed, badge, onNavigate }: { item: NavItem; collapsed: boolean; badge?: number; onNavigate?: () => void }) {
  const Icon = item.icon
  return <NavLink to={item.path} end={item.path === '/admin'} title={collapsed ? item.label : undefined} onClick={() => { if (item.path === '/login') localStorage.removeItem(AUTH_ROLE_KEY); onNavigate?.() }} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
    <Icon size={18} strokeWidth={1.8} /><span>{item.label}</span>{badge ? <b className="nav-badge">{badge}</b> : null}
  </NavLink>
}

function RoleSwitcher({ activeRole }: { activeRole: AppRole }) {
  const navigate = useNavigate()
  return <label className="role-switcher"><Users size={14} /><select aria-label="Switch demo role" value={activeRole} onChange={(event) => {
    const role = event.target.value as AppRole
    navigate(`/login?role=${encodeURIComponent(role)}`)
  }}>{roleOptions.map((role) => <option key={role}>{role}</option>)}</select></label>
}

function PageHeading({ eyebrow, title, description, actions }: { eyebrow?: string; title: string; description?: string; actions?: ReactNode }) {
  return <div className="page-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{description && <p>{description}</p>}</div>{actions && <div className="heading-actions">{actions}</div>}</div>
}

function StatCard({ title, value, change, icon: Icon, tone = 'green', detail }: { title: string; value: string; change?: string; icon: typeof ShoppingBag; tone?: string; detail?: string }) {
  return <div className="stat-card"><div className="stat-top"><span>{title}</span><span className={`stat-icon ${tone}`}><Icon size={17} /></span></div><div className="stat-value">{value}</div><div className="stat-foot">{change && <span className={`trend ${change.startsWith('-') ? 'down' : ''}`}>{change.startsWith('-') ? <ArrowDownRight size={13} /> : <ArrowUpRight size={13} />}{change}</span>}<span>{detail}</span></div></div>
}

function Panel({ title, subtitle, action, children, className = '' }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`}><div className="panel-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>{children}</section>
}

function Badge({ children, tone }: { children: string; tone?: string }) {
  const style = tone ?? children.toLowerCase().replaceAll(' ', '-').replaceAll('&', 'and')
  return <span className={`badge ${style}`}>{children}</span>
}

function Button({ children, variant = 'secondary', className = '', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'secondary' | 'quiet' | 'danger' }) {
  return <button className={`button ${variant} ${className}`} {...props}>{children}</button>
}

function Modal({ title, description, onClose, children, size = 'normal' }: { title: string; description?: string; onClose: () => void; children: ReactNode; size?: 'normal' | 'wide' }) {
  return <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className={`modal ${size}`} role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="modal-heading"><div><h2 id="modal-title">{title}</h2>{description && <p>{description}</p>}</div><button className="icon-button" aria-label="Close dialog" onClick={onClose}><X size={18} /></button></div>{children}</section></div>
}

function EmptyState({ title, text }: { title: string; text: string }) {
  return <div className="empty-state"><span><Package size={22} /></span><strong>{title}</strong><p>{text}</p></div>
}

function DashboardPage({ orders, products }: { orders: Order[]; products: Product[] }) {
  const navigate = useNavigate()
  const lowStock = products.filter((product) => product.stock <= product.threshold)
  return <div className="page">
    <PageHeading eyebrow="TUESDAY, OCTOBER 27, 2026" title="Good morning, Alex" description="Here’s what’s happening across your grocery operations today." actions={<><Button onClick={() => navigate('/orders?create=1')}><Plus size={16} /> Create order</Button><Button variant="primary" onClick={() => navigate('/inventory?create=1')}><Package size={16} /> Add product</Button><Button className="dashboard-fulfillment-link" onClick={() => navigate('/fulfillment')}><Zap size={15} /> Fulfillment queue</Button></>} />
    <div className="sample-banner"><Sparkles size={16} /><span><strong>Sample data</strong> — explore Freshflow using realistic demo operations. Your changes stay in this browser.</span><button aria-label="Dismiss sample data notice"><X size={15} /></button></div>
    <div className="stats-grid">
      <StatCard title="Orders today" value="248" change="+12.8%" detail="vs. yesterday" icon={ShoppingBag} />
      <StatCard title="Awaiting fulfillment" value="36" change="+4.2%" detail="across all locations" icon={ClipboardList} tone="amber" />
      <StatCard title="Ready for dispatch" value="18" change="-2.1%" detail="6 due in the next hour" icon={PackageCheck} tone="blue" />
      <StatCard title="Completed deliveries" value="194" change="+8.4%" detail="78% of today's orders" icon={Truck} tone="violet" />
    </div>
    <div className="dashboard-grid">
      <Panel title="Order volume" subtitle="Hourly orders · Tuesday, Oct 27" className="order-chart-panel" action={<select className="select compact" aria-label="Select period"><option>Today</option><option>This week</option><option>This month</option></select>}>
        <div className="chart-legend"><span><i className="legend-dot green" />This week</span><span><i className="legend-dot pale" />Last week</span></div>
        <div className="chart-area"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartOrders} margin={{ top: 8, right: 12, left: -22, bottom: 0 }}><defs><linearGradient id="ordersFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2c8a67" stopOpacity={0.18} /><stop offset="95%" stopColor="#2c8a67" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#eef1ef" vertical={false} /><XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fill: '#8a958e', fontSize: 11 }} dy={10} /><YAxis tickLine={false} axisLine={false} tick={{ fill: '#8a958e', fontSize: 11 }} /><Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e8ede9', boxShadow: '0 8px 22px #172a2014' }} /><Area type="monotone" dataKey="lastWeek" stroke="#bfd8cb" strokeWidth={2} fill="transparent" strokeDasharray="4 4" /><Area type="monotone" dataKey="orders" stroke="#20835e" strokeWidth={2.5} fill="url(#ordersFill)" /></AreaChart></ResponsiveContainer></div>
      </Panel>
      <Panel title="Fulfillment status" subtitle="248 orders placed today" action={<button className="more-button" aria-label="More fulfillment options"><Ellipsis size={19} /></button>}>
        <div className="donut-wrap"><div className="donut-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={fulfillmentMix} dataKey="value" nameKey="name" innerRadius={56} outerRadius={76} paddingAngle={4} stroke="none">{fulfillmentMix.map((item) => <Cell key={item.name} fill={item.color} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer><div className="donut-center"><strong>248</strong><small>orders</small></div></div><div className="donut-legend">{fulfillmentMix.map((item) => <div key={item.name}><span><i className="legend-dot" style={{ backgroundColor: item.color }} />{item.name}</span><strong>{item.value}%</strong></div>)}</div></div>
      </Panel>
      <Panel title="Recent orders" subtitle="Latest customer orders" className="recent-orders" action={<Link className="text-link" to="/orders">View all <ArrowRight size={14} /></Link>}>
        <OrderTable orders={orders.slice(0, 5)} compact />
      </Panel>
      <Panel title="Inventory alerts" subtitle={`${lowStock.length} products need attention`} action={<Link className="text-link" to="/inventory">View inventory <ArrowRight size={14} /></Link>}>
        <div className="alert-list">{lowStock.length === 0 ? <EmptyState title="All products stocked" text="No reorder alerts right now." /> : lowStock.slice(0, 4).map((product) => <div className="alert-row" key={product.id}><span className="product-glyph">{product.category === 'Fruits' ? '🥑' : product.category === 'Vegetables' ? '🥬' : '🥛'}</span><span className="alert-product"><strong>{product.name}</strong><small>{product.sku} · {product.location}</small></span><span className="stock-remaining"><strong>{product.stock}</strong><small>left</small></span><Badge tone={product.stock === 0 ? 'out-of-stock' : 'low-stock'}>{product.stock === 0 ? 'Out of stock' : 'Low stock'}</Badge></div>)}</div>
      </Panel>
      <Panel title="Warehouse activity" subtitle="Live activity across your locations" className="activity-panel">
        <div className="activity-list"><ActivityRow initials="JL" name="Jordan Lee" action="completed picking" target="ORD-2839" time="2 min ago" color="mint" /><ActivityRow initials="CR" name="Casey Rivera" action="received a delivery from" target="Green Valley Produce" time="14 min ago" color="peach" /><ActivityRow initials="TM" name="Taylor Kim" action="moved 12 units to" target="Zone A · Produce" time="26 min ago" color="lavender" /></div>
      </Panel>
      <Panel title="Today’s performance" subtitle="Operational health at a glance" className="performance-panel">
        <div className="performance-items"><PerformanceItem title="Avg. fulfillment time" value="18m 42s" percent={74} color="green" /><PerformanceItem title="Picking accuracy" value="99.2%" percent={99} color="green" /><PerformanceItem title="On-time delivery" value="96.8%" percent={97} color="amber" /></div>
      </Panel>
    </div>
  </div>
}

function ActivityRow({ initials, name, action, target, time, color }: { initials: string; name: string; action: string; target: string; time: string; color: string }) {
  return <div className="activity-row"><span className={`mini-avatar ${color}`}>{initials}</span><p><strong>{name}</strong> {action} <b>{target}</b><small>{time}</small></p></div>
}

function PerformanceItem({ title, value, percent, color }: { title: string; value: string; percent: number; color: string }) {
  return <div className="performance-item"><div><span>{title}</span><strong>{value}</strong></div><div className="progress-track"><span className={color} style={{ width: `${percent}%` }} /></div></div>
}

function OrderTable({ orders, compact = false, onSelect }: { orders: Order[]; compact?: boolean; onSelect?: (order: Order) => void }) {
  return <div className="table-scroll"><table className={compact ? 'compact-table' : ''}><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>ITEMS</th><th>TOTAL</th><th>STATUS</th>{!compact && <th>PRIORITY</th>}<th></th></tr></thead><tbody>{orders.map((order) => <tr key={order.id} onClick={() => onSelect?.(order)} className={onSelect ? 'clickable-row' : ''}><td><strong className="mono">{order.id}</strong></td><td><span className="customer-cell"><span className="customer-avatar">{order.customer.split(' ').map((part) => part[0]).join('')}</span><span><strong>{order.customer}</strong><small>{order.date}</small></span></span></td><td>{order.items} items</td><td><strong>{money(order.total)}</strong></td><td><Badge>{order.status}</Badge></td>{!compact && <td><Badge tone={order.priority.toLowerCase()}>{order.priority}</Badge></td>}<td><button className="row-menu" aria-label={`More options for ${order.id}`}><MoreHorizontal size={18} /></button></td></tr>)}</tbody></table>{orders.length === 0 && <EmptyState title="No orders found" text="Try changing your search or filters." />}</div>
}

function OrdersPage({ orders, setOrders, notify }: { orders: Order[]; setOrders: (value: Order[] | ((current: Order[]) => Order[])) => void; notify: (message: string, tone?: Toast['tone']) => void }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('search') ?? '')
  const [status, setStatus] = useState('All statuses')
  const [modal, setModal] = useState(() => searchParams.get('create') === '1')
  const [selected, setSelected] = useState<Order | null>(null)
  const [editingSelected, setEditingSelected] = useState(false)
  const [sortBy, setSortBy] = useState('Newest')
  const [page, setPage] = useState(1)
  const orderEditForm = useForm<{ customer: string; email: string; items: number; total: number; priority: Order['priority']; delivery: Order['delivery'] }>()
  useEffect(() => {
    if (searchParams.get('create') === '1') {
      searchParams.delete('create')
      setSearchParams(searchParams, { replace: true })
    }
  }, [searchParams, setSearchParams])
  const filtered = orders.filter((order) => `${order.id} ${order.customer}`.toLowerCase().includes(query.toLowerCase()) && (status === 'All statuses' || order.status === status))
  const sorted = [...filtered].sort((a, b) => sortBy === 'Amount: high to low' ? b.total - a.total : sortBy === 'Customer: A to Z' ? a.customer.localeCompare(b.customer) : b.id.localeCompare(a.id))
  const pageSize = 7
  const visibleOrders = sorted.slice((page - 1) * pageSize, page * pageSize)
  const createOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const customer = String(data.get('customer')).trim()
    if (!customer) return
    const latestOrderNumber = Math.max(2841, ...orders.map((order) => Number(order.id.replace('ORD-', '')) || 0))
    const newOrder: Order = { id: `ORD-${latestOrderNumber + 1}`, customer, email: String(data.get('email')), date: 'Just now', items: Number(data.get('items')) || 1, total: Number(data.get('total')) || 0, priority: 'Normal', status: 'Pending', delivery: 'Home delivery' }
    setOrders((current) => [newOrder, ...current])
    setModal(false)
    notify(`Order ${newOrder.id} created successfully.`)
  }
  const changeStatus = (next: OrderStatus) => {
    if (!selected) return
    setOrders((current) => current.map((item) => item.id === selected.id ? { ...item, status: next } : item))
    setSelected({ ...selected, status: next })
    notify(`${selected.id} updated to ${next}.`)
  }
  const openOrderEditor = () => {
    if (!selected) return
    orderEditForm.reset({ customer: selected.customer, email: selected.email, items: selected.items, total: selected.total, priority: selected.priority, delivery: selected.delivery })
    setEditingSelected(true)
  }
  const saveOrderEdit = orderEditForm.handleSubmit((values) => {
    if (!selected) return
    const updated = { ...selected, ...values }
    setOrders((current) => current.map((item) => item.id === selected.id ? updated : item))
    setSelected(updated)
    setEditingSelected(false)
    notify(`${selected.id} details updated.`)
  })
  return <div className="page">
    <PageHeading eyebrow="ORDER MANAGEMENT" title="Orders" description="Track, manage, and fulfill customer orders across your locations." actions={<Button variant="primary" onClick={() => setModal(true)}><Plus size={16} /> Create order</Button>} />
    <div className="stats-grid compact-stats"><StatCard title="All orders today" value="248" change="+12.8%" detail="vs. yesterday" icon={ShoppingBag} /><StatCard title="Pending" value={orders.filter((item) => item.status === 'Pending').length.toString()} detail="need confirmation" icon={Clock3} tone="amber" /><StatCard title="In fulfillment" value={orders.filter((item) => ['Picking', 'Packing'].includes(item.status)).length.toString()} detail="being prepared" icon={Boxes} tone="blue" /><StatCard title="Completed" value={orders.filter((item) => item.status === 'Delivered').length.toString()} detail="delivered today" icon={CheckCircle2} tone="violet" /></div>
    <Panel title="All orders" subtitle={`${filtered.length} orders shown`} action={<Button onClick={() => downloadCsv('freshflow-orders.csv', orders)}><Download size={15} /> Export CSV</Button>}>
      <div className="table-toolbar"><label className="table-search"><Search size={16} /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder="Search orders or customers..." /></label><select className="select" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1) }}><option>All statuses</option>{orderStages.map((stage) => <option key={stage}>{stage}</option>)}</select><select className="select" aria-label="Sort orders" value={sortBy} onChange={(event) => setSortBy(event.target.value)}><option>Newest</option><option>Amount: high to low</option><option>Customer: A to Z</option></select></div>
      <OrderTable orders={visibleOrders} onSelect={setSelected} />
      <TablePagination page={page} pageSize={pageSize} onPageChange={setPage} shown={visibleOrders.length} total={filtered.length} />
    </Panel>
    {modal && <Modal title="Create a new order" description="Add a customer order to the fulfillment queue." onClose={() => setModal(false)}><form className="form-grid" onSubmit={createOrder}><label>Customer name<input name="customer" required placeholder="e.g. Maya Chen" /></label><label>Email address<input name="email" type="email" required placeholder="maya@email.com" /></label><label>Number of items<input name="items" type="number" min="1" defaultValue="3" /></label><label>Order total ($)<input name="total" type="number" min="0" step="0.01" placeholder="42.50" /></label><div className="form-actions"><Button type="button" onClick={() => setModal(false)}>Cancel</Button><Button variant="primary" type="submit"><Plus size={15} /> Create order</Button></div></form></Modal>}
    {selected && <Modal title={`Order ${selected.id}`} description={`Placed ${selected.date} · ${selected.customer}`} onClose={() => { setSelected(null); setEditingSelected(false) }}>
      {editingSelected ? <form className="form-grid" onSubmit={saveOrderEdit}>
        <label>Customer name<input {...orderEditForm.register('customer', { required: true })} /></label>
        <label>Email address<input type="email" {...orderEditForm.register('email', { required: true })} /></label>
        <label>Number of items<input type="number" min="1" {...orderEditForm.register('items', { valueAsNumber: true, min: 1 })} /></label>
        <label>Order total ($)<input type="number" min="0" step="0.01" {...orderEditForm.register('total', { valueAsNumber: true, min: 0 })} /></label>
        <label>Priority<select {...orderEditForm.register('priority')}><option>Normal</option><option>High</option><option>Urgent</option></select></label>
        <label>Delivery method<select {...orderEditForm.register('delivery')}><option>Home delivery</option><option>Pickup</option></select></label>
        <div className="form-actions"><Button type="button" onClick={() => setEditingSelected(false)}>Back</Button><Button variant="primary" type="submit">Save changes</Button></div>
      </form> : <>
        <div className="detail-summary"><div><span>Order total</span><strong>{money(selected.total)}</strong></div><div><span>Items</span><strong>{selected.items} items</strong></div><div><span>Delivery</span><strong>{selected.delivery}</strong></div></div>
        <div className="detail-section"><h3>Fulfillment timeline</h3><div className="timeline">{orderStages.slice(0, 5).map((stage, index) => <div className={`timeline-step ${orderStages.indexOf(selected.status) >= index ? 'complete' : ''}`} key={stage}><span>{orderStages.indexOf(selected.status) >= index ? <Check size={12} /> : index + 1}</span><div><strong>{stage}</strong><small>{orderStages.indexOf(selected.status) >= index ? 'Completed' : 'Waiting'}</small></div></div>)}</div></div>
        <label className="field-label">Update order status<select className="select full-width" value={selected.status} onChange={(event) => changeStatus(event.target.value as OrderStatus)}>{[...orderStages, 'Cancelled'].map((stage) => <option key={stage}>{stage}</option>)}</select></label>
        <div className="form-actions"><Button onClick={openOrderEditor}><Pencil size={14} /> Edit details</Button><Button variant="danger" onClick={() => { if (window.confirm(`Cancel ${selected.id}?`)) { changeStatus('Cancelled'); setSelected(null) } }}>Cancel order</Button><Button variant="primary" onClick={() => setSelected(null)}>Done</Button></div>
      </>}
    </Modal>}
  </div>
}

function TablePagination({ page = 1, pageSize = 7, onPageChange = () => undefined, shown, total }: { page?: number; pageSize?: number; onPageChange?: (page: number) => void; shown: number; total: number }) {
  const pages = Math.max(1, Math.ceil(total / pageSize))
  const start = total ? (page - 1) * pageSize + 1 : 0
  return <div className="table-pagination"><span>Showing <strong>{start}–{start + shown - (shown ? 1 : 0)}</strong> of <strong>{total}</strong> results</span><div><button aria-label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)}><ChevronLeft size={16} /></button><button className="current-page">{page} / {pages}</button><button aria-label="Next page" disabled={page >= pages} onClick={() => onPageChange(page + 1)}><ChevronRight size={16} /></button></div></div>
}

function InventoryPage({ products, setProducts, notify }: { products: Product[]; setProducts: (value: Product[] | ((current: Product[]) => Product[])) => void; notify: (message: string, tone?: Toast['tone']) => void }) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState(searchParams.get('search') ?? '')
  const [category, setCategory] = useState('All categories')
  const [showForm, setShowForm] = useState(() => searchParams.get('create') === '1')
  const [adjusting, setAdjusting] = useState<Product | null>(null)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [sortBy, setSortBy] = useState('Product: A to Z')
  const [page, setPage] = useState(1)
  useEffect(() => {
    if (searchParams.get('create') === '1') {
      searchParams.delete('create')
      setSearchParams(searchParams, { replace: true })
    }
  }, [searchParams, setSearchParams])
  const filtered = products.filter((product) => `${product.name} ${product.sku}`.toLowerCase().includes(query.toLowerCase()) && (category === 'All categories' || product.category === category))
  const sorted = [...filtered].sort((a, b) => sortBy === 'Stock: low to high' ? a.stock - b.stock : sortBy === 'Price: high to low' ? b.price - a.price : a.name.localeCompare(b.name))
  const pageSize = 7
  const visibleProducts = sorted.slice((page - 1) * pageSize, page * pageSize)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Omit<Product, 'id'>>({ defaultValues: { stock: 0, reserved: 0, threshold: 10, price: 0 } })
  const addProduct = handleSubmit((values) => {
    const productFields = { ...values, stock: Number(values.stock), reserved: Number(values.reserved), threshold: Number(values.threshold), price: Number(values.price) }
    if (editingProduct) {
      setProducts((current) => current.map((item) => item.id === editingProduct.id ? { ...item, ...productFields } : item))
      notify(`${productFields.name} updated.`)
    } else {
      setProducts((current) => [{ ...productFields, id: `new-${productFields.sku}` }, ...current])
      notify(`${productFields.name} added to inventory.`)
    }
    reset()
    setEditingProduct(null)
    setShowForm(false)
  })
  const openProductEditor = (product: Product) => {
    setEditingProduct(product)
    reset({ name: product.name, sku: product.sku, category: product.category, brand: product.brand, unit: product.unit, stock: product.stock, reserved: product.reserved, threshold: product.threshold, price: product.price, expiry: product.expiry, location: product.location })
    setShowForm(true)
  }
  const adjustStock = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!adjusting) return
    const amount = Number(new FormData(event.currentTarget).get('amount'))
    if (!Number.isFinite(amount) || adjusting.stock + amount < 0) { notify('Stock adjustment must leave inventory at zero or above.', 'error'); return }
    setProducts((current) => current.map((item) => item.id === adjusting.id ? { ...item, stock: item.stock + amount } : item))
    notify(`${adjusting.name} stock adjusted by ${amount > 0 ? '+' : ''}${amount}.`)
    setAdjusting(null)
  }
  const statusOf = (product: Product) => product.stock === 0 ? 'Out of stock' : product.stock <= product.threshold ? 'Low stock' : 'In stock'
  return <div className="page">
    <PageHeading eyebrow="STOCK CONTROL" title="Inventory" description="Monitor stock levels, manage products, and stay ahead of replenishment." actions={<><Button onClick={() => downloadCsv('freshflow-inventory.csv', products)}><Download size={15} /> Export CSV</Button><Button variant="primary" onClick={() => setShowForm(true)}><Plus size={16} /> Add product</Button></>} />
    <div className="stats-grid compact-stats"><StatCard title="Total products" value={products.length.toString()} detail="across 9 categories" icon={Package} /><StatCard title="Low stock" value={products.filter((item) => item.stock > 0 && item.stock <= item.threshold).length.toString()} detail="below reorder point" icon={AlertTriangle} tone="amber" /><StatCard title="Out of stock" value={products.filter((item) => item.stock === 0).length.toString()} detail="needs immediate action" icon={Boxes} tone="red" /><StatCard title="Inventory value" value={money(products.reduce((sum, item) => sum + item.stock * item.price, 0))} detail="current stock value" icon={BarChart3} tone="blue" /></div>
    <Panel title="Product catalog" subtitle={`${filtered.length} products`} action={<span className="sample-tag">SAMPLE DATA</span>}>
      <div className="table-toolbar"><label className="table-search"><Search size={16} /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1) }} placeholder="Search products or SKU..." /></label><select className="select" value={category} onChange={(event) => { setCategory(event.target.value); setPage(1) }}><option>All categories</option>{categories.map((item) => <option key={item}>{item}</option>)}</select><select className="select" aria-label="Sort products" value={sortBy} onChange={(event) => setSortBy(event.target.value)}><option>Product: A to Z</option><option>Stock: low to high</option><option>Price: high to low</option></select></div>
      <div className="table-scroll"><table><thead><tr><th>PRODUCT</th><th>CATEGORY</th><th>STOCK</th><th>RESERVED</th><th>AVAILABLE</th><th>REORDER AT</th><th>UNIT PRICE</th><th>LOCATION</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{visibleProducts.map((product) => <tr key={product.id}><td><span className="product-cell"><span className="product-glyph">{product.category === 'Fruits' ? '🍎' : product.category === 'Vegetables' ? '🥬' : product.category === 'Dairy' ? '🥛' : product.category === 'Bakery' ? '🍞' : '🧃'}</span><span><strong>{product.name}</strong><small>{product.sku} · {product.brand}</small></span></span></td><td>{product.category}</td><td><strong>{product.stock}</strong> <span className="muted">{product.unit}</span></td><td>{product.reserved}</td><td>{product.stock - product.reserved}</td><td>{product.threshold}</td><td>{money(product.price)}</td><td><span className="location-tag">{product.location}</span></td><td><Badge>{statusOf(product)}</Badge></td><td><span className="row-actions"><button className="row-menu" aria-label={`Edit ${product.name}`} title="Edit product" onClick={() => openProductEditor(product)}><Pencil size={14} /></button><button className="row-menu" aria-label={`Adjust stock for ${product.name}`} title="Adjust stock" onClick={() => setAdjusting(product)}><Boxes size={15} /></button><button className="row-menu delete-action" aria-label={`Delete ${product.name}`} title="Delete product" onClick={() => { if (window.confirm(`Delete ${product.name} from inventory?`)) { setProducts((current) => current.filter((item) => item.id !== product.id)); notify(`${product.name} deleted.`) } }}><Trash2 size={14} /></button></span></td></tr>)}</tbody></table>{filtered.length === 0 && <EmptyState title="No products found" text="Try changing your search or category filter." />}</div>
      <TablePagination page={page} pageSize={pageSize} onPageChange={setPage} shown={visibleProducts.length} total={filtered.length} />
    </Panel>
    <Panel title="Replenishment recommendations" subtitle="Suggested actions based on current stock and reorder thresholds"><div className="recommendations">{products.filter((product) => product.stock <= product.threshold).map((product) => <div className="recommendation-row" key={product.id}><span className="recommendation-icon"><AlertTriangle size={17} /></span><span><strong>{product.name}</strong><small>{product.stock} remaining · reorder threshold {product.threshold}</small></span><span className="recommendation-order">Suggested order <strong>{Math.max(product.threshold * 2 - product.stock, product.threshold)} units</strong></span><Button onClick={() => notify(`Replenishment request for ${product.name} drafted.`)}>Create request <ArrowRight size={14} /></Button></div>)}</div></Panel>
    {showForm && <Modal title={editingProduct ? 'Edit product' : 'Add product'} description={editingProduct ? `Update ${editingProduct.name} in your grocery catalog.` : 'Create a new item in your grocery catalog.'} onClose={() => { setShowForm(false); setEditingProduct(null); reset() }} size="wide"><form className="form-grid" onSubmit={addProduct}><label>Product name<input {...register('name', { required: 'Product name is required' })} placeholder="Organic blueberries" />{errors.name && <span className="field-error">{errors.name.message}</span>}</label><label>SKU<input {...register('sku', { required: 'SKU is required' })} placeholder="FR-2240" />{errors.sku && <span className="field-error">{errors.sku.message}</span>}</label><label>Category<select {...register('category', { required: true })}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label>Brand<input {...register('brand', { required: true })} placeholder="Brand name" /></label><label>Unit of measure<input {...register('unit', { required: true })} placeholder="each, pack, lb..." /></label><label>Current stock<input type="number" min="0" {...register('stock', { min: 0 })} /></label><label>Reorder threshold<input type="number" min="0" {...register('threshold', { min: 0 })} /></label><label>Unit price ($)<input type="number" min="0" step="0.01" {...register('price', { min: 0 })} /></label><label>Expiry date<input {...register('expiry')} placeholder="Nov 10, 2026" /></label><label>Storage location<input {...register('location', { required: true })} placeholder="A-04-12" /></label><div className="form-actions"><Button type="button" onClick={() => { setShowForm(false); setEditingProduct(null); reset() }}>Cancel</Button><Button variant="primary" type="submit">{editingProduct ? 'Save changes' : <><Plus size={15} /> Add product</>}</Button></div></form></Modal>}
    {adjusting && <Modal title="Adjust stock" description={`${adjusting.name} · Current stock: ${adjusting.stock} ${adjusting.unit}`} onClose={() => setAdjusting(null)}><form className="form-grid one-column" onSubmit={adjustStock}><label>Adjustment quantity<input name="amount" type="number" required placeholder="Use a negative number to remove stock" /></label><p className="form-hint">Adjustments update the on-hand quantity immediately in this browser.</p><div className="form-actions"><Button type="button" onClick={() => setAdjusting(null)}>Cancel</Button><Button variant="primary" type="submit">Save adjustment</Button></div></form></Modal>}
  </div>
}

function FulfillmentPage({ orders, setOrders, notify }: { orders: Order[]; setOrders: (value: Order[] | ((current: Order[]) => Order[])) => void; notify: (message: string, tone?: Toast['tone']) => void }) {
  const columns: { label: string; statuses: OrderStatus[]; tone: string }[] = [
    { label: 'Order received', statuses: ['Pending', 'Confirmed'], tone: 'blue' },
    { label: 'Picking', statuses: ['Picking'], tone: 'amber' },
    { label: 'Packing & QC', statuses: ['Packing'], tone: 'violet' },
    { label: 'Ready to dispatch', statuses: ['Ready for Dispatch'], tone: 'green' },
  ]
  const move = (order: Order, next: OrderStatus) => { setOrders((current) => current.map((item) => item.id === order.id ? { ...item, status: next } : item)); notify(`${order.id} moved to ${next}.`) }
  return <div className="page">
    <PageHeading eyebrow="LIVE OPERATIONS" title="Fulfillment center" description="Keep every order moving from the first scan to dispatch." actions={<><span className="live-status"><i /> Live queue</span><Button variant="primary" onClick={() => notify('Queue refreshed with the latest demo status.')}>Refresh queue</Button></>} />
    <div className="fulfillment-summary"><div><span className="summary-icon amber"><ClipboardList size={17} /></span><span>Awaiting start</span><strong>{orders.filter((item) => ['Pending', 'Confirmed'].includes(item.status)).length}</strong></div><div><span className="summary-icon blue"><Activity size={17} /></span><span>Being picked</span><strong>{orders.filter((item) => item.status === 'Picking').length}</strong></div><div><span className="summary-icon violet"><PackageCheck size={17} /></span><span>In packing</span><strong>{orders.filter((item) => item.status === 'Packing').length}</strong></div><div><span className="summary-icon green"><Truck size={17} /></span><span>Ready to dispatch</span><strong>{orders.filter((item) => item.status === 'Ready for Dispatch').length}</strong></div></div>
    <div className="workflow-ribbon">{['Order received', 'Inventory reserved', 'Picking', 'Packing', 'Quality check', 'Dispatch ready', 'Shipped'].map((stage, index) => <div className="workflow-stage" key={stage}><span className={index < 2 ? 'done' : index === 2 ? 'current' : ''}>{index < 2 ? <Check size={12} /> : index + 1}</span><small>{stage}</small>{index < 6 && <i />}</div>)}</div>
    <div className="board">{columns.map((column) => {
      const tasks = orders.filter((order) => column.statuses.includes(order.status))
      return <section className="board-column" key={column.label}><div className="board-heading"><span className={`board-dot ${column.tone}`} /><strong>{column.label}</strong><span className="board-count">{tasks.length}</span><button className="row-menu" aria-label={`Options for ${column.label}`}><MoreHorizontal size={17} /></button></div><div className="task-stack">{tasks.map((order, index) => <article className="task-card" key={order.id}><div className="task-card-top"><strong className="mono">{order.id}</strong><Badge tone={order.priority.toLowerCase()}>{order.priority}</Badge></div><h3>{order.customer}</h3><p>{order.items} items <span>·</span> {money(order.total)}</p><div className="task-progress"><div className="progress-track"><span style={{ width: `${column.label === 'Picking' ? 42 + (index * 15) : column.label === 'Packing & QC' ? 78 : column.label === 'Ready to dispatch' ? 100 : 8}%` }} /></div><small>{column.label === 'Picking' ? `${Math.min(3 + index, order.items)} / ${order.items} items picked` : column.label === 'Packing & QC' ? 'Quality check in progress' : column.label === 'Ready to dispatch' ? 'Ready for handoff' : 'Waiting for picker'}</small></div><div className="task-footer"><span className="assignee"><span className="mini-avatar mint">{['JL', 'CR', 'TM'][index % 3]}</span>{['Jordan Lee', 'Casey Rivera', 'Taylor Kim'][index % 3]}</span>{order.status === 'Pending' || order.status === 'Confirmed' ? <button className="task-action" onClick={() => move(order, 'Picking')}>Start picking <ArrowRight size={13} /></button> : order.status === 'Picking' ? <button className="task-action" onClick={() => move(order, 'Packing')}>Complete pick <ArrowRight size={13} /></button> : order.status === 'Packing' ? <button className="task-action" onClick={() => move(order, 'Ready for Dispatch')}>Complete pack <ArrowRight size={13} /></button> : <button className="task-action" onClick={() => move(order, 'Dispatched')}>Dispatch <ArrowRight size={13} /></button>}</div></article>)}{tasks.length === 0 && <div className="board-empty">No orders in this stage</div>}</div></section>
    })}</div>
  </div>
}

function WarehousePage({ products }: { products: Product[] }) {
  const zones = [{ name: 'Fresh produce', code: 'ZONE A', temp: '4°C', color: 'green', icon: '🥬', fill: 82 }, { name: 'Bakery & ambient', code: 'ZONE B', temp: '20°C', color: 'amber', icon: '🍞', fill: 64 }, { name: 'Chilled dairy', code: 'ZONE C', temp: '2°C', color: 'blue', icon: '🥛', fill: 76 }, { name: 'Beverages & dry', code: 'ZONE D', temp: '18°C', color: 'violet', icon: '🧃', fill: 51 }]
  return <div className="page">
    <PageHeading eyebrow="WAREHOUSE OPERATIONS" title="Warehouse" description="A clear view of your storage zones, locations, and daily movement." actions={<Button variant="primary"><Plus size={16} /> Add location</Button>} />
    <div className="stats-grid compact-stats"><StatCard title="Warehouse utilization" value="72.4%" change="+2.4%" detail="healthy capacity" icon={Warehouse} /><StatCard title="Active pickers" value="12" detail="across 4 zones" icon={Users} tone="blue" /><StatCard title="Open locations" value="184" detail="of 256 total bins" icon={Boxes} tone="violet" /><StatCard title="Receiving today" value="8" detail="3 pending put-away" icon={PackageCheck} tone="amber" /></div>
    <Panel title="Storage zones" subtitle="Main distribution center · Hyderabad, Telangana" action={<button className="text-link">View floor plan <ArrowRight size={14} /></button>}><div className="zone-grid">{zones.map((zone) => <div className={`zone-card ${zone.color}`} key={zone.code}><div className="zone-top"><span className="zone-emoji">{zone.icon}</span><span className="zone-temperature"><span className="live-dot" />{zone.temp}</span></div><small>{zone.code}</small><h3>{zone.name}</h3><div className="zone-meta"><span>Utilization</span><strong>{zone.fill}%</strong></div><div className="progress-track"><span style={{ width: `${zone.fill}%` }} /></div><div className="zone-footer"><span>Rack A–{zone.code.slice(-1)} · {zone.fill * 2} bins</span><ArrowRight size={14} /></div></div>)}</div></Panel>
    <Panel title="Product locations" subtitle={`${products.length} sample products mapped to active storage locations`} action={<Button><Download size={15} /> Export CSV</Button>}><div className="table-scroll"><table><thead><tr><th>PRODUCT</th><th>SKU</th><th>ZONE</th><th>LOCATION</th><th>ON HAND</th><th>RESERVED</th><th>AVAILABLE</th><th>CONDITION</th></tr></thead><tbody>{products.map((product) => <tr key={product.id}><td><strong>{product.name}</strong></td><td className="mono">{product.sku}</td><td>Zone {product.location.charAt(0)}</td><td><span className="location-tag">{product.location}</span></td><td>{product.stock}</td><td>{product.reserved}</td><td>{product.stock - product.reserved}</td><td><Badge tone={product.category === 'Dairy' || product.category === 'Vegetables' ? 'chilled' : 'ambient'}>{product.category === 'Dairy' || product.category === 'Vegetables' ? 'Chilled' : 'Ambient'}</Badge></td></tr>)}</tbody></table></div></Panel>
    <Panel title="Recent warehouse activity" subtitle="Receiving, put-away, and stock movement"><div className="warehouse-log"><ActivityRow initials="CR" name="Casey Rivera" action="received 48 cases from" target="Meadow Fresh Dairy" time="9:42 AM · Dock 02" color="peach" /><ActivityRow initials="TM" name="Taylor Kim" action="put away 24 units in" target="Zone A · A-04-09" time="9:18 AM · Put-away" color="lavender" /><ActivityRow initials="JL" name="Jordan Lee" action="transferred 8 units to" target="Picking bay · PB-02" time="8:56 AM · Transfer" color="mint" /></div></Panel>
  </div>
}

function DispatchPage({ deliveries, setDeliveries, notify }: { deliveries: Delivery[]; setDeliveries: (value: Delivery[] | ((current: Delivery[]) => Delivery[])) => void; notify: (message: string, tone?: Toast['tone']) => void }) {
  const [query, setQuery] = useState('')
  const filtered = deliveries.filter((delivery) => `${delivery.id} ${delivery.orderId} ${delivery.customer}`.toLowerCase().includes(query.toLowerCase()))
  const advance = (delivery: Delivery) => {
    const next = delivery.status === 'Preparing' ? 'In transit' : delivery.status === 'In transit' || delivery.status === 'Delayed' ? 'Delivered' : 'Preparing'
    setDeliveries((current) => current.map((item) => item.id === delivery.id ? { ...item, status: next } : item))
    notify(`${delivery.id} updated to ${next}.`)
  }
  return <div className="page">
    <PageHeading eyebrow="LAST-MILE OPERATIONS" title="Dispatch & delivery" description="Coordinate routes, monitor delivery progress, and keep every customer informed." actions={<Button variant="primary" onClick={() => notify('New dispatch assignment started.') }><Plus size={16} /> Assign delivery</Button>} />
    <div className="stats-grid compact-stats"><StatCard title="Active deliveries" value={deliveries.filter((item) => item.status === 'In transit').length.toString()} detail="on the road now" icon={Truck} /><StatCard title="Ready to dispatch" value="18" detail="orders packed & checked" icon={PackageCheck} tone="blue" /><StatCard title="On-time rate" value="96.8%" change="+1.4%" detail="this week" icon={CheckCircle2} /><StatCard title="Delayed" value={deliveries.filter((item) => item.status === 'Delayed').length.toString()} detail="need attention" icon={AlertTriangle} tone="amber" /></div>
    <Panel title="Delivery overview" subtitle="Hyderabad metro · Tuesday, Oct 27"><div className="map-placeholder"><div className="map-grid" /><div className="map-overlay"><span className="map-pin pin-one"><Truck size={15} /></span><span className="map-pin pin-two"><Truck size={15} /></span><span className="map-pin pin-three"><Truck size={15} /></span><span className="map-destination">Hyderabad Fulfillment Center</span><svg className="route-line" viewBox="0 0 760 220" preserveAspectRatio="none"><path d="M92 150 C170 80 255 172 344 105 S512 56 645 122" /><path d="M92 150 C190 190 265 83 430 140" /></svg></div><div className="map-label"><span className="live-dot" /> Live route preview <small>Map integration not configured</small></div></div></Panel>
    <Panel title="Delivery queue" subtitle={`${filtered.length} active and recent deliveries`} action={<Button onClick={() => downloadCsv('freshflow-deliveries.csv', deliveries)}><Download size={15} /> Export CSV</Button>}><div className="table-toolbar"><label className="table-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search deliveries..." /></label><select className="select"><option>All statuses</option><option>In transit</option><option>Delayed</option><option>Delivered</option></select><Button><Filter size={15} /> Filter</Button></div><div className="table-scroll"><table><thead><tr><th>DELIVERY</th><th>ORDER</th><th>CUSTOMER</th><th>DELIVERY PARTNER</th><th>VEHICLE</th><th>EST. ARRIVAL</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{filtered.map((delivery) => <tr key={delivery.id}><td><strong className="mono">{delivery.id}</strong></td><td className="mono">{delivery.orderId}</td><td><strong>{delivery.customer}</strong></td><td>{delivery.partner}</td><td>{delivery.vehicle}</td><td>{delivery.eta}</td><td><Badge>{delivery.status}</Badge></td><td><Button className="small-button" onClick={() => advance(delivery)}>{delivery.status === 'Delivered' ? 'Reopen' : delivery.status === 'Preparing' ? 'Dispatch' : 'Complete'}</Button></td></tr>)}</tbody></table>{filtered.length === 0 && <EmptyState title="No deliveries found" text="Try a different search." />}</div><TablePagination shown={filtered.length} total={deliveries.length} /></Panel>
  </div>
}

function SuppliersPage({ suppliers, setSuppliers, notify }: { suppliers: Supplier[]; setSuppliers: (value: Supplier[] | ((current: Supplier[]) => Supplier[])) => void; notify: (message: string, tone?: Toast['tone']) => void }) {
  const [showForm, setShowForm] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Omit<Supplier, 'id' | 'rating' | 'status'>>()
  const saveSupplier = handleSubmit((values) => {
    if (editingSupplier) {
      setSuppliers((current) => current.map((supplier) => supplier.id === editingSupplier.id ? { ...supplier, ...values } : supplier))
      notify(`${values.name} updated.`)
    } else {
      setSuppliers((current) => [{ ...values, id: `SUP-${String(current.length + 1).padStart(2, '0')}`, rating: 4.5, status: 'Active' }, ...current])
      notify(`${values.name} added to suppliers.`)
    }
    reset()
    setEditingSupplier(null)
    setShowForm(false)
  })
  const openSupplierEditor = (supplier: Supplier) => {
    setEditingSupplier(supplier)
    reset({ name: supplier.name, contact: supplier.contact, email: supplier.email, category: supplier.category, leadTime: supplier.leadTime })
    setShowForm(true)
  }
  return <div className="page"><PageHeading eyebrow="PROCUREMENT" title="Suppliers & procurement" description="Manage supplier relationships, monitor performance, and keep products flowing." actions={<Button variant="primary" onClick={() => setShowForm(true)}><Plus size={16} /> Add supplier</Button>} />
    <div className="stats-grid compact-stats"><StatCard title="Active suppliers" value={suppliers.filter((item) => item.status === 'Active').length.toString()} detail="across 9 categories" icon={Building2} /><StatCard title="Open purchase orders" value="12" detail="4 awaiting confirmation" icon={ShoppingCart} tone="blue" /><StatCard title="On-time delivery" value="94.6%" change="+2.1%" detail="supplier average" icon={CheckCircle2} /><StatCard title="Avg. lead time" value="2.1 days" detail="across all suppliers" icon={Clock3} tone="amber" /></div>
    <Panel title="Supplier directory" subtitle={`${suppliers.length} supplier partners`} action={<Button onClick={() => downloadCsv('freshflow-suppliers.csv', suppliers)}><Download size={15} /> Export CSV</Button>}><div className="table-toolbar"><label className="table-search"><Search size={16} /><input placeholder="Search suppliers..." /></label><select className="select"><option>All categories</option><option>Fresh produce</option><option>Dairy & eggs</option><option>Bakery</option></select></div><div className="table-scroll"><table><thead><tr><th>SUPPLIER</th><th>PRIMARY CONTACT</th><th>CATEGORY</th><th>RATING</th><th>LEAD TIME</th><th>STATUS</th><th>OPEN POs</th><th>ACTIONS</th></tr></thead><tbody>{suppliers.map((supplier) => <tr key={supplier.id}><td><span className="customer-cell"><span className="supplier-mark"><Building2 size={16} /></span><span><strong>{supplier.name}</strong><small>{supplier.id}</small></span></span></td><td><span>{supplier.contact}<small className="email-sub">{supplier.email}</small></span></td><td>{supplier.category}</td><td><span className="rating"><span>★</span> {supplier.rating.toFixed(1)}</span></td><td>{supplier.leadTime} day{supplier.leadTime > 1 ? 's' : ''}</td><td><Badge>{supplier.status}</Badge></td><td>{supplier.id === 'SUP-01' ? 4 : supplier.id === 'SUP-02' ? 3 : 2}</td><td><button className="row-menu" aria-label={`Edit ${supplier.name}`} onClick={() => openSupplierEditor(supplier)}><Pencil size={14} /></button></td></tr>)}</tbody></table></div></Panel>
    <Panel title="Purchase orders" subtitle="Recent replenishment activity" action={<Button variant="primary" onClick={() => notify('Purchase order draft created.') }><Plus size={15} /> Create purchase order</Button>}><div className="purchase-row"><span className="po-icon"><ShoppingCart size={17} /></span><span><strong>PO-4826 · Green Valley Produce</strong><small>8 products · Submitted Oct 26, 2026 · Expected Oct 28</small></span><strong>{money(1842.5)}</strong><Badge>Awaiting delivery</Badge></div><div className="purchase-row"><span className="po-icon"><ShoppingCart size={17} /></span><span><strong>PO-4825 · Meadow Fresh Dairy</strong><small>5 products · Submitted Oct 25, 2026 · Expected Oct 27</small></span><strong>{money(967.25)}</strong><Badge tone="delivered">Received</Badge></div></Panel>
    {showForm && <Modal title={editingSupplier ? 'Edit supplier' : 'Add supplier'} description={editingSupplier ? `Update ${editingSupplier.name}'s supplier details.` : 'Add a new partner to your supplier directory.'} onClose={() => { setShowForm(false); setEditingSupplier(null); reset() }}><form className="form-grid one-column" onSubmit={saveSupplier}><label>Supplier name<input {...register('name', { required: 'Supplier name is required' })} placeholder="Company name" />{errors.name && <span className="field-error">{errors.name.message}</span>}</label><label>Primary contact<input {...register('contact', { required: true })} placeholder="Contact name" /></label><label>Email address<input type="email" {...register('email', { required: true })} placeholder="orders@supplier.com" /></label><label>Product category<input {...register('category', { required: true })} placeholder="Fresh produce" /></label><label>Lead time (days)<input type="number" min="1" {...register('leadTime', { valueAsNumber: true, min: 1 })} /></label><div className="form-actions"><Button type="button" onClick={() => { setShowForm(false); setEditingSupplier(null); reset() }}>Cancel</Button><Button variant="primary" type="submit">{editingSupplier ? 'Save changes' : 'Save supplier'}</Button></div></form></Modal>}
  </div>
}

function AnalyticsPage({ orders, products }: { orders: Order[]; products: Product[] }) {
  const [range, setRange] = useState('Last 7 days')
  const stockoutRate = products.length ? `${((products.filter((product) => product.stock === 0).length / products.length) * 100).toFixed(1)}%` : '0.0%'
  return <div className="page"><PageHeading eyebrow="BUSINESS INTELLIGENCE" title="Analytics & reports" description="Understand performance and make confident operational decisions." actions={<><select className="select" value={range} onChange={(event) => setRange(event.target.value)}><option>Last 7 days</option><option>Last 30 days</option><option>This quarter</option></select><Button variant="primary" onClick={() => downloadCsv('freshflow-analytics.csv', orders)}><Download size={15} /> Export report</Button></>} />
    <div className="sample-banner"><Sparkles size={16} /><span><strong>Sample data</strong> — analytics are illustrative and based on the demo dataset.</span></div>
    <div className="stats-grid"><StatCard title="Gross revenue" value={money(41580)} change="+14.2%" detail="vs. previous period" icon={BarChart3} /><StatCard title="Orders fulfilled" value={orders.length.toString()} change="+8.6%" detail="in selected period" icon={ShoppingBag} tone="blue" /><StatCard title="Avg. fulfillment time" value="18m 42s" change="-6.3%" detail="faster than last period" icon={Clock3} /><StatCard title="Picking accuracy" value="99.2%" change="+0.4%" detail="quality target: 98%" icon={CheckCircle2} tone="violet" /></div>
    <div className="analytics-grid"><Panel title="Revenue trends" subtitle={`Daily gross sales · ${range}`} className="analytics-chart"><div className="chart-area tall"><ResponsiveContainer width="100%" height="100%"><BarChart data={weeklyRevenue} margin={{ top: 12, right: 12, left: -12, bottom: 0 }}><CartesianGrid stroke="#eef1ef" vertical={false} /><XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: '#8a958e', fontSize: 11 }} dy={10} /><YAxis tickLine={false} axisLine={false} tick={{ fill: '#8a958e', fontSize: 11 }} tickFormatter={(value: number) => `$${value / 1000}k`} /><Tooltip formatter={(value) => money(Number(value))} contentStyle={{ borderRadius: 10, border: '1px solid #e8ede9' }} /><Bar dataKey="revenue" fill="#287c5b" radius={[5, 5, 0, 0]} maxBarSize={38} /></BarChart></ResponsiveContainer></div></Panel>
    <Panel title="Order volume" subtitle="Daily order trend" className="analytics-chart"><div className="chart-area tall"><ResponsiveContainer width="100%" height="100%"><LineChart data={chartOrders} margin={{ top: 12, right: 12, left: -22, bottom: 0 }}><CartesianGrid stroke="#eef1ef" vertical={false} /><XAxis dataKey="time" tickLine={false} axisLine={false} tick={{ fill: '#8a958e', fontSize: 11 }} dy={10} /><YAxis tickLine={false} axisLine={false} tick={{ fill: '#8a958e', fontSize: 11 }} /><Tooltip contentStyle={{ borderRadius: 10, border: '1px solid #e8ede9' }} /><Line type="monotone" dataKey="orders" stroke="#287c5b" strokeWidth={2.5} dot={{ fill: '#287c5b', r: 3 }} /></LineChart></ResponsiveContainer></div></Panel></div>
    <div className="stats-grid report-metrics"><MetricLine label="Inventory turnover" value="8.4×" status="Healthy" /><MetricLine label="Stockout rate" value={stockoutRate} status="Sample inventory" /><MetricLine label="On-time delivery" value="96.8%" status="Above target" /><MetricLine label="Warehouse utilization" value="72.4%" status="Healthy" /><MetricLine label="Waste & expiry" value="0.6%" status="Below target" /><MetricLine label="Supplier on-time rate" value="94.6%" status="Improving" /></div>
    <Panel title="Category performance" subtitle="Revenue contribution by product category"><div className="category-chart"><div className="category-bars">{[['Fresh produce', 74, '$12.4k'], ['Dairy & eggs', 58, '$9.8k'], ['Bakery', 46, '$7.2k'], ['Beverages', 38, '$5.6k'], ['Packaged goods', 31, '$4.1k']].map(([label, percent, value]) => <div className="category-row" key={String(label)}><span>{label}</span><div className="progress-track"><span style={{ width: `${percent}%` }} /></div><strong>{value}</strong></div>)}</div><div className="waste-card"><div className="waste-icon"><Leaf size={18} /></div><small>WASTE & EXPIRY RATE</small><strong>0.6%</strong><span><ArrowDown size={13} /> 0.3% lower than last month</span><div className="waste-note">Great work! Your team is keeping shrinkage below the 1% target.</div></div></div></Panel>
  </div>
}

function MetricLine({ label, value, status }: { label: string; value: string; status: string }) {
  return <div className="metric-line"><span>{label}</span><strong>{value}</strong><small><i />{status}</small></div>
}

function NotificationsPage({ notices, setNotices, notify }: { notices: Notice[]; setNotices: (value: Notice[] | ((current: Notice[]) => Notice[])) => void; notify: (message: string) => void }) {
  const [filter, setFilter] = useState('All')
  const visible = notices.filter((item) => filter === 'All' || (filter === 'Unread' ? !item.read : item.type === filter))
  const markAll = () => { setNotices((current) => current.map((item) => ({ ...item, read: true }))); notify('All notifications marked as read.') }
  return <div className="page"><PageHeading eyebrow="INBOX" title="Notifications" description="Stay on top of important changes across your grocery operations." actions={<Button onClick={markAll}><Check size={15} /> Mark all as read</Button>} />
    <div className="notification-filters">{['All', 'Unread', 'Inventory', 'Order', 'Delivery', 'System'].map((item) => <button key={item} onClick={() => setFilter(item)} className={filter === item ? 'selected' : ''}>{item}{item === 'Unread' && <span>{notices.filter((notice) => !notice.read).length}</span>}</button>)}</div>
    <Panel title="Recent notifications" subtitle={`${visible.length} notifications`}><div className="notice-list">{visible.map((notice) => <div className={`notice-row ${notice.read ? '' : 'unread'}`} key={notice.id}><span className={`notice-icon ${notice.type.toLowerCase()}`}>{notice.type === 'Inventory' ? <Package size={17} /> : notice.type === 'Order' ? <ShoppingBag size={17} /> : notice.type === 'Delivery' ? <Truck size={17} /> : <Activity size={17} />}</span><div className="notice-copy"><div><strong>{notice.title}</strong>{!notice.read && <i className="unread-dot" />}</div><p>{notice.description}</p><small>{notice.time} · {notice.type}</small></div><button className="button quiet" onClick={() => setNotices((current) => current.map((item) => item.id === notice.id ? { ...item, read: !item.read } : item))}>{notice.read ? 'Mark unread' : 'Mark read'}</button></div>)}{visible.length === 0 && <EmptyState title="You're all caught up" text="There are no notifications in this view." />}</div></Panel>
    <Panel title="Activity log" subtitle="A record of recent changes"><div className="activity-list"><ActivityRow initials="AM" name="Alex Morgan" action="updated reorder threshold for" target="Organic Hass Avocado" time="Today at 10:34 AM" color="mint" /><ActivityRow initials="JL" name="Jordan Lee" action="completed fulfillment for" target="ORD-2839" time="Today at 10:21 AM" color="peach" /><ActivityRow initials="CR" name="Casey Rivera" action="received a supplier delivery from" target="Meadow Fresh Dairy" time="Today at 9:42 AM" color="lavender" /></div></Panel>
  </div>
}

function UsersPage({ team, setTeam, notify }: { team: TeamMember[]; setTeam: (value: TeamMember[] | ((current: TeamMember[]) => TeamMember[])) => void; notify: (message: string, tone?: Toast['tone']) => void }) {
  const [showForm, setShowForm] = useState(false)
  const [editingUser, setEditingUser] = useState<TeamMember | null>(null)
  const { register, handleSubmit, reset, formState: { errors } } = useForm<Omit<TeamMember, 'id' | 'status'>>()
  const saveUser = handleSubmit((values) => {
    if (editingUser) {
      setTeam((current) => current.map((member) => member.id === editingUser.id ? { ...member, ...values } : member))
      notify(`${values.name}'s profile updated.`)
    } else {
      setTeam((current) => [{ ...values, id: `USR-${String(current.length + 1).padStart(2, '0')}`, status: 'Active' }, ...current])
      notify(`${values.name} added to the team.`)
    }
    reset()
    setEditingUser(null)
    setShowForm(false)
  })
  const toggle = (member: TeamMember) => { setTeam((current) => current.map((item) => item.id === member.id ? { ...item, status: item.status === 'Active' ? 'Inactive' : 'Active' } : item)); notify(`${member.name}'s status updated.`) }
  const editUser = (member: TeamMember) => { setEditingUser(member); reset({ name: member.name, email: member.email, role: member.role }); setShowForm(true) }
  return <div className="page"><PageHeading eyebrow="ADMINISTRATION" title="User management" description="Manage team access and role assignments across your operation." actions={<Button variant="primary" onClick={() => setShowForm(true)}><Plus size={16} /> Add user</Button>} />
    <div className="permission-note"><ShieldCheck size={17} /><span><strong>Demo role-based navigation</strong> — permissions are for frontend demonstration only and are not production security.</span></div>
    <div className="stats-grid compact-stats"><StatCard title="Team members" value={team.length.toString()} detail="in this workspace" icon={Users} /><StatCard title="Active users" value={team.filter((item) => item.status === 'Active').length.toString()} detail="with current access" icon={CheckCircle2} /><StatCard title="Roles configured" value={roleOptions.length.toString()} detail="Admin, User, Store Manager" icon={ShieldCheck} tone="violet" /><StatCard title="Invitations pending" value="2" detail="awaiting acceptance" icon={Clock3} tone="amber" /></div>
    <Panel title="Team members" subtitle={`${team.length} people have access to this workspace`}><div className="table-toolbar"><label className="table-search"><Search size={16} /><input placeholder="Search users..." /></label><select className="select"><option>All roles</option>{roleOptions.map((role) => <option key={role}>{role}</option>)}</select></div><div className="table-scroll"><table><thead><tr><th>USER</th><th>ROLE</th><th>STATUS</th><th>LAST ACTIVE</th><th>JOINED</th><th>ACTIONS</th></tr></thead><tbody>{team.map((member) => <tr key={member.id}><td><span className="customer-cell"><span className="customer-avatar">{member.name.split(' ').map((part) => part[0]).join('')}</span><span><strong>{member.name}</strong><small>{member.email}</small></span></span></td><td><select className="select compact" aria-label={`Role for ${member.name}`} value={member.role} onChange={(event) => { setTeam((current) => current.map((item) => item.id === member.id ? { ...item, role: event.target.value } : item)); notify(`${member.name}'s role updated.`) }}>{roleOptions.map((role) => <option key={role}>{role}</option>)}</select></td><td><Badge>{member.status}</Badge></td><td>Today, 10:42 AM</td><td>Aug 12, 2026</td><td><span className="row-actions"><button className="row-menu" aria-label={`Edit ${member.name}`} onClick={() => editUser(member)}><Pencil size={14} /></button><button className="text-link" onClick={() => toggle(member)}>{member.status === 'Active' ? 'Deactivate' : 'Activate'}</button></span></td></tr>)}</tbody></table></div></Panel>
    <Panel title="Roles & permissions" subtitle="Frontend demo access by workspace role"><div className="role-grid">{roleOptions.map((role, index) => <div className="role-card" key={role}><span className={`role-icon role-${index}`}><ShieldCheck size={17} /></span><span><strong>{role}</strong><small>{['Full platform administration', 'Browse groceries and place orders', 'Manage store orders and inventory'][index]}</small></span><b>{team.filter((member) => member.role === role).length}</b></div>)}</div></Panel>
    {showForm && <Modal title={editingUser ? 'Edit team member' : 'Add team member'} description="Create a demo user and assign a workspace role." onClose={() => { setShowForm(false); setEditingUser(null); reset() }}><form className="form-grid one-column" onSubmit={saveUser}><label>Full name<input {...register('name', { required: 'Name is required' })} placeholder="Full name" />{errors.name && <span className="field-error">{errors.name.message}</span>}</label><label>Email address<input type="email" {...register('email', { required: 'Email is required' })} placeholder="name@company.com" /></label><label>Role<select {...register('role', { required: true })}>{roleOptions.map((role) => <option key={role}>{role}</option>)}</select></label><div className="form-actions"><Button type="button" onClick={() => { setShowForm(false); setEditingUser(null); reset() }}>Cancel</Button><Button variant="primary" type="submit">{editingUser ? 'Save changes' : 'Add user'}</Button></div></form></Modal>}
  </div>
}

function SettingsPage({ notify }: { notify: (message: string) => void }) {
  const [emailAlerts, setEmailAlerts] = useStoredState('freshflow-email-alerts', true)
  const [lowStock, setLowStock] = useStoredState('freshflow-low-stock-threshold', 15)
  return <div className="page"><PageHeading eyebrow="WORKSPACE PREFERENCES" title="Settings" description="Configure your workspace preferences and operational defaults." />
    <Panel title="Workspace profile" subtitle="Basic details about your operation"><div className="settings-form"><label>Workspace name<input defaultValue="Freshflow Grocery Co." /></label><label>Primary location<input defaultValue="Hyderabad Fulfillment Center" /></label><label>Timezone<select defaultValue="Asia/Kolkata"><option value="Asia/Kolkata">India Standard Time</option><option value="America/Chicago">Central Time (US & Canada)</option><option value="America/New_York">Eastern Time (US & Canada)</option></select></label><label>Currency<select defaultValue="INR"><option value="INR">INR — Indian Rupee</option><option value="USD">USD — US Dollar</option></select></label><div className="form-actions"><Button variant="primary" onClick={() => notify('Workspace settings saved.')}>Save changes</Button></div></div></Panel>
    <Panel title="Notifications" subtitle="Choose which updates your team receives"><div className="setting-row"><span><strong>Email notifications</strong><small>Receive a daily summary of your grocery operations.</small></span><button className={`toggle ${emailAlerts ? 'on' : ''}`} role="switch" aria-checked={emailAlerts} aria-label="Toggle email notifications" onClick={() => setEmailAlerts(!emailAlerts)}><i /></button></div><div className="setting-row"><span><strong>Low stock alert threshold</strong><small>Notify the inventory team when available units fall below this number.</small></span><input className="threshold-input" type="number" min="1" value={lowStock} onChange={(event) => setLowStock(Number(event.target.value))} /></div></Panel>
    <Panel title="Data & privacy" subtitle="Your demo data stays on this device"><div className="local-data-note"><span className="local-data-icon"><ShieldCheck size={19} /></span><div><strong>Local demo storage</strong><p>Freshflow stores changes in this browser using localStorage. Data is not synchronized to a server and may be cleared from your browser settings.</p></div></div><Button variant="danger" onClick={() => { if (window.confirm('Reset all Freshflow demo data to its original sample values?')) { ['freshflow-orders', 'freshflow-orders-v2', 'freshflow-orders-v3', 'freshflow-products', 'freshflow-products-v2', 'freshflow-products-v3', 'freshflow-products-v4', PRODUCT_CATALOG_VERSION_KEY, 'freshflow-suppliers', 'freshflow-deliveries', 'freshflow-deliveries-v2', 'freshflow-deliveries-v3', 'freshflow-notices', 'freshflow-team', 'freshflow-team-v2', 'freshflow-cart', 'freshflow-cart-v2', 'freshflow-cart-v3', 'freshflow-favorites', 'freshflow-favorites-v2', 'freshflow-favorites-v3', AUTH_ROLE_KEY].forEach((key) => localStorage.removeItem(key)); window.location.assign('/login') } }}>Reset demo data</Button></Panel>
  </div>
}

function StorefrontPage({ products, setProducts, orders, setOrders, deliveries, setDeliveries, cart, setCart, favorites, setFavorites, notify }: {
  products: Product[]
  setProducts: (value: Product[] | ((current: Product[]) => Product[])) => void
  orders: Order[]
  setOrders: (value: Order[] | ((current: Order[]) => Order[])) => void
  deliveries: Delivery[]
  setDeliveries: (value: Delivery[] | ((current: Delivery[]) => Delivery[])) => void
  cart: Record<string, number>
  setCart: (value: Record<string, number> | ((current: Record<string, number>) => Record<string, number>)) => void
  favorites: string[]
  setFavorites: (value: string[] | ((current: string[]) => string[])) => void
  notify: (message: string) => void
}) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All groceries')
  const [sortOrder, setSortOrder] = useState('Recommended')
  const [cartOpen, setCartOpen] = useState(false)
  const [checkout, setCheckout] = useState(false)
  const [deliveryMethod, setDeliveryMethod] = useState<Order['delivery']>('Home delivery')
  const [receipt, setReceipt] = useState<Order | null>(null)
  const cartItems = products.filter((product) => (cart[product.id] ?? 0) > 0)
  const itemCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0)
  const salePriceFor = (product: Product) => Number.parseInt(product.id, 10) % 3 === 1 ? Number((product.price * 0.9).toFixed(2)) : product.price
  const subtotal = cartItems.reduce((sum, product) => sum + salePriceFor(product) * cart[product.id], 0)
  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.brand} ${product.category}`.toLowerCase().includes(query.toLowerCase()) &&
    (category === 'All groceries' || product.category === category) && product.stock - product.reserved > 0,
  )
  const sortedProducts = [...filteredProducts].sort((a, b) => sortOrder === 'Price: low to high' ? a.price - b.price : sortOrder === 'Price: high to low' ? b.price - a.price : a.name.localeCompare(b.name))
  const addToCart = (product: Product) => {
    const available = product.stock - product.reserved
    setCart((current) => ({ ...current, [product.id]: Math.min((current[product.id] ?? 0) + 1, available) }))
    notify(`${product.name} added to your cart.`)
  }
  const updateQuantity = (product: Product, amount: number) => {
    setCart((current) => {
      const next = { ...current }
      const quantity = (next[product.id] ?? 0) + amount
      if (quantity <= 0) delete next[product.id]
      else next[product.id] = Math.min(quantity, product.stock - product.reserved)
      return next
    })
  }
  const placeOrder = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!cartItems.length) return
    const form = new FormData(event.currentTarget)
    const customer = String(form.get('name')).trim()
    const email = String(form.get('email')).trim()
    const method = String(form.get('delivery')) as Order['delivery']
    if (!customer || !email || !String(form.get('address')).trim()) return
    const orderNumber = Math.max(2841, ...orders.map((order) => Number(order.id.replace('ORD-', '')) || 0)) + 1
    const total = subtotal + (method === 'Pickup' || subtotal >= DELIVERY_FREE_THRESHOLD ? 0 : DELIVERY_FEE)
    const order: Order = { id: `ORD-${orderNumber}`, customer, email, date: 'Just now', items: itemCount, total, priority: 'Normal', status: 'Confirmed', delivery: method }
    const deliveryNumber = Math.max(9012, ...deliveries.map((delivery) => Number(delivery.id.replace('DEL-', '')) || 0)) + 1
    const delivery: Delivery = { id: `DEL-${deliveryNumber}`, orderId: order.id, customer, partner: method === 'Pickup' ? 'Store pickup' : 'To be assigned', vehicle: method === 'Pickup' ? 'Pickup' : 'Delivery van', eta: method === 'Pickup' ? 'Ready in 30 min' : 'Today, 2–4 PM', status: 'Preparing' }
    setOrders((current) => [order, ...current])
    setDeliveries((current) => [delivery, ...current])
    setProducts((current) => current.map((product) => cart[product.id] ? { ...product, reserved: product.reserved + cart[product.id] } : product))
    setCart({})
    setCartOpen(false)
    setCheckout(false)
    setReceipt(order)
    notify(`Your order ${order.id} is confirmed.`)
  }
  const categoryIcons: Record<string, string> = { 'All groceries': '🛍️', Fruits: '🍎', Vegetables: '🥬', Dairy: '🥛', Bakery: '🥐', Beverages: '🧃', 'Frozen foods': '🧊', Snacks: '🍪', Household: '🧼', 'Packaged groceries': '🥫' }
  const productEmoji = (product: Product) => {
    if (/avocado/i.test(product.name)) return '🥑'
    if (/orange/i.test(product.name)) return '🍊'
    if (/blueberr|mixed berr/i.test(product.name)) return '🫐'
    if (/apple/i.test(product.name)) return '🍎'
    if (/carrot/i.test(product.name)) return '🥕'
    if (/broccoli/i.test(product.name)) return '🥦'
    if (/pepper/i.test(product.name)) return '🫑'
    if (/cheddar|cheese/i.test(product.name)) return '🧀'
    if (/egg/i.test(product.name)) return '🥚'
    if (/butter/i.test(product.name)) return '🧈'
    if (/croissant/i.test(product.name)) return '🥐'
    if (/bagel/i.test(product.name)) return '🥯'
    if (/bread|loaf/i.test(product.name)) return '🍞'
    if (/tea|matcha/i.test(product.name)) return '🍵'
    if (/coconut/i.test(product.name)) return '🥥'
    if (/pizza/i.test(product.name)) return '🍕'
    if (/dumpling/i.test(product.name)) return '🥟'
    if (/almond|trail mix/i.test(product.name)) return '🥜'
    if (/granola bar/i.test(product.name)) return '🍫'
    if (/milk|yogurt|cheese|egg/i.test(product.name)) return '🥛'
    if (/spinach|lettuce|broccoli|tomato/i.test(product.name)) return '🥬'
    if (/bread|loaf|bagel/i.test(product.name)) return '🍞'
    if (/berry|strawber/i.test(product.name)) return '🍓'
    if (/banana/i.test(product.name)) return '🍌'
    if (/coffee/i.test(product.name)) return '☕'
    if (/water|juice/i.test(product.name)) return '🧃'
    if (/frozen/i.test(product.category)) return '🧊'
    return product.category === 'Fruits' ? '🍎' : product.category === 'Bakery' ? '🥐' : product.category === 'Dairy' ? '🥛' : product.category === 'Vegetables' ? '🥦' : '🛒'
  }
  return <div className="storefront">
    <div className="store-topline"><span><Truck size={14} /> Free delivery on orders over ₹499 <span className="store-top-divider">·</span> Fresh to your door</span><span><MapPin size={13} /> Deliver to Hyderabad, Telangana <ChevronDown size={13} /></span></div>
    <header className="store-header">
      <Link to="/shop" className="store-brand"><span className="brand-mark"><Leaf size={21} fill="currentColor" /></span><span>freshflow</span></Link>
      <div className="store-search"><Search size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search fresh groceries, brands and more" aria-label="Search groceries" /><button aria-label="Search groceries" onClick={() => document.getElementById('shop-products')?.scrollIntoView({ behavior: 'smooth' })}><Search size={17} /></button></div>
      <div className="store-header-actions">
        <RoleSwitcher activeRole="User" />
        <button className="store-account" onClick={() => navigate('/login')}><Users size={18} /><span><small>Hello, shopper</small><strong>Account</strong></span></button>
        <button className="store-cart-button" onClick={() => { setCheckout(false); setCartOpen(true) }} aria-label={`Open cart, ${itemCount} items`}><ShoppingCart size={23} /><span className="cart-count">{itemCount}</span><strong>Cart</strong></button>
      </div>
    </header>
    <nav className="store-category-nav" aria-label="Shop categories"><button className="category-all" onClick={() => setCategory('All groceries')}><Menu size={16} /> All groceries</button>{categories.slice(0, 7).map((item) => <button key={item} className={category === item ? 'chosen' : ''} onClick={() => setCategory(item)}>{item}</button>)}<button className="store-deals" onClick={() => { setQuery(''); setCategory('All groceries') }}><Sparkles size={14} /> Today’s deals</button></nav>
    <main className="store-main">
      <section className="store-hero">
        <div className="hero-copy"><span className="hero-kicker"><Sparkles size={14} /> A LITTLE FRESHER, EVERY DAY</span><h1>Your everyday<br />groceries, <em>delivered.</em></h1><p>Farm-fresh produce, pantry favorites, and everything in between — picked with care and brought to your door.</p><button className="hero-cta" onClick={() => document.getElementById('shop-products')?.scrollIntoView({ behavior: 'smooth' })}>Shop groceries <ArrowRight size={16} /></button><div className="hero-proof"><span><CheckCircle2 size={15} /> Hand-picked fresh</span><span><Truck size={15} /> Same-day delivery</span></div></div>
        <div className="hero-art" aria-label="Fresh grocery produce illustration"><div className="hero-sun" /><span className="hero-fruit fruit-apple">🍎</span><span className="hero-fruit fruit-avocado">🥑</span><span className="hero-fruit fruit-orange">🍊</span><span className="hero-fruit fruit-leaves">🥬</span><span className="hero-basket">🌽<br />🍓 🥕</span><div className="hero-note"><span>✦</span><div><strong>Freshness promise</strong><small>Love it or we’ll make it right.</small></div></div></div>
      </section>
      <div className="shop-service-strip"><div><span className="service-icon">🚚</span><span><strong>Fast, free delivery</strong><small>On orders ₹499 and up</small></span></div><i /><div><span className="service-icon">🌱</span><span><strong>Picked fresh daily</strong><small>Quality you can taste</small></span></div><i /><div><span className="service-icon">↩️</span><span><strong>Easy, happy returns</strong><small>We’ll make it right</small></span></div><i /><div><span className="service-icon">🔒</span><span><strong>Safe & secure checkout</strong><small>Your details stay private</small></span></div></div>
      <section className="shop-section">
        <div className="shop-section-heading"><div><span className="shop-eyebrow">SHOP BY AISLE</span><h2>What are you looking for?</h2></div><button className="store-link" onClick={() => setCategory('All groceries')}>Browse all <ArrowRight size={14} /></button></div>
        <div className="shop-category-grid">{categories.slice(0, 8).map((item, index) => <button className={`shop-category-tile tile-${index}`} key={item} onClick={() => { setCategory(item); document.getElementById('shop-products')?.scrollIntoView({ behavior: 'smooth' }) }}><span>{categoryIcons[item] ?? '🛒'}</span><strong>{item}</strong><small>{products.filter((product) => product.category === item && product.stock - product.reserved > 0).length} items</small></button>)}</div>
      </section>
      <section className="shop-section" id="shop-products">
        <div className="shop-section-heading"><div><span className="shop-eyebrow">{category === 'All groceries' ? 'GOOD THINGS, PICKED FOR YOU' : 'FRESH FROM THE AISLE'}</span><h2>{query ? `Results for “${query}”` : category === 'All groceries' ? 'Popular this week' : category}</h2><p>{filteredProducts.length} fresh favorites available for delivery</p></div><label className="store-sort">Sort by <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}><option>Recommended</option><option>Price: low to high</option><option>Price: high to low</option></select></label></div>
        {sortedProducts.length ? <div className="store-product-grid">{sortedProducts.map((product, index) => {
          const quantity = cart[product.id] ?? 0
          const salePrice = salePriceFor(product)
          return <article className="store-product-card" key={product.id}><div className={`store-product-art art-${index % 6}`}><button className={`product-favorite ${favorites.includes(product.id) ? 'saved' : ''}`} aria-label={favorites.includes(product.id) ? `Remove ${product.name} from favorites` : `Save ${product.name} to favorites`} onClick={() => { const saved = favorites.includes(product.id); setFavorites((current) => saved ? current.filter((id) => id !== product.id) : [...current, product.id]); notify(saved ? `${product.name} removed from favorites.` : `${product.name} saved to favorites.`) }}>{favorites.includes(product.id) ? '♥' : '♡'}</button>{salePrice !== product.price && <span className="product-sale">10% OFF</span>}<span className="big-product-emoji">{productEmoji(product)}</span><small>{product.brand}</small></div><div className="store-product-details"><span className="product-rating"><span>★★★★★</span> <small>{(4.5 + (index % 5) / 10).toFixed(1)} ({21 + index * 13})</small></span><h3>{product.name}</h3><p>{product.unit} · {product.category}</p><div className="product-price-row"><span><strong>{money(salePrice)}</strong>{salePrice !== product.price && <del>{money(product.price)}</del>}</span><small>{product.stock - product.reserved < 12 ? `Only ${product.stock - product.reserved} left` : 'In stock'}</small></div>{quantity ? <div className="product-quantity"><button aria-label={`Remove one ${product.name}`} onClick={() => updateQuantity(product, -1)}><span>−</span></button><strong>{quantity} in cart</strong><button aria-label={`Add one ${product.name}`} onClick={() => updateQuantity(product, 1)}><Plus size={14} /></button></div> : <button className="add-to-cart" onClick={() => addToCart(product)}><Plus size={15} /> Add to cart</button>}</div></article>
        })}</div> : <EmptyState title="No groceries found" text="Try another search or choose a different aisle." />}
      </section>
      <section className="store-bottom-promo"><div><span className="shop-eyebrow">GOOD FOOD, GOOD MOOD</span><h2>Stock up on pantry staples</h2><p>All the everyday favorites, delivered right when you need them.</p><button className="hero-cta" onClick={() => { setCategory('Packaged groceries'); document.getElementById('shop-products')?.scrollIntoView({ behavior: 'smooth' }) }}>Explore pantry picks <ArrowRight size={15} /></button></div><span className="promo-emoji">🥫 🫒 🍝</span></section>
    </main>
    <footer className="store-footer"><span>© 2026 Freshflow Grocery</span><span>Fresh food. Fair prices. Right to your door.</span><Link to="/login">Demo roles & sign in</Link></footer>
    {cartOpen && <div className="cart-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) { setCartOpen(false); setCheckout(false) } }}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-label={checkout ? 'Checkout' : 'Your cart'}><div className="cart-drawer-heading"><div><span>{checkout ? 'SECURE CHECKOUT' : 'YOUR FRESH PICKS'}</span><h2>{checkout ? 'Delivery details' : `Your cart${itemCount ? ` (${itemCount})` : ''}`}</h2></div><button aria-label="Close cart" onClick={() => { setCartOpen(false); setCheckout(false) }}><X size={19} /></button></div>
      {checkout ? <form className="checkout-form" onSubmit={placeOrder}><button type="button" className="cart-back-link" onClick={() => setCheckout(false)}><ChevronLeft size={14} /> Back to cart</button><label>Full name<input name="name" required placeholder="Your name" /></label><label>Email address<input name="email" type="email" required placeholder="you@example.com" /></label><label>Delivery address<input name="address" required placeholder="Street address, city, ZIP" /></label><label>Delivery method<select name="delivery" value={deliveryMethod} onChange={(event) => setDeliveryMethod(event.target.value as Order['delivery'])}><option>Home delivery</option><option>Pickup</option></select></label><label>Payment method<select name="payment"><option>Credit or debit card</option><option>Digital wallet</option><option>Pay on pickup</option></select></label><div className="checkout-total"><span>Order total</span><strong>{money(subtotal + (deliveryMethod === 'Pickup' || subtotal >= DELIVERY_FREE_THRESHOLD ? 0 : DELIVERY_FEE))}</strong></div><p className="checkout-demo-note"><ShieldCheck size={14} /> Demo checkout — no payment will be collected.</p><button className="place-order-button" type="submit">Place your order <ArrowRight size={16} /></button></form> : <>{cartItems.length ? <><div className="free-delivery-progress"><span>{subtotal >= DELIVERY_FREE_THRESHOLD ? 'You’ve unlocked free delivery!' : `You’re ${money(DELIVERY_FREE_THRESHOLD - subtotal)} away from free delivery`}</span><div className="progress-track"><span style={{ width: `${Math.min(subtotal / DELIVERY_FREE_THRESHOLD * 100, 100)}%` }} /></div></div><div className="cart-items">{cartItems.map((product) => <div className="cart-item" key={product.id}><span className="cart-item-emoji">{productEmoji(product)}</span><div className="cart-item-details"><strong>{product.name}</strong><small>{product.unit} · {money(salePriceFor(product))}</small><div className="cart-quantity"><button onClick={() => updateQuantity(product, -1)} aria-label="Decrease quantity">−</button><span>{cart[product.id]}</span><button onClick={() => updateQuantity(product, 1)} aria-label="Increase quantity">+</button></div></div><strong className="cart-item-total">{money(salePriceFor(product) * cart[product.id])}</strong></div>)}</div><div className="cart-summary"><div><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div><span>Delivery</span><strong>{subtotal >= DELIVERY_FREE_THRESHOLD ? 'FREE' : money(DELIVERY_FEE)}</strong></div><p>Taxes calculated at checkout</p><div className="cart-grand-total"><span>Estimated total</span><strong>{money(subtotal + (subtotal >= DELIVERY_FREE_THRESHOLD ? 0 : DELIVERY_FEE))}</strong></div><button className="place-order-button" onClick={() => setCheckout(true)}>Continue to checkout <ArrowRight size={16} /></button><p className="checkout-demo-note"><ShieldCheck size={14} /> Secure demo checkout · No payment collected</p></div></> : <div className="cart-empty"><span>🛒</span><h3>Your cart is waiting for something fresh</h3><p>Browse today’s picks and add a few favorites.</p><button className="hero-cta" onClick={() => setCartOpen(false)}>Continue shopping</button></div>}</>}
    </aside></div>}
    {receipt && <Modal title="Order placed — thank you!" description={`${receipt.id} is confirmed and being prepared.`} onClose={() => setReceipt(null)}><div className="order-success"><span><CheckCircle2 size={30} /></span><strong>{money(receipt.total)}</strong><p>{receipt.items} items · {receipt.delivery === 'Pickup' ? 'Ready for pickup soon' : 'Estimated delivery today, 2–4 PM'}</p><div className="success-info">A confirmation has been created in your demo order history. You can find it in the role menu under Admin.</div><Button variant="primary" onClick={() => setReceipt(null)}>Continue shopping</Button></div></Modal>}
  </div>
}

function StoreManagerPage({ products, orders, setOrders, notify }: { products: Product[]; orders: Order[]; setOrders: (value: Order[] | ((current: Order[]) => Order[])) => void; notify: (message: string, tone?: Toast['tone']) => void }) {
  const navigate = useNavigate()
  const activeOrders = orders.filter((order) => !['Delivered', 'Cancelled'].includes(order.status))
  const lowStock = products.filter((product) => product.stock <= product.threshold)
  const advanceOrder = (order: Order) => {
    const index = orderStages.indexOf(order.status)
    const next = orderStages[Math.min(index + 1, orderStages.length - 1)]
    setOrders((current) => current.map((item) => item.id === order.id ? { ...item, status: next } : item))
    notify(`${order.id} moved to ${next}.`)
  }
  return <div className="storefront manager-screen">
    <header className="store-header manager-header"><Link to="/shop" className="store-brand"><span className="brand-mark"><Leaf size={21} fill="currentColor" /></span><span>freshflow</span><i>STORE OPERATIONS</i></Link><div className="manager-header-right"><RoleSwitcher activeRole="Store Manager" /><Link className="button" to="/shop"><ShoppingBag size={15} /> View storefront</Link></div></header>
    <main className="manager-main"><div className="manager-welcome"><div><span className="shop-eyebrow">STORE MANAGER WORKSPACE · HYDERABAD</span><h1>Good morning, Taylor</h1><p>Here’s your store’s snapshot for today. Keep things fresh and orders moving.</p></div><span className="manager-date"><CalendarDays size={15} /> Tuesday, October 27</span></div>
      <div className="manager-stats"><StatCard title="Orders to prepare" value={activeOrders.length.toString()} detail="across today's queue" icon={ShoppingBag} tone="blue" /><StatCard title="Low-stock items" value={lowStock.length.toString()} detail="replenishment suggested" icon={AlertTriangle} tone="amber" /><StatCard title="Today’s sales" value={money(orders.reduce((sum, order) => sum + order.total, 0))} change="+8.4%" detail="vs. last Tuesday" icon={BarChart3} /><StatCard title="Ready for pickup" value={orders.filter((order) => order.status === 'Ready for Dispatch' && order.delivery === 'Pickup').length.toString()} detail="customer collection" icon={PackageCheck} tone="violet" /></div>
      <div className="manager-shortcuts"><button onClick={() => navigate('/inventory')}><span><Package size={18} /></span><strong>Manage inventory</strong><small>Stock, products & alerts</small><ArrowRight size={15} /></button><button onClick={() => navigate('/fulfillment')}><span><Zap size={18} /></span><strong>Fulfillment queue</strong><small>Picking, packing & QC</small><ArrowRight size={15} /></button><button onClick={() => navigate('/suppliers')}><span><Building2 size={18} /></span><strong>Supplier orders</strong><small>Procurement & arrivals</small><ArrowRight size={15} /></button></div>
      <div className="manager-content-grid"><Panel title="Orders needing attention" subtitle="Move orders through your store workflow" action={<Link className="text-link" to="/orders">All orders <ArrowRight size={14} /></Link>}><div className="manager-order-list">{activeOrders.length ? activeOrders.slice(0, 6).map((order) => <div className="manager-order-row" key={order.id}><span className="manager-order-icon"><ShoppingBag size={16} /></span><span><strong>{order.id} · {order.customer}</strong><small>{order.items} items · {order.delivery} · {money(order.total)}</small></span><Badge>{order.status}</Badge><Button className="small-button" onClick={() => advanceOrder(order)}>{order.status === 'Picking' ? 'Finish pick' : order.status === 'Packing' ? 'Ready' : 'Advance'} <ArrowRight size={13} /></Button></div>) : <EmptyState title="Queue is clear" text="New customer orders will appear here." />}</div></Panel>
        <Panel title="Stock to replenish" subtitle="Prioritized by reorder threshold" action={<Link className="text-link" to="/inventory">Inventory <ArrowRight size={14} /></Link>}><div className="manager-stock-list">{lowStock.length ? lowStock.slice(0, 5).map((product) => <div className="manager-stock-row" key={product.id}><span className="product-glyph">{product.category === 'Fruits' ? '🥑' : product.category === 'Vegetables' ? '🥬' : '🥛'}</span><span><strong>{product.name}</strong><small>{product.sku} · reorder at {product.threshold}</small></span><Badge tone={product.stock ? 'low-stock' : 'out-of-stock'}>{`${product.stock} left`}</Badge></div>) : <EmptyState title="Stock looks good" text="No products are below their reorder point." />}</div></Panel></div>
      <div className="manager-demo-note"><ShieldCheck size={15} /> Store Manager access is a frontend demo role. Changes are saved locally in this browser.</div>
    </main>
  </div>
}

function LoginPage({ onSuccess }: { onSuccess: (role: AppRole) => string }) {
  const [visible, setVisible] = useState(false)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [role, setRole] = useState<AppRole>(() => {
    const requestedRole = searchParams.get('role')
    return roleOptions.includes(requestedRole as AppRole) ? requestedRole as AppRole : 'User'
  })
  const { register, handleSubmit, formState: { errors } } = useForm<{ email: string; password: string; remember: boolean }>({ defaultValues: { email: 'shopper@freshflow.com', password: 'freshflow2026', remember: true } })
  const signIn = handleSubmit(() => navigate(onSuccess(role)))
  return <div className="login-page"><div className="login-brand"><span className="brand-mark"><Leaf size={21} fill="currentColor" /></span><span className="brand-copy"><strong>freshflow</strong><small>GROCERY OPERATIONS</small></span></div><div className="login-card"><div className="login-welcome"><div className="eyebrow">WELCOME TO FRESHFLOW</div><h1>Sign in to continue</h1><p>Select a role and sign in to open its workspace.</p></div><form onSubmit={signIn} className="login-form"><label>Choose your role<select className="login-role-select" value={role} onChange={(event) => setRole(event.target.value as AppRole)}>{roleOptions.map((item) => <option key={item}>{item}</option>)}</select></label><label>Email address<input type="email" {...register('email', { required: 'Email is required' })} />{errors.email && <span className="field-error">{errors.email.message}</span>}</label><label>Password<span className="password-input"><input type={visible ? 'text' : 'password'} {...register('password', { required: 'Password is required', minLength: { value: 8, message: 'Password must be at least 8 characters' } })} /><button type="button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)}>{visible ? <EyeOff size={17} /> : <Eye size={17} />}</button></span>{errors.password && <span className="field-error">{errors.password.message}</span>}</label><div className="login-options"><label className="checkbox-label"><input type="checkbox" {...register('remember')} /> Remember me</label><button type="button" className="text-link" onClick={() => window.alert('Please contact your workspace administrator to reset your demo password.')}>Forgot password?</button></div><Button variant="primary" type="submit" className="login-submit">Sign in as {role} <ArrowRight size={16} /></Button></form><div className="login-demo-note"><Sparkles size={14} /> Demo sign-in only. No real account or payment is required.</div></div><div className="login-footer"><span>© 2026 Freshflow Operations</span><span><ShieldCheck size={13} /> Demo workspace · No real account needed</span></div></div>
}

function downloadCsv(filename: string, rows: object[]) {
  if (!rows.length) return
  const headings = Object.keys(rows[0])
  const quote = (value: unknown) => `"${String(value ?? '').replaceAll('"', '""')}"`
  const csv = [headings.map(quote).join(','), ...rows.map((row) => headings.map((heading) => quote((row as Record<string, unknown>)[heading])).join(','))].join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.click()
  URL.revokeObjectURL(url)
}

export default App
