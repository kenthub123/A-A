import { useState, useEffect, useCallback, useRef } from "react";

// ─── DATA ────────────────────────────────────────────────────────────────────
const INITIAL_MENU = {
  meals: [
    { id: "m1", name: "Chicken Adobo", price: 185, image: "🍗", stock: 50, category: "meals", description: "Classic Filipino adobo" },
    { id: "m2", name: "Pork Sinigang", price: 210, image: "🍲", stock: 40, category: "meals", description: "Sour tamarind soup" },
    { id: "m3", name: "Beef Caldereta", price: 235, image: "🥩", stock: 35, category: "meals", description: "Rich tomato beef stew" },
    { id: "m4", name: "Crispy Pata", price: 395, image: "🦵", stock: 20, category: "meals", description: "Deep fried pork knuckle" },
    { id: "m5", name: "Pancit Canton", price: 145, image: "🍜", stock: 60, category: "meals", description: "Stir-fried noodles" },
    { id: "m6", name: "Lechon Kawali", price: 265, image: "🥓", stock: 30, category: "meals", description: "Crispy fried pork belly" },
    { id: "m7", name: "Kare-Kare", price: 280, image: "🥜", stock: 25, category: "meals", description: "Peanut oxtail stew" },
    { id: "m8", name: "Grilled Liempo", price: 220, image: "🍖", stock: 45, category: "meals", description: "Marinated grilled pork" },
  ],
  drinks: [
    { id: "d1", name: "Calamansi Juice", price: 65, image: "🍊", stock: 100, category: "drinks", description: "Fresh squeezed" },
    { id: "d2", name: "Buko Shake", price: 85, image: "🥥", stock: 80, category: "drinks", description: "Fresh coconut shake" },
    { id: "d3", name: "Mango Shake", price: 90, image: "🥭", stock: 75, category: "drinks", description: "Fresh mango blend" },
    { id: "d4", name: "Iced Tea", price: 55, image: "🧋", stock: 120, category: "drinks", description: "Sweet iced tea" },
    { id: "d5", name: "Bottled Water", price: 35, image: "💧", stock: 200, category: "drinks", description: "500ml" },
    { id: "d6", name: "Soft Drink", price: 50, image: "🥤", stock: 150, category: "drinks", description: "Coke / Sprite / Royal" },
  ],
  addons: [
    { id: "a1", name: "Steamed Rice", price: 35, image: "🍚", stock: 500, category: "addons", description: "Per cup" },
    { id: "a2", name: "Garlic Rice", price: 45, image: "🧄", stock: 200, category: "addons", description: "Fried with garlic" },
    { id: "a3", name: "Egg (Fried)", price: 30, image: "🍳", stock: 150, category: "addons", description: "Per piece" },
    { id: "a4", name: "Extra Sauce", price: 20, image: "🫙", stock: 300, category: "addons", description: "Any sauce" },
    { id: "a5", name: "Side Salad", price: 75, image: "🥗", stock: 80, category: "addons", description: "Fresh mixed greens" },
    { id: "a6", name: "Bread Roll", price: 25, image: "🍞", stock: 100, category: "addons", description: "Soft dinner roll" },
  ],
};

const TAX_RATE = 0.12;
const DISCOUNT_OPTIONS = [
  { label: "None", value: 0 },
  { label: "Senior / PWD (20%)", value: 0.2 },
  { label: "Student (10%)", value: 0.1 },
  { label: "Staff (15%)", value: 0.15 },
];

function generateOrderId() {
  return "ORD-" + Date.now().toString().slice(-6);
}

function formatCurrency(amount) {
  return "₱" + Number(amount).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function formatTime(date) {
  return new Date(date).toLocaleTimeString("en-PH", { hour: "2-digit", minute: "2-digit" });
}

function formatDate(date) {
  return new Date(date).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" });
}

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 18 }) => {
  const icons = {
    pos: "M3 3h18v4H3zM3 10h4v11H3zM10 10h11v4H10zM10 17h11v4H10z",
    menu: "M4 6h16M4 12h16M4 18h16",
    cart: "M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4zM3 6h18M16 10a4 4 0 01-8 0",
    receipt: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2M9 12h6M9 16h4",
    chart: "M18 20V10M12 20V4M6 20v-6",
    settings: "M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z",
    plus: "M12 5v14M5 12h14",
    minus: "M5 12h14",
    trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6",
    check: "M20 6L9 17l-5-5",
    x: "M18 6L6 18M6 6l12 12",
    print: "M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2M6 14h12v8H6z",
    search: "M21 21l-4.35-4.35M17 11A6 6 0 115 11a6 6 0 0112 0z",
    user: "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z",
    cash: "M12 1v22M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6",
    card: "M1 4h22v16H1zM1 10h22",
    phone: "M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.79 19.79 0 012.12 4.18 2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z",
    logout: "M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9",
    inventory: "M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82zM7 7h.01",
    back: "M19 12H5M12 19l-7-7 7-7",
    edit: "M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z",
    alert: "M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0zM12 9v4M12 17h.01",
    download: "M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3",
    sun: "M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42M12 17a5 5 0 100-10 5 5 0 000 10z",
    history: "M12 8v4l3 3M3.05 11a9 9 0 108.95-8.95M3 3v5h5",
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={icons[name] || ""} />
    </svg>
  );
};

// ─── TOAST ────────────────────────────────────────────────────────────────────
function useToast() {
  const [toasts, setToasts] = useState([]);
  const show = useCallback((msg, type = "success") => {
    const id = Date.now();
    setToasts(t => [...t, { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 2800);
  }, []);
  return { toasts, show };
}

function ToastContainer({ toasts }) {
  return (
    <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, display: "flex", flexDirection: "column", gap: 8 }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          background: t.type === "error" ? "#dc2626" : t.type === "warn" ? "#d97706" : "#16a34a",
          color: "#fff", padding: "10px 18px", borderRadius: 10, fontSize: 13, fontWeight: 600,
          boxShadow: "0 4px 20px rgba(0,0,0,0.25)", animation: "slideIn .25s ease",
          display: "flex", alignItems: "center", gap: 8
        }}>
          {t.type === "error" ? "✕" : t.type === "warn" ? "⚠" : "✓"} {t.msg}
        </div>
      ))}
    </div>
  );
}

// ─── RECEIPT MODAL ────────────────────────────────────────────────────────────
function ReceiptModal({ order, onClose }) {
  if (!order) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", zIndex: 500, display: "flex", alignItems: "center", justifyContent: "center" }} onClick={onClose}>
      <div style={{ background: "#fff", borderRadius: 16, padding: "32px 28px", width: 360, maxHeight: "90vh", overflowY: "auto", fontFamily: "'Courier New', monospace" }} onClick={e => e.stopPropagation()}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <div style={{ fontSize: 28, marginBottom: 4 }}>🍽️</div>
          <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 2, color: "#b45309" }}>A&A RESTAURANT</div>
          <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2 }}>Your Favorite Filipino Kitchen</div>
          <div style={{ borderTop: "2px dashed #d1d5db", margin: "12px 0" }} />
          <div style={{ fontSize: 12, color: "#374151" }}>
            <div>Order: <b>{order.id}</b></div>
            <div>{order.customerName && `Customer: ${order.customerName}`}</div>
            <div>{formatDate(order.timestamp)} {formatTime(order.timestamp)}</div>
          </div>
          <div style={{ borderTop: "2px dashed #d1d5db", margin: "12px 0" }} />
        </div>
        {order.items.map((item, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 6 }}>
            <span>{item.image} {item.name} × {item.qty}</span>
            <span style={{ fontWeight: 700 }}>{formatCurrency(item.price * item.qty)}</span>
          </div>
        ))}
        <div style={{ borderTop: "2px dashed #d1d5db", margin: "14px 0" }} />
        <div style={{ fontSize: 13 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
          {order.discount > 0 && <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, color: "#16a34a" }}><span>Discount ({(order.discount * 100).toFixed(0)}%)</span><span>-{formatCurrency(order.subtotal * order.discount)}</span></div>}
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}><span>VAT (12%)</span><span>{formatCurrency(order.tax)}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 900, fontSize: 16, marginTop: 8, color: "#b45309" }}><span>TOTAL</span><span>{formatCurrency(order.total)}</span></div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, color: "#6b7280" }}><span>Payment ({order.paymentMethod})</span><span>{formatCurrency(order.amountPaid)}</span></div>
          {order.amountPaid > order.total && <div style={{ display: "flex", justifyContent: "space-between", color: "#2563eb" }}><span>Change</span><span>{formatCurrency(order.amountPaid - order.total)}</span></div>}
        </div>
        <div style={{ borderTop: "2px dashed #d1d5db", margin: "14px 0", textAlign: "center", fontSize: 11, color: "#9ca3af" }}>
          Thank you for dining at A&A Restaurant!<br />Please come again 😊
        </div>
        <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
          <button onClick={() => window.print()} style={{ flex: 1, padding: "10px", background: "#b45309", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <Icon name="print" size={15} /> Print
          </button>
          <button onClick={onClose} style={{ flex: 1, padding: "10px", background: "#f3f4f6", color: "#374151", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 700 }}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── PAYMENT MODAL ────────────────────────────────────────────────────────────
function PaymentModal({ total, onConfirm, onClose }) {
  const [method, setMethod] = useState("cash");
  const [paid, setPaid] = useState("");
  const [gcashRef, setGcashRef] = useState("");
  const [cardLast, setCardLast] = useState("");
  const numericPaid = parseFloat(paid) || 0;
  const change = numericPaid - total;

  const quickAmounts = [total, Math.ceil(total / 100) * 100, Math.ceil(total / 500) * 500, Math.ceil(total / 1000) * 1000]
    .filter((v, i, arr) => arr.indexOf(v) === i).slice(0, 4);

  const canConfirm = method !== "cash" ? true : numericPaid >= total;

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.65)", zIndex: 400, display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ background: "#fff", borderRadius: 20, padding: 28, width: 420, boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "#1f2937" }}>Payment</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#6b7280" }}><Icon name="x" size={20} /></button>
        </div>
        <div style={{ background: "#fef3c7", borderRadius: 12, padding: "14px 20px", textAlign: "center", marginBottom: 20 }}>
          <div style={{ fontSize: 13, color: "#92400e" }}>Total Amount Due</div>
          <div style={{ fontSize: 36, fontWeight: 900, color: "#b45309" }}>{formatCurrency(total)}</div>
        </div>
        <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
          {[["cash", "💵", "Cash"], ["gcash", "📱", "GCash"], ["card", "💳", "Card"]].map(([v, icon, label]) => (
            <button key={v} onClick={() => setMethod(v)} style={{
              flex: 1, padding: "10px 6px", borderRadius: 10, border: `2px solid ${method === v ? "#b45309" : "#e5e7eb"}`,
              background: method === v ? "#fef3c7" : "#f9fafb", cursor: "pointer", fontWeight: 700, fontSize: 13,
              color: method === v ? "#b45309" : "#374151"
            }}>
              <div style={{ fontSize: 20 }}>{icon}</div>
              {label}
            </button>
          ))}
        </div>
        {method === "cash" && (
          <>
            <div style={{ marginBottom: 10 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: "#6b7280", display: "block", marginBottom: 4 }}>AMOUNT RECEIVED</label>
              <input value={paid} onChange={e => setPaid(e.target.value)} type="number" placeholder="Enter amount" style={{ width: "100%", padding: "10px 14px", border: "2px solid #e5e7eb", borderRadius: 10, fontSize: 18, fontWeight: 700, outline: "none", boxSizing: "border-box" }} />
            </div>
            <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
              {quickAmounts.map(amt => (
                <button key={amt} onClick={() => setPaid(String(amt))} style={{ flex: 1, padding: "8px 4px", background: "#f3f4f6", border: "1px solid #e5e7eb", borderRadius: 8, cursor: "pointer", fontSize: 12, fontWeight: 700 }}>
                  ₱{amt}
                </button>
              ))}
            </div>
            {numericPaid >= total && (
              <div style={{ background: "#dcfce7", borderRadius: 10, padding: "10px 14px", textAlign: "center", marginBottom: 14 }}>
                <span style={{ color: "#16a34a", fontWeight: 800, fontSize: 16 }}>Change: {formatCurrency(change)}</span>
              </div>
            )}
          </>
        )}
        {method === "gcash" && (
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: "#6b7280", display: "block", marginBottom: 4 }}>GCASH REFERENCE NO.</label>
            <input value={gcashRef} onChange={e => setGcashRef(e.target.value)} placeholder="e.g. GC1234567890" style={{ width: "100%", padding: "10px 14px", border: "2px solid #e5e7eb", borderRadius: 10, fontSize: 15, outline: "none", boxSizing: "border-box" }} />
          </div>
        )}
        {method === "card" && (
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 12, fontWeight: 700, color: "#6b7280", display: "block", marginBottom: 4 }}>LAST 4 DIGITS</label>
            <input value={cardLast} onChange={e => setCardLast(e.target.value.slice(0, 4))} placeholder="e.g. 4321" maxLength={4} style={{ width: "100%", padding: "10px 14px", border: "2px solid #e5e7eb", borderRadius: 10, fontSize: 18, fontWeight: 700, letterSpacing: 6, outline: "none", boxSizing: "border-box" }} />
          </div>
        )}
        <button onClick={() => canConfirm && onConfirm(method, method === "cash" ? numericPaid : total)} disabled={!canConfirm} style={{
          width: "100%", padding: "14px", background: canConfirm ? "#b45309" : "#d1d5db",
          color: "#fff", border: "none", borderRadius: 12, cursor: canConfirm ? "pointer" : "not-allowed",
          fontWeight: 800, fontSize: 16, letterSpacing: 0.5
        }}>
          Confirm Payment {canConfirm ? "✓" : ""}
        </button>
      </div>
    </div>
  );
}

// ─── ORDER SCREEN ─────────────────────────────────────────────────────────────
function OrderScreen({ menu, setMenu, salesHistory, setSalesHistory, toast, role }) {
  const [activeCategory, setActiveCategory] = useState("meals");
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState("");
  const [discount, setDiscount] = useState(0);
  const [search, setSearch] = useState("");
  const [showPayment, setShowPayment] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [showReceipt, setShowReceipt] = useState(false);

  const allItems = Object.values(menu).flat();
  const items = search
    ? allItems.filter(i => i.name.toLowerCase().includes(search.toLowerCase()))
    : menu[activeCategory] || [];

  const addToCart = (item) => {
    if (item.stock <= 0) { toast.show("Item out of stock!", "warn"); return; }
    setCart(prev => {
      const ex = prev.find(c => c.id === item.id);
      if (ex) {
        if (ex.qty >= item.stock) { toast.show("Max stock reached", "warn"); return prev; }
        return prev.map(c => c.id === item.id ? { ...c, qty: c.qty + 1 } : c);
      }
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(c => c.id === id ? { ...c, qty: Math.max(0, c.qty + delta) } : c).filter(c => c.qty > 0));
  };

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const discountAmt = subtotal * discount;
  const discounted = subtotal - discountAmt;
  const tax = discounted * TAX_RATE;
  const total = discounted + tax;

  const handlePayment = (method, amountPaid) => {
    const order = {
      id: generateOrderId(),
      customerName,
      items: [...cart],
      subtotal,
      discount,
      tax,
      total,
      paymentMethod: method,
      amountPaid,
      timestamp: Date.now(),
      cashier: role,
    };
    setSalesHistory(h => [order, ...h]);
    // Deduct inventory
    setMenu(m => {
      const updated = { ...m };
      Object.keys(updated).forEach(cat => {
        updated[cat] = updated[cat].map(item => {
          const cartItem = cart.find(c => c.id === item.id);
          return cartItem ? { ...item, stock: Math.max(0, item.stock - cartItem.qty) } : item;
        });
      });
      return updated;
    });
    setLastOrder(order);
    setShowPayment(false);
    setCart([]);
    setCustomerName("");
    setDiscount(0);
    setShowReceipt(true);
    toast.show("Order placed successfully!");
  };

  return (
    <div style={{ display: "flex", height: "100%", gap: 0 }}>
      {/* Left: Menu */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Search + Categories */}
        <div style={{ padding: "14px 16px", borderBottom: "1px solid #e5e7eb", background: "#fff" }}>
          <div style={{ position: "relative", marginBottom: 12 }}>
            <Icon name="search" size={15} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search menu..." style={{ width: "100%", padding: "9px 14px 9px 36px", border: "2px solid #e5e7eb", borderRadius: 10, fontSize: 14, outline: "none", boxSizing: "border-box" }} />
            <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#9ca3af" }}><Icon name="search" size={15} /></span>
          </div>
          {!search && (
            <div style={{ display: "flex", gap: 8 }}>
              {[["meals", "🍽️", "Meals"], ["drinks", "🥤", "Drinks"], ["addons", "➕", "Add-ons"]].map(([cat, icon, label]) => (
                <button key={cat} onClick={() => setActiveCategory(cat)} style={{
                  flex: 1, padding: "10px 8px", borderRadius: 10, border: "2px solid transparent",
                  background: activeCategory === cat ? "#b45309" : "#f3f4f6",
                  color: activeCategory === cat ? "#fff" : "#374151",
                  cursor: "pointer", fontWeight: 700, fontSize: 13, transition: "all .2s"
                }}>
                  {icon} {label}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* Menu Grid */}
        <div style={{ flex: 1, overflowY: "auto", padding: 14, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: 12, alignContent: "start" }}>
          {items.map(item => (
            <button key={item.id} onClick={() => addToCart(item)} style={{
              background: item.stock <= 0 ? "#f9fafb" : "#fff",
              border: `2px solid ${item.stock <= 0 ? "#e5e7eb" : "#fde68a"}`,
              borderRadius: 14, padding: "14px 10px", cursor: item.stock <= 0 ? "not-allowed" : "pointer",
              textAlign: "center", position: "relative", transition: "all .15s",
              opacity: item.stock <= 0 ? 0.5 : 1,
              boxShadow: "0 2px 8px rgba(0,0,0,0.06)"
            }}>
              <div style={{ fontSize: 36, marginBottom: 6 }}>{item.image}</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#1f2937", marginBottom: 2, lineHeight: 1.3 }}>{item.name}</div>
              <div style={{ fontSize: 14, fontWeight: 900, color: "#b45309" }}>{formatCurrency(item.price)}</div>
              <div style={{ fontSize: 10, color: item.stock <= 5 ? "#dc2626" : "#9ca3af", marginTop: 2 }}>
                {item.stock <= 0 ? "OUT OF STOCK" : `Stock: ${item.stock}`}
              </div>
              {cart.find(c => c.id === item.id) && (
                <div style={{ position: "absolute", top: -6, right: -6, background: "#b45309", color: "#fff", borderRadius: "50%", width: 20, height: 20, fontSize: 11, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {cart.find(c => c.id === item.id).qty}
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Right: Cart */}
      <div style={{ width: 340, background: "#fff", borderLeft: "1px solid #e5e7eb", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "16px", borderBottom: "1px solid #e5e7eb" }}>
          <div style={{ fontSize: 16, fontWeight: 800, color: "#1f2937", marginBottom: 10, display: "flex", alignItems: "center", gap: 6 }}>
            <Icon name="cart" size={17} /> Current Order
            {cart.length > 0 && <span style={{ background: "#b45309", color: "#fff", borderRadius: 20, padding: "1px 8px", fontSize: 12 }}>{cart.reduce((s, i) => s + i.qty, 0)}</span>}
          </div>
          <input value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Customer name (optional)" style={{ width: "100%", padding: "8px 12px", border: "1.5px solid #e5e7eb", borderRadius: 8, fontSize: 13, outline: "none", boxSizing: "border-box" }} />
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "8px 0" }}>
          {cart.length === 0 ? (
            <div style={{ textAlign: "center", padding: 40, color: "#9ca3af" }}>
              <div style={{ fontSize: 40, marginBottom: 8 }}>🛒</div>
              <div style={{ fontSize: 13 }}>No items yet.<br />Tap menu items to add.</div>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} style={{ display: "flex", alignItems: "center", padding: "8px 14px", gap: 10, borderBottom: "1px solid #f3f4f6" }}>
                <span style={{ fontSize: 22 }}>{item.image}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: "#1f2937", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.name}</div>
                  <div style={{ fontSize: 12, color: "#b45309", fontWeight: 700 }}>{formatCurrency(item.price)}</div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <button onClick={() => updateQty(item.id, -1)} style={{ width: 26, height: 26, borderRadius: 6, border: "1.5px solid #e5e7eb", background: "#f9fafb", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="minus" size={12} /></button>
                  <span style={{ fontSize: 14, fontWeight: 800, minWidth: 18, textAlign: "center" }}>{item.qty}</span>
                  <button onClick={() => updateQty(item.id, 1)} style={{ width: 26, height: 26, borderRadius: 6, border: "1.5px solid #e5e7eb", background: "#f9fafb", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}><Icon name="plus" size={12} /></button>
                </div>
                <div style={{ fontSize: 12, fontWeight: 800, minWidth: 56, textAlign: "right", color: "#1f2937" }}>{formatCurrency(item.price * item.qty)}</div>
              </div>
            ))
          )}
        </div>

        {/* Discount + Totals */}
        <div style={{ padding: "12px 14px", borderTop: "1px solid #e5e7eb", background: "#fafafa" }}>
          <div style={{ marginBottom: 10 }}>
            <select value={discount} onChange={e => setDiscount(parseFloat(e.target.value))} style={{ width: "100%", padding: "8px 10px", border: "1.5px solid #e5e7eb", borderRadius: 8, fontSize: 12, background: "#fff", outline: "none" }}>
              {DISCOUNT_OPTIONS.map(d => <option key={d.value} value={d.value}>{d.label}</option>)}
            </select>
          </div>
          <div style={{ fontSize: 12, color: "#6b7280" }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}><span>Subtotal</span><span style={{ fontWeight: 700 }}>{formatCurrency(subtotal)}</span></div>
            {discount > 0 && <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3, color: "#16a34a" }}><span>Discount</span><span>-{formatCurrency(discountAmt)}</span></div>}
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}><span>VAT (12%)</span><span>{formatCurrency(tax)}</span></div>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 900, color: "#b45309", margin: "8px 0" }}>
            <span>TOTAL</span><span>{formatCurrency(total)}</span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => { setCart([]); setCustomerName(""); setDiscount(0); }} style={{ flex: 1, padding: "10px", background: "#f3f4f6", color: "#374151", border: "none", borderRadius: 10, cursor: "pointer", fontWeight: 700, fontSize: 13 }}>
              Clear
            </button>
            <button onClick={() => cart.length > 0 && setShowPayment(true)} disabled={cart.length === 0} style={{
              flex: 2, padding: "10px", background: cart.length > 0 ? "#b45309" : "#d1d5db",
              color: "#fff", border: "none", borderRadius: 10, cursor: cart.length > 0 ? "pointer" : "not-allowed",
              fontWeight: 800, fontSize: 14
            }}>
              Charge {cart.length > 0 ? formatCurrency(total) : ""}
            </button>
          </div>
        </div>
      </div>

      {showPayment && <PaymentModal total={total} onConfirm={handlePayment} onClose={() => setShowPayment(false)} />}
      {showReceipt && <ReceiptModal order={lastOrder} onClose={() => setShowReceipt(false)} />}
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard({ salesHistory }) {
  const today = new Date().toDateString();
  const todaySales = salesHistory.filter(o => new Date(o.timestamp).toDateString() === today);
  const todayRevenue = todaySales.reduce((s, o) => s + o.total, 0);

  const weekRevenue = salesHistory.filter(o => {
    const d = new Date(o.timestamp);
    const now = new Date();
    const diff = (now - d) / 86400000;
    return diff < 7;
  }).reduce((s, o) => s + o.total, 0);

  const itemCounts = {};
  salesHistory.forEach(o => o.items.forEach(i => { itemCounts[i.name] = (itemCounts[i.name] || 0) + i.qty; }));
  const topItems = Object.entries(itemCounts).sort((a, b) => b[1] - a[1]).slice(0, 5);

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const label = d.toLocaleDateString("en-PH", { weekday: "short" });
    const rev = salesHistory.filter(o => new Date(o.timestamp).toDateString() === d.toDateString()).reduce((s, o) => s + o.total, 0);
    return { label, rev };
  });

  const maxRev = Math.max(...last7Days.map(d => d.rev), 1);

  return (
    <div style={{ padding: 24, overflowY: "auto", height: "100%" }}>
      <h2 style={{ margin: "0 0 20px", fontSize: 22, fontWeight: 800, color: "#1f2937" }}>Sales Dashboard</h2>

      {/* KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 24 }}>
        {[
          { label: "Today's Revenue", value: formatCurrency(todayRevenue), icon: "💰", color: "#b45309", bg: "#fef3c7" },
          { label: "Orders Today", value: todaySales.length, icon: "📋", color: "#2563eb", bg: "#dbeafe" },
          { label: "Weekly Revenue", value: formatCurrency(weekRevenue), icon: "📈", color: "#16a34a", bg: "#dcfce7" },
          { label: "Total Orders", value: salesHistory.length, icon: "🧾", color: "#7c3aed", bg: "#ede9fe" },
        ].map((kpi, i) => (
          <div key={i} style={{ background: "#fff", borderRadius: 14, padding: "18px 20px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)", border: `1px solid ${kpi.bg}` }}>
            <div style={{ fontSize: 28, marginBottom: 6 }}>{kpi.icon}</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: kpi.color }}>{kpi.value}</div>
            <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>{kpi.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 24 }}>
        {/* Weekly Chart */}
        <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 800, color: "#374151" }}>7-Day Revenue</h3>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 120 }}>
            {last7Days.map((d, i) => (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <div style={{ fontSize: 9, color: "#6b7280" }}>{d.rev > 0 ? "₱" + Math.round(d.rev / 1000) + "k" : ""}</div>
                <div style={{ width: "100%", background: d.rev > 0 ? "#b45309" : "#f3f4f6", borderRadius: "4px 4px 0 0", height: Math.max(4, (d.rev / maxRev) * 90), transition: "height .5s" }} />
                <div style={{ fontSize: 10, color: "#6b7280", fontWeight: 700 }}>{d.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Items */}
        <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
          <h3 style={{ margin: "0 0 16px", fontSize: 14, fontWeight: 800, color: "#374151" }}>Top Selling Items</h3>
          {topItems.length === 0 ? <div style={{ color: "#9ca3af", fontSize: 13 }}>No sales yet.</div> : topItems.map(([name, qty], i) => (
            <div key={name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ width: 20, height: 20, borderRadius: "50%", background: "#fde68a", color: "#b45309", fontSize: 10, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
                <span style={{ fontSize: 13, color: "#1f2937" }}>{name}</span>
              </div>
              <span style={{ fontSize: 13, fontWeight: 800, color: "#b45309" }}>{qty} sold</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Orders */}
      <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
        <h3 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 800, color: "#374151" }}>Recent Orders</h3>
        {salesHistory.length === 0 ? <div style={{ color: "#9ca3af", fontSize: 13 }}>No orders yet.</div> : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#fef3c7" }}>
                  {["Order ID", "Customer", "Items", "Total", "Payment", "Time"].map(h => (
                    <th key={h} style={{ padding: "8px 12px", textAlign: "left", fontWeight: 700, color: "#92400e", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {salesHistory.slice(0, 10).map((o, i) => (
                  <tr key={o.id} style={{ background: i % 2 === 0 ? "#fff" : "#fafafa", borderBottom: "1px solid #f3f4f6" }}>
                    <td style={{ padding: "8px 12px", fontWeight: 700, color: "#b45309" }}>{o.id}</td>
                    <td style={{ padding: "8px 12px" }}>{o.customerName || "—"}</td>
                    <td style={{ padding: "8px 12px" }}>{o.items.length} item(s)</td>
                    <td style={{ padding: "8px 12px", fontWeight: 700 }}>{formatCurrency(o.total)}</td>
                    <td style={{ padding: "8px 12px" }}><span style={{ background: "#f3f4f6", padding: "2px 8px", borderRadius: 6, fontSize: 11, fontWeight: 700 }}>{o.paymentMethod.toUpperCase()}</span></td>
                    <td style={{ padding: "8px 12px", color: "#6b7280" }}>{formatTime(o.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── REPORTS SCREEN ───────────────────────────────────────────────────────────
function ReportsScreen({ salesHistory }) {
  const [range, setRange] = useState("today");
  const [search, setSearch] = useState("");

  const now = new Date();
  const filtered = salesHistory.filter(o => {
    const d = new Date(o.timestamp);
    if (range === "today") return d.toDateString() === now.toDateString();
    if (range === "week") return (now - d) / 86400000 < 7;
    if (range === "month") return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    return true;
  }).filter(o => !search || o.id.includes(search) || (o.customerName || "").toLowerCase().includes(search.toLowerCase()));

  const totalRev = filtered.reduce((s, o) => s + o.total, 0);
  const totalTax = filtered.reduce((s, o) => s + o.tax, 0);

  const itemBreakdown = {};
  filtered.forEach(o => o.items.forEach(i => {
    if (!itemBreakdown[i.id]) itemBreakdown[i.id] = { ...i, totalQty: 0, totalRevenue: 0 };
    itemBreakdown[i.id].totalQty += i.qty;
    itemBreakdown[i.id].totalRevenue += i.price * i.qty;
  }));

  return (
    <div style={{ padding: 24, overflowY: "auto", height: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#1f2937" }}>Sales Reports</h2>
        <div style={{ display: "flex", gap: 8 }}>
          {[["today", "Today"], ["week", "This Week"], ["month", "This Month"], ["all", "All Time"]].map(([v, l]) => (
            <button key={v} onClick={() => setRange(v)} style={{ padding: "7px 14px", borderRadius: 8, border: "2px solid transparent", background: range === v ? "#b45309" : "#f3f4f6", color: range === v ? "#fff" : "#374151", cursor: "pointer", fontWeight: 700, fontSize: 12 }}>{l}</button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 20 }}>
        {[
          { label: "Total Revenue", value: formatCurrency(totalRev), color: "#b45309" },
          { label: "Orders", value: filtered.length, color: "#2563eb" },
          { label: "Tax Collected", value: formatCurrency(totalTax), color: "#16a34a" },
        ].map((k, i) => (
          <div key={i} style={{ background: "#fff", borderRadius: 12, padding: "16px 20px", boxShadow: "0 2px 10px rgba(0,0,0,0.06)" }}>
            <div style={{ fontSize: 22, fontWeight: 900, color: k.color }}>{k.value}</div>
            <div style={{ fontSize: 12, color: "#6b7280" }}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Item Breakdown */}
      <div style={{ background: "#fff", borderRadius: 14, padding: 20, marginBottom: 20, boxShadow: "0 2px 10px rgba(0,0,0,0.06)" }}>
        <h3 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 800 }}>Item Breakdown</h3>
        {Object.values(itemBreakdown).length === 0 ? <div style={{ color: "#9ca3af", fontSize: 13 }}>No data.</div> : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead><tr style={{ background: "#fef3c7" }}>
              {["Item", "Qty Sold", "Revenue", "Avg Price"].map(h => <th key={h} style={{ padding: "8px 12px", textAlign: "left", fontWeight: 700, color: "#92400e" }}>{h}</th>)}
            </tr></thead>
            <tbody>
              {Object.values(itemBreakdown).sort((a, b) => b.totalQty - a.totalQty).map((item, i) => (
                <tr key={item.id} style={{ background: i % 2 === 0 ? "#fff" : "#fafafa", borderBottom: "1px solid #f3f4f6" }}>
                  <td style={{ padding: "8px 12px" }}>{item.image} {item.name}</td>
                  <td style={{ padding: "8px 12px", fontWeight: 700 }}>{item.totalQty}</td>
                  <td style={{ padding: "8px 12px", fontWeight: 700, color: "#b45309" }}>{formatCurrency(item.totalRevenue)}</td>
                  <td style={{ padding: "8px 12px", color: "#6b7280" }}>{formatCurrency(item.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Order History */}
      <div style={{ background: "#fff", borderRadius: 14, padding: 20, boxShadow: "0 2px 10px rgba(0,0,0,0.06)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h3 style={{ margin: 0, fontSize: 14, fontWeight: 800 }}>Order History</h3>
          <div style={{ position: "relative" }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search order / customer..." style={{ padding: "7px 12px 7px 32px", border: "1.5px solid #e5e7eb", borderRadius: 8, fontSize: 13, outline: "none" }} />
            <span style={{ position: "absolute", left: 9, top: "50%", transform: "translateY(-50%)", color: "#9ca3af" }}><Icon name="search" size={14} /></span>
          </div>
        </div>
        {filtered.length === 0 ? <div style={{ color: "#9ca3af", fontSize: 13 }}>No orders found.</div> : (
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead><tr style={{ background: "#fef3c7" }}>
              {["Order ID", "Customer", "Items", "Subtotal", "Discount", "Tax", "Total", "Payment", "Date & Time"].map(h => (
                <th key={h} style={{ padding: "7px 10px", textAlign: "left", fontWeight: 700, color: "#92400e", whiteSpace: "nowrap" }}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {filtered.map((o, i) => (
                <tr key={o.id} style={{ background: i % 2 === 0 ? "#fff" : "#fafafa", borderBottom: "1px solid #f3f4f6" }}>
                  <td style={{ padding: "7px 10px", fontWeight: 700, color: "#b45309" }}>{o.id}</td>
                  <td style={{ padding: "7px 10px" }}>{o.customerName || "—"}</td>
                  <td style={{ padding: "7px 10px" }}>{o.items.map(i => `${i.name}×${i.qty}`).join(", ")}</td>
                  <td style={{ padding: "7px 10px" }}>{formatCurrency(o.subtotal)}</td>
                  <td style={{ padding: "7px 10px", color: "#16a34a" }}>{o.discount > 0 ? `-${(o.discount * 100).toFixed(0)}%` : "—"}</td>
                  <td style={{ padding: "7px 10px" }}>{formatCurrency(o.tax)}</td>
                  <td style={{ padding: "7px 10px", fontWeight: 700 }}>{formatCurrency(o.total)}</td>
                  <td style={{ padding: "7px 10px" }}><span style={{ background: "#f3f4f6", padding: "2px 6px", borderRadius: 4, fontSize: 11 }}>{o.paymentMethod.toUpperCase()}</span></td>
                  <td style={{ padding: "7px 10px", color: "#6b7280" }}>{formatDate(o.timestamp)} {formatTime(o.timestamp)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

// ─── INVENTORY SCREEN ─────────────────────────────────────────────────────────
function InventoryScreen({ menu }) {
  const all = Object.values(menu).flat();
  const lowStock = all.filter(i => i.stock <= 10);
  return (
    <div style={{ padding: 24, overflowY: "auto", height: "100%" }}>
      <h2 style={{ margin: "0 0 20px", fontSize: 22, fontWeight: 800, color: "#1f2937" }}>Inventory</h2>
      {lowStock.length > 0 && (
        <div style={{ background: "#fef2f2", border: "1.5px solid #fecaca", borderRadius: 12, padding: "12px 16px", marginBottom: 20, display: "flex", alignItems: "center", gap: 10 }}>
          <Icon name="alert" size={16} /><span style={{ color: "#dc2626", fontWeight: 700, fontSize: 13 }}>{lowStock.length} item(s) are low in stock!</span>
        </div>
      )}
      {["meals", "drinks", "addons"].map(cat => (
        <div key={cat} style={{ background: "#fff", borderRadius: 14, padding: 20, marginBottom: 16, boxShadow: "0 2px 10px rgba(0,0,0,0.06)" }}>
          <h3 style={{ margin: "0 0 14px", fontSize: 14, fontWeight: 800, textTransform: "capitalize" }}>{cat}</h3>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead><tr style={{ background: "#fef3c7" }}>
              {["Item", "Price", "Stock", "Status"].map(h => <th key={h} style={{ padding: "7px 12px", textAlign: "left", fontWeight: 700, color: "#92400e" }}>{h}</th>)}
            </tr></thead>
            <tbody>
              {menu[cat].map((item, i) => (
                <tr key={item.id} style={{ background: i % 2 === 0 ? "#fff" : "#fafafa", borderBottom: "1px solid #f3f4f6" }}>
                  <td style={{ padding: "8px 12px" }}>{item.image} {item.name}</td>
                  <td style={{ padding: "8px 12px", fontWeight: 700, color: "#b45309" }}>{formatCurrency(item.price)}</td>
                  <td style={{ padding: "8px 12px", fontWeight: 700 }}>{item.stock}</td>
                  <td style={{ padding: "8px 12px" }}>
                    <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700, background: item.stock === 0 ? "#fee2e2" : item.stock <= 10 ? "#fef3c7" : "#dcfce7", color: item.stock === 0 ? "#dc2626" : item.stock <= 10 ? "#d97706" : "#16a34a" }}>
                      {item.stock === 0 ? "OUT" : item.stock <= 10 ? "LOW" : "OK"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}

// ─── ADMIN SCREEN ─────────────────────────────────────────────────────────────
function AdminScreen({ menu, setMenu, toast }) {
  const [editItem, setEditItem] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", price: "", stock: "", category: "meals", image: "🍽️", description: "" });
  const [activeTab, setActiveTab] = useState("meals");

  const openAdd = () => { setForm({ name: "", price: "", stock: "", category: activeTab, image: "🍽️", description: "" }); setEditItem(null); setShowForm(true); };
  const openEdit = (item) => { setForm({ ...item, price: String(item.price), stock: String(item.stock) }); setEditItem(item.id); setShowForm(true); };

  const saveItem = () => {
    if (!form.name || !form.price || !form.stock) { toast.show("Fill all required fields", "error"); return; }
    const item = { ...form, price: parseFloat(form.price), stock: parseInt(form.stock), id: editItem || (form.category[0] + Date.now()) };
    setMenu(m => {
      const updated = { ...m };
      if (editItem) {
        Object.keys(updated).forEach(cat => { updated[cat] = updated[cat].map(i => i.id === editItem ? item : i); });
      } else {
        updated[form.category] = [...updated[form.category], item];
      }
      return updated;
    });
    toast.show(editItem ? "Item updated!" : "Item added!");
    setShowForm(false);
  };

  const deleteItem = (id) => {
    setMenu(m => { const u = { ...m }; Object.keys(u).forEach(c => { u[c] = u[c].filter(i => i.id !== id); }); return u; });
    toast.show("Item deleted!", "warn");
  };

  return (
    <div style={{ padding: 24, overflowY: "auto", height: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Menu Management</h2>
        <button onClick={openAdd} style={{ padding: "10px 18px", background: "#b45309", color: "#fff", border: "none", borderRadius: 10, cursor: "pointer", fontWeight: 700, display: "flex", alignItems: "center", gap: 6 }}>
          <Icon name="plus" size={15} /> Add Item
        </button>
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
        {["meals", "drinks", "addons"].map(cat => (
          <button key={cat} onClick={() => setActiveTab(cat)} style={{ padding: "8px 18px", borderRadius: 8, border: "2px solid transparent", background: activeTab === cat ? "#b45309" : "#f3f4f6", color: activeTab === cat ? "#fff" : "#374151", cursor: "pointer", fontWeight: 700, fontSize: 13, textTransform: "capitalize" }}>{cat}</button>
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: 12 }}>
        {(menu[activeTab] || []).map(item => (
          <div key={item.id} style={{ background: "#fff", borderRadius: 14, padding: 16, boxShadow: "0 2px 10px rgba(0,0,0,0.06)", border: "1px solid #f3f4f6" }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>{item.image}</div>
            <div style={{ fontWeight: 800, fontSize: 14, marginBottom: 2 }}>{item.name}</div>
            <div style={{ fontSize: 12, color: "#6b7280", marginBottom: 6 }}>{item.description}</div>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <span style={{ fontWeight: 900, color: "#b45309" }}>{formatCurrency(item.price)}</span>
              <span style={{ fontSize: 12, color: item.stock <= 10 ? "#dc2626" : "#16a34a", fontWeight: 700 }}>Stock: {item.stock}</span>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button onClick={() => openEdit(item)} style={{ flex: 1, padding: "7px", background: "#dbeafe", color: "#2563eb", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 700, fontSize: 12 }}>Edit</button>
              <button onClick={() => deleteItem(item.id)} style={{ flex: 1, padding: "7px", background: "#fee2e2", color: "#dc2626", border: "none", borderRadius: 8, cursor: "pointer", fontWeight: 700, fontSize: 12 }}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      {showForm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", zIndex: 400, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ background: "#fff", borderRadius: 16, padding: 28, width: 400, boxShadow: "0 20px 60px rgba(0,0,0,0.3)" }}>
            <h3 style={{ margin: "0 0 18px", fontSize: 18, fontWeight: 800 }}>{editItem ? "Edit Item" : "Add New Item"}</h3>
            {[
              ["Item Name *", "name", "text"],
              ["Price (₱) *", "price", "number"],
              ["Stock *", "stock", "number"],
              ["Emoji Icon", "image", "text"],
              ["Description", "description", "text"],
            ].map(([label, key, type]) => (
              <div key={key} style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 11, fontWeight: 700, color: "#6b7280", display: "block", marginBottom: 3 }}>{label}</label>
                <input value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} type={type} style={{ width: "100%", padding: "9px 12px", border: "1.5px solid #e5e7eb", borderRadius: 8, fontSize: 14, outline: "none", boxSizing: "border-box" }} />
              </div>
            ))}
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 11, fontWeight: 700, color: "#6b7280", display: "block", marginBottom: 3 }}>Category</label>
              <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} style={{ width: "100%", padding: "9px 12px", border: "1.5px solid #e5e7eb", borderRadius: 8, fontSize: 14, outline: "none" }}>
                <option value="meals">Meals</option>
                <option value="drinks">Drinks</option>
                <option value="addons">Add-ons</option>
              </select>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setShowForm(false)} style={{ flex: 1, padding: "10px", background: "#f3f4f6", color: "#374151", border: "none", borderRadius: 10, cursor: "pointer", fontWeight: 700 }}>Cancel</button>
              <button onClick={saveItem} style={{ flex: 2, padding: "10px", background: "#b45309", color: "#fff", border: "none", borderRadius: 10, cursor: "pointer", fontWeight: 800 }}>{editItem ? "Save Changes" : "Add Item"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── LOGIN ─────────────────────────────────────────────────────────────────────
function Login({ onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const USERS = { admin: { password: "admin123", role: "admin" }, cashier: { password: "cash123", role: "cashier" } };

  const handleLogin = () => {
    const user = USERS[username.toLowerCase()];
    if (user && user.password === password) { onLogin(username, user.role); }
    else { setError("Invalid credentials. Try admin/admin123 or cashier/cash123"); }
  };

  return (
    <div style={{ minHeight: "100vh", background: "linear-gradient(135deg, #78350f 0%, #b45309 50%, #d97706 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Segoe UI', sans-serif" }}>
      <div style={{ background: "#fff", borderRadius: 24, padding: "44px 40px", width: 380, boxShadow: "0 32px 80px rgba(0,0,0,0.35)", textAlign: "center" }}>
        <div style={{ fontSize: 52, marginBottom: 8 }}>🍽️</div>
        <h1 style={{ margin: "0 0 4px", fontSize: 26, fontWeight: 900, color: "#1f2937", letterSpacing: -0.5 }}>A&A Restaurant</h1>
        <p style={{ margin: "0 0 28px", color: "#9ca3af", fontSize: 13, fontWeight: 500 }}>Point of Sale System</p>
        <div style={{ marginBottom: 14 }}>
          <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" style={{ width: "100%", padding: "12px 16px", border: "2px solid #e5e7eb", borderRadius: 12, fontSize: 15, outline: "none", boxSizing: "border-box", marginBottom: 10 }} />
          <input value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === "Enter" && handleLogin()} type="password" placeholder="Password" style={{ width: "100%", padding: "12px 16px", border: "2px solid #e5e7eb", borderRadius: 12, fontSize: 15, outline: "none", boxSizing: "border-box" }} />
        </div>
        {error && <div style={{ color: "#dc2626", fontSize: 12, marginBottom: 12, background: "#fee2e2", padding: "8px 12px", borderRadius: 8 }}>{error}</div>}
        <button onClick={handleLogin} style={{ width: "100%", padding: "13px", background: "linear-gradient(135deg, #b45309, #d97706)", color: "#fff", border: "none", borderRadius: 12, cursor: "pointer", fontWeight: 800, fontSize: 16, letterSpacing: 0.3 }}>
          Sign In →
        </button>
        <div style={{ marginTop: 18, fontSize: 11, color: "#9ca3af" }}>
          Demo: <b>admin</b>/admin123 · <b>cashier</b>/cash123
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [activeScreen, setActiveScreen] = useState("order");
  const [menu, setMenu] = useState(INITIAL_MENU);
  const [salesHistory, setSalesHistory] = useState([]);
  const toast = useToast();

  const navItems = [
    { id: "order", icon: "pos", label: "Order" },
    { id: "dashboard", icon: "chart", label: "Dashboard" },
    { id: "reports", icon: "receipt", label: "Reports" },
    { id: "inventory", icon: "inventory", label: "Inventory" },
    ...(role === "admin" ? [{ id: "admin", icon: "settings", label: "Admin" }] : []),
  ];

  if (!user) return <Login onLogin={(u, r) => { setUser(u); setRole(r); }} />;

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'Segoe UI', -apple-system, sans-serif", background: "#f8f7f4", color: "#1f2937" }}>
      <style>{`
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 10px; }
        @keyframes slideIn { from { transform: translateX(40px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
        button:active { transform: scale(0.97); }
      `}</style>
      <ToastContainer toasts={toast.toasts} />

      {/* Sidebar */}
      <div style={{ width: 72, background: "linear-gradient(180deg, #78350f 0%, #b45309 100%)", display: "flex", flexDirection: "column", alignItems: "center", padding: "16px 0", gap: 4 }}>
        <div style={{ fontSize: 26, marginBottom: 16 }}>🍽️</div>
        {navItems.map(n => (
          <button key={n.id} onClick={() => setActiveScreen(n.id)} style={{
            width: 52, height: 52, borderRadius: 14, border: "none", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3,
            background: activeScreen === n.id ? "rgba(255,255,255,0.2)" : "transparent",
            color: "#fff", cursor: "pointer", transition: "all .2s"
          }}>
            <Icon name={n.icon} size={19} />
            <span style={{ fontSize: 9, fontWeight: 700, opacity: 0.85 }}>{n.label}</span>
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <div style={{ textAlign: "center", padding: "8px 4px", borderTop: "1px solid rgba(255,255,255,0.15)", width: "100%" }}>
          <div style={{ width: 34, height: 34, borderRadius: "50%", background: "rgba(255,255,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 4px" }}>
            <Icon name="user" size={16} />
          </div>
          <div style={{ fontSize: 8, color: "#fde68a", fontWeight: 700 }}>{user.toUpperCase()}</div>
          <div style={{ fontSize: 8, color: "rgba(255,255,255,0.6)" }}>{role}</div>
          <button onClick={() => setUser(null)} style={{ marginTop: 6, background: "none", border: "none", color: "rgba(255,255,255,0.7)", cursor: "pointer" }}>
            <Icon name="logout" size={14} />
          </button>
        </div>
      </div>

      {/* Header */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        <div style={{ background: "#fff", borderBottom: "1px solid #e5e7eb", padding: "12px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: 56 }}>
          <div>
            <span style={{ fontWeight: 800, fontSize: 16, color: "#1f2937" }}>
              {navItems.find(n => n.id === activeScreen)?.label}
            </span>
            <span style={{ color: "#9ca3af", fontSize: 12, marginLeft: 12 }}>
              {new Date().toLocaleDateString("en-PH", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </span>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ background: "#fef3c7", color: "#b45309", padding: "4px 10px", borderRadius: 20, fontSize: 11, fontWeight: 700 }}>
              {role === "admin" ? "👑 Admin" : "🧾 Cashier"}
            </span>
            <span style={{ fontSize: 12, color: "#6b7280" }}>
              {salesHistory.filter(o => new Date(o.timestamp).toDateString() === new Date().toDateString()).length} orders today
            </span>
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1, overflow: "hidden" }}>
          {activeScreen === "order" && <OrderScreen menu={menu} setMenu={setMenu} salesHistory={salesHistory} setSalesHistory={setSalesHistory} toast={toast} role={role} />}
          {activeScreen === "dashboard" && <Dashboard salesHistory={salesHistory} />}
          {activeScreen === "reports" && <ReportsScreen salesHistory={salesHistory} />}
          {activeScreen === "inventory" && <InventoryScreen menu={menu} />}
          {activeScreen === "admin" && role === "admin" && <AdminScreen menu={menu} setMenu={setMenu} toast={toast} />}
        </div>
      </div>
    </div>
  );
}
