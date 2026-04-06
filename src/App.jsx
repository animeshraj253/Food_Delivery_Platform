import { useState, useEffect } from "react";

const theme = {
  bg: "#0a0a0a",
  surface: "#141414",
  card: "#1c1c1c",
  accent: "#ff6b2b",
  accentLight: "#ff8c5a",
  accentGlow: "rgba(255,107,43,0.15)",
  text: "#f0ece6",
  textMuted: "#888",
  border: "#2a2a2a",
  success: "#22c55e",
};

const fonts = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
`;

const css = `
  ${fonts}
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: ${theme.bg}; color: ${theme.text}; font-family: 'DM Sans', sans-serif; }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(24px); }
    to { opacity: 1; transform: translateY(0); }
  }
  @keyframes fadeIn {
    from { opacity: 0; } to { opacity: 1; }
  }
  @keyframes pulse {
    0%,100% { transform: scale(1); } 50% { transform: scale(1.05); }
  }
  @keyframes shimmer {
    0% { background-position: -200% center; }
    100% { background-position: 200% center; }
  }
  @keyframes slideIn {
    from { transform: translateX(100%); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }

  .fade-up { animation: fadeUp 0.6s ease forwards; }
  .fade-in { animation: fadeIn 0.4s ease forwards; }

  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: ${theme.bg}; }
  ::-webkit-scrollbar-thumb { background: ${theme.border}; border-radius: 3px; }
`;

// ─── DATA ────────────────────────────────────────────────────────────────────

const FOODS = [
  { id: 1, name: "Spicy Margherita", category: "Pizza", price: 349, rating: 4.8, time: "25–30", emoji: "🍕", desc: "San Marzano tomatoes, fresh buffalo mozzarella, basil, chili flakes", tag: "Bestseller" },
  { id: 2, name: "Dragon Ramen", category: "Noodles", price: 299, rating: 4.9, time: "20–25", emoji: "🍜", desc: "Rich pork broth, chashu pork, soft egg, nori, bamboo shoots", tag: "Hot 🔥" },
  { id: 3, name: "Avocado Smash Burger", category: "Burgers", price: 389, rating: 4.7, time: "15–20", emoji: "🍔", desc: "Double smash patty, avocado cream, pickled onions, truffle aioli", tag: "New" },
  { id: 4, name: "Butter Chicken Bowl", category: "Indian", price: 279, rating: 4.8, time: "30–35", emoji: "🍛", desc: "Tender chicken in rich tomato-butter gravy, basmati rice, naan", tag: "Bestseller" },
  { id: 5, name: "Truffle Pasta", category: "Italian", price: 429, rating: 4.6, time: "20–25", emoji: "🍝", desc: "Fresh tagliatelle, black truffle, parmesan, brown butter, herbs", tag: "Chef's Pick" },
  { id: 6, name: "Korean BBQ Platter", category: "Korean", price: 499, rating: 4.9, time: "35–40", emoji: "🥩", desc: "Bulgogi, galbi ribs, kimchi, steamed rice, banchan assortment", tag: "Hot 🔥" },
  { id: 7, name: "Mango Tango Smoothie Bowl", category: "Healthy", price: 199, rating: 4.5, time: "10–15", emoji: "🥭", desc: "Alphonso mango, acai, granola, chia seeds, coconut flakes", tag: "Vegan" },
  { id: 8, name: "Crispy Fish Tacos", category: "Mexican", price: 329, rating: 4.7, time: "20–25", emoji: "🌮", desc: "Beer-battered fish, chipotle slaw, mango salsa, corn tortillas", tag: "New" },
];

const CATEGORIES = ["All", "Pizza", "Noodles", "Burgers", "Indian", "Italian", "Korean", "Healthy", "Mexican"];

// ─── HELPERS ─────────────────────────────────────────────────────────────────

const Btn = ({ children, onClick, style = {}, variant = "primary", disabled = false }) => {
  const base = {
    padding: "12px 28px",
    borderRadius: "50px",
    border: "none",
    cursor: disabled ? "not-allowed" : "pointer",
    fontFamily: "'DM Sans', sans-serif",
    fontWeight: 600,
    fontSize: "15px",
    transition: "all 0.2s",
    opacity: disabled ? 0.5 : 1,
  };
  const variants = {
    primary: { background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentLight})`, color: "#fff", boxShadow: `0 4px 20px rgba(255,107,43,0.35)` },
    outline: { background: "transparent", color: theme.accent, border: `1.5px solid ${theme.accent}` },
    ghost: { background: theme.card, color: theme.text },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{ ...base, ...variants[variant], ...style }}
      onMouseEnter={e => { if (!disabled) e.target.style.transform = "translateY(-2px)"; e.target.style.boxShadow = variant === "primary" ? `0 8px 30px rgba(255,107,43,0.5)` : "none"; }}
      onMouseLeave={e => { e.target.style.transform = ""; e.target.style.boxShadow = variant === "primary" ? `0 4px 20px rgba(255,107,43,0.35)` : "none"; }}>
      {children}
    </button>
  );
};

const Tag = ({ label }) => (
  <span style={{ background: theme.accentGlow, color: theme.accentLight, padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: 600, border: `1px solid ${theme.accent}30` }}>
    {label}
  </span>
);

const StarRating = ({ rating }) => (
  <span style={{ color: "#facc15", fontSize: "13px", fontWeight: 600 }}>
    ★ {rating}
  </span>
);

// ─── NAVBAR ──────────────────────────────────────────────────────────────────

const Navbar = ({ page, setPage, cart, user, setUser }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  return (
    <nav style={{
      position: "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      background: "rgba(10,10,10,0.85)", backdropFilter: "blur(16px)",
      borderBottom: `1px solid ${theme.border}`,
      padding: "0 5%", height: "68px", display: "flex", alignItems: "center", justifyContent: "space-between"
    }}>
      <div onClick={() => setPage("home")} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ fontSize: "26px" }}>🔥</span>
        <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", fontWeight: 800, color: theme.accent }}>FlameEats</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        {["home", "foods", "orders"].map(p => (
          <button key={p} onClick={() => setPage(p)} style={{
            background: page === p ? theme.accentGlow : "transparent",
            color: page === p ? theme.accent : theme.textMuted,
            border: page === p ? `1px solid ${theme.accent}30` : "1px solid transparent",
            padding: "8px 18px", borderRadius: "50px", cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif", fontWeight: 500, fontSize: "14px",
            textTransform: "capitalize", transition: "all 0.2s"
          }}>{p === "home" ? "Home" : p === "foods" ? "Menu" : "Orders"}</button>
        ))}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <button onClick={() => setPage("foods")} style={{
          background: theme.card, border: `1px solid ${theme.border}`,
          borderRadius: "50px", padding: "8px 18px", cursor: "pointer",
          color: theme.text, fontFamily: "'DM Sans', sans-serif", fontSize: "14px",
          display: "flex", alignItems: "center", gap: "8px", position: "relative"
        }}>
          🛒 Cart {cartCount > 0 && (
            <span style={{
              background: theme.accent, color: "#fff", borderRadius: "50%",
              width: "20px", height: "20px", display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "11px", fontWeight: 700
            }}>{cartCount}</span>
          )}
        </button>
        {user ? (
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{
              width: "36px", height: "36px", borderRadius: "50%",
              background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentLight})`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 700, fontSize: "14px", cursor: "pointer"
            }} onClick={() => setUser(null)}>{user.name[0].toUpperCase()}</div>
          </div>
        ) : (
          <Btn onClick={() => setPage("auth")} style={{ padding: "9px 22px", fontSize: "14px" }}>Sign In</Btn>
        )}
      </div>
    </nav>
  );
};

// ─── HOME PAGE ───────────────────────────────────────────────────────────────

const HomePage = ({ setPage }) => {
  const stats = [{ val: "50K+", label: "Happy Customers" }, { val: "200+", label: "Menu Items" }, { val: "30min", label: "Avg Delivery" }, { val: "4.9★", label: "App Rating" }];

  return (
    <div style={{ minHeight: "100vh", paddingTop: "68px" }}>
      {/* HERO */}
      <section style={{
        padding: "100px 5% 80px", display: "grid", gridTemplateColumns: "1fr 1fr",
        gap: "60px", alignItems: "center", position: "relative", overflow: "hidden"
      }}>
        <div style={{
          position: "absolute", top: "-200px", right: "-200px", width: "700px", height: "700px",
          borderRadius: "50%", background: `radial-gradient(circle, ${theme.accentGlow} 0%, transparent 70%)`,
          pointerEvents: "none"
        }} />
        <div className="fade-up">
          <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: theme.accentGlow, border: `1px solid ${theme.accent}40`, borderRadius: "50px", padding: "6px 16px", marginBottom: "24px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: theme.accent, animation: "pulse 2s infinite" }} />
            <span style={{ color: theme.accentLight, fontSize: "13px", fontWeight: 600 }}>Live Delivery in Bhopal</span>
          </div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "clamp(40px, 5vw, 68px)", fontWeight: 800, lineHeight: 1.1, marginBottom: "20px" }}>
            Food That <span style={{ color: theme.accent, display: "block" }}>Ignites Your</span> Craving
          </h1>
          <p style={{ color: theme.textMuted, fontSize: "17px", lineHeight: 1.7, maxWidth: "460px", marginBottom: "36px" }}>
            Restaurant-quality dishes delivered to your door in under 30 minutes. Over 200 handpicked dishes from the city's finest kitchens.
          </p>
          <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
            <Btn onClick={() => setPage("foods")} style={{ fontSize: "16px", padding: "14px 32px" }}>Explore Menu →</Btn>
            <Btn onClick={() => setPage("auth")} variant="outline" style={{ fontSize: "16px", padding: "14px 32px" }}>Sign Up Free</Btn>
          </div>
        </div>

        <div className="fade-up" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
          {FOODS.slice(0, 4).map((f, i) => (
            <div key={f.id} style={{
              background: theme.card, borderRadius: "20px", padding: "20px",
              border: `1px solid ${theme.border}`, cursor: "pointer",
              transition: "transform 0.2s, box-shadow 0.2s",
              animationDelay: `${i * 0.1}s`
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = `0 12px 40px rgba(0,0,0,0.4)`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
              <div style={{ fontSize: "40px", marginBottom: "10px" }}>{f.emoji}</div>
              <div style={{ fontWeight: 600, fontSize: "14px", marginBottom: "4px" }}>{f.name}</div>
              <div style={{ color: theme.accent, fontWeight: 700, fontSize: "15px" }}>₹{f.price}</div>
            </div>
          ))}
        </div>
      </section>

      {/* STATS */}
      <section style={{ padding: "60px 5%", borderTop: `1px solid ${theme.border}`, borderBottom: `1px solid ${theme.border}`, display: "flex", justifyContent: "space-around", flexWrap: "wrap", gap: "24px" }}>
        {stats.map(s => (
          <div key={s.val} style={{ textAlign: "center" }}>
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "38px", fontWeight: 800, color: theme.accent }}>{s.val}</div>
            <div style={{ color: theme.textMuted, fontSize: "14px", marginTop: "4px" }}>{s.label}</div>
          </div>
        ))}
      </section>

      {/* HOW IT WORKS */}
      <section style={{ padding: "80px 5%" }}>
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "38px", textAlign: "center", marginBottom: "12px" }}>How It Works</h2>
        <p style={{ color: theme.textMuted, textAlign: "center", marginBottom: "56px", fontSize: "16px" }}>Three simple steps to your next favourite meal</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "28px" }}>
          {[
            { icon: "🔍", title: "Browse & Pick", desc: "Explore our curated menu of 200+ dishes from top local restaurants." },
            { icon: "💳", title: "Place Order", desc: "Secure checkout in seconds. Multiple payment options available." },
            { icon: "🚀", title: "Fast Delivery", desc: "Sit back and relax. Your food arrives hot in under 30 minutes." },
          ].map((s, i) => (
            <div key={i} style={{
              background: theme.card, borderRadius: "24px", padding: "36px 28px",
              border: `1px solid ${theme.border}`, textAlign: "center",
              position: "relative", overflow: "hidden"
            }}>
              <div style={{ position: "absolute", top: "-20px", right: "-20px", width: "100px", height: "100px", background: theme.accentGlow, borderRadius: "50%" }} />
              <div style={{ fontSize: "44px", marginBottom: "16px" }}>{s.icon}</div>
              <div style={{
                position: "absolute", top: "20px", left: "20px",
                width: "28px", height: "28px", borderRadius: "50%",
                background: `linear-gradient(135deg, ${theme.accent}, ${theme.accentLight})`,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: "13px", fontWeight: 700
              }}>{i + 1}</div>
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", marginBottom: "10px" }}>{s.title}</h3>
              <p style={{ color: theme.textMuted, lineHeight: 1.7, fontSize: "14px" }}>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* PROMO BANNER */}
      <section style={{ padding: "0 5% 80px" }}>
        <div style={{
          background: `linear-gradient(135deg, ${theme.accent}22, ${theme.accentLight}11)`,
          border: `1px solid ${theme.accent}30`, borderRadius: "28px",
          padding: "48px 48px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "24px"
        }}>
          <div>
            <Tag label="Limited Time" />
            <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "32px", margin: "12px 0 8px" }}>Get 30% Off Your First Order</h3>
            <p style={{ color: theme.textMuted, fontSize: "15px" }}>Use code <strong style={{ color: theme.accentLight }}>FLAME30</strong> at checkout. New users only.</p>
          </div>
          <Btn onClick={() => setPage("foods")} style={{ fontSize: "16px", padding: "14px 36px" }}>Order Now 🔥</Btn>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={{ borderTop: `1px solid ${theme.border}`, padding: "32px 5%", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "20px" }}>🔥</span>
          <span style={{ fontFamily: "'Playfair Display', serif", color: theme.accent, fontWeight: 700 }}>FlameEats</span>
        </div>
        <div style={{ color: theme.textMuted, fontSize: "13px" }}>© 2026 FlameEats · Bhopal, MP · All rights reserved</div>
        <div style={{ display: "flex", gap: "16px" }}>
          {["Privacy", "Terms", "Contact"].map(l => (
            <span key={l} style={{ color: theme.textMuted, fontSize: "13px", cursor: "pointer" }}>{l}</span>
          ))}
        </div>
      </footer>
    </div>
  );
};

// ─── AUTH PAGE ───────────────────────────────────────────────────────────────

const AuthPage = ({ setPage, setUser }) => {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = () => {
    setError("");
    if (!form.email || !form.password) return setError("Please fill all required fields.");
    if (mode === "signup" && !form.name) return setError("Name is required.");
    if (form.password.length < 6) return setError("Password must be at least 6 characters.");
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      setUser({ name: form.name || form.email.split("@")[0], email: form.email });
      setTimeout(() => setPage("home"), 1000);
    }, 1200);
  };

  const inputStyle = {
    width: "100%", background: theme.surface, border: `1px solid ${theme.border}`,
    borderRadius: "12px", padding: "14px 18px", color: theme.text,
    fontFamily: "'DM Sans', sans-serif", fontSize: "15px", outline: "none",
    transition: "border-color 0.2s"
  };

  return (
    <div style={{ minHeight: "100vh", paddingTop: "68px", display: "flex", alignItems: "center", justifyContent: "center", padding: "120px 20px 60px" }}>
      <div style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%,-50%)", width: "600px", height: "600px", background: theme.accentGlow, borderRadius: "50%", filter: "blur(80px)", pointerEvents: "none" }} />

      <div className="fade-up" style={{ width: "100%", maxWidth: "440px", background: theme.card, border: `1px solid ${theme.border}`, borderRadius: "28px", padding: "40px 36px", position: "relative" }}>
        <div style={{ textAlign: "center", marginBottom: "32px" }}>
          <span style={{ fontSize: "40px" }}>🔥</span>
          <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "28px", marginTop: "8px" }}>
            {mode === "login" ? "Welcome Back" : "Join FlameEats"}
          </h2>
          <p style={{ color: theme.textMuted, fontSize: "14px", marginTop: "6px" }}>
            {mode === "login" ? "Sign in to your account" : "Create your account for free"}
          </p>
        </div>

        {/* TABS */}
        <div style={{ display: "flex", background: theme.surface, borderRadius: "12px", padding: "4px", marginBottom: "28px" }}>
          {["login", "signup"].map(m => (
            <button key={m} onClick={() => { setMode(m); setError(""); }} style={{
              flex: 1, padding: "10px", borderRadius: "9px", border: "none", cursor: "pointer",
              background: mode === m ? `linear-gradient(135deg, ${theme.accent}, ${theme.accentLight})` : "transparent",
              color: mode === m ? "#fff" : theme.textMuted,
              fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: "14px",
              textTransform: "capitalize", transition: "all 0.2s"
            }}>{m === "login" ? "Log In" : "Sign Up"}</button>
          ))}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {mode === "signup" && (
            <div>
              <label style={{ fontSize: "13px", color: theme.textMuted, marginBottom: "6px", display: "block" }}>Full Name</label>
              <input style={inputStyle} placeholder="Your name" value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                onFocus={e => e.target.style.borderColor = theme.accent}
                onBlur={e => e.target.style.borderColor = theme.border} />
            </div>
          )}
          <div>
            <label style={{ fontSize: "13px", color: theme.textMuted, marginBottom: "6px", display: "block" }}>Email</label>
            <input style={inputStyle} type="email" placeholder="you@example.com" value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              onFocus={e => e.target.style.borderColor = theme.accent}
              onBlur={e => e.target.style.borderColor = theme.border} />
          </div>
          <div>
            <label style={{ fontSize: "13px", color: theme.textMuted, marginBottom: "6px", display: "block" }}>Password</label>
            <input style={inputStyle} type="password" placeholder="••••••••" value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              onFocus={e => e.target.style.borderColor = theme.accent}
              onBlur={e => e.target.style.borderColor = theme.border} />
          </div>
        </div>

        {error && (
          <div style={{ marginTop: "14px", background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: "10px", padding: "12px 16px", color: "#f87171", fontSize: "13px" }}>
            ⚠ {error}
          </div>
        )}

        {success && (
          <div style={{ marginTop: "14px", background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)", borderRadius: "10px", padding: "12px 16px", color: theme.success, fontSize: "13px" }}>
            ✓ Success! Redirecting…
          </div>
        )}

        <Btn onClick={handleSubmit} disabled={loading} style={{ width: "100%", marginTop: "22px", padding: "14px", fontSize: "15px", borderRadius: "14px" }}>
          {loading ? "Please wait…" : mode === "login" ? "Sign In →" : "Create Account →"}
        </Btn>

        {mode === "login" && (
          <p style={{ textAlign: "center", color: theme.textMuted, fontSize: "13px", marginTop: "16px" }}>
            Don't have an account?{" "}
            <span onClick={() => setMode("signup")} style={{ color: theme.accent, cursor: "pointer", fontWeight: 600 }}>Sign up free</span>
          </p>
        )}
      </div>
    </div>
  );
};

// ─── FOODS PAGE ──────────────────────────────────────────────────────────────

const FoodsPage = ({ cart, setCart }) => {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("All");
  const [sort, setSort] = useState("default");
  const [added, setAdded] = useState({});

  const addToCart = (food) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === food.id);
      if (existing) return prev.map(i => i.id === food.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...food, qty: 1 }];
    });
    setAdded(a => ({ ...a, [food.id]: true }));
    setTimeout(() => setAdded(a => ({ ...a, [food.id]: false })), 1000);
  };

  let filtered = FOODS.filter(f =>
    (cat === "All" || f.category === cat) &&
    f.name.toLowerCase().includes(search.toLowerCase())
  );
  if (sort === "price-asc") filtered.sort((a, b) => a.price - b.price);
  if (sort === "price-desc") filtered.sort((a, b) => b.price - a.price);
  if (sort === "rating") filtered.sort((a, b) => b.rating - a.rating);

  return (
    <div style={{ minHeight: "100vh", paddingTop: "68px" }}>
      {/* HEADER */}
      <div style={{ padding: "48px 5% 32px", borderBottom: `1px solid ${theme.border}` }}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "42px", marginBottom: "8px" }}>Our Menu</h1>
        <p style={{ color: theme.textMuted, marginBottom: "28px" }}>Hand-crafted dishes delivered fresh to your door</p>

        <div style={{ display: "flex", gap: "14px", flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ position: "relative", flex: "1", minWidth: "240px", maxWidth: "380px" }}>
            <span style={{ position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", fontSize: "16px" }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search dishes…"
              style={{ width: "100%", background: theme.card, border: `1px solid ${theme.border}`, borderRadius: "50px", padding: "12px 18px 12px 42px", color: theme.text, fontFamily: "'DM Sans', sans-serif", fontSize: "14px", outline: "none" }} />
          </div>
          <select value={sort} onChange={e => setSort(e.target.value)} style={{
            background: theme.card, border: `1px solid ${theme.border}`, borderRadius: "50px",
            padding: "12px 20px", color: theme.text, fontFamily: "'DM Sans', sans-serif", fontSize: "14px", cursor: "pointer", outline: "none"
          }}>
            <option value="default">Sort: Default</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        {/* Category Filter */}
        <div style={{ display: "flex", gap: "8px", marginTop: "20px", flexWrap: "wrap" }}>
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setCat(c)} style={{
              padding: "8px 18px", borderRadius: "50px",
              background: cat === c ? `linear-gradient(135deg, ${theme.accent}, ${theme.accentLight})` : theme.card,
              color: cat === c ? "#fff" : theme.textMuted,
              border: cat === c ? "none" : `1px solid ${theme.border}`,
              cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 500, fontSize: "13px",
              transition: "all 0.2s"
            }}>{c}</button>
          ))}
        </div>
      </div>

      {/* GRID */}
      <div style={{ padding: "40px 5%", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "24px" }}>
        {filtered.map((food, i) => (
          <div key={food.id} className="fade-up" style={{
            background: theme.card, borderRadius: "24px", padding: "24px",
            border: `1px solid ${theme.border}`, display: "flex", flexDirection: "column",
            transition: "transform 0.2s, box-shadow 0.2s", animationDelay: `${i * 0.05}s`
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-4px)"; e.currentTarget.style.boxShadow = "0 16px 48px rgba(0,0,0,0.4)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
              <div style={{ fontSize: "52px", lineHeight: 1 }}>{food.emoji}</div>
              <Tag label={food.tag} />
            </div>
            <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "19px", marginBottom: "6px" }}>{food.name}</h3>
            <p style={{ color: theme.textMuted, fontSize: "13px", lineHeight: 1.6, marginBottom: "16px", flex: 1 }}>{food.desc}</p>
            <div style={{ display: "flex", gap: "12px", fontSize: "13px", color: theme.textMuted, marginBottom: "18px" }}>
              <StarRating rating={food.rating} />
              <span>⏱ {food.time} min</span>
              <span style={{ color: theme.border }}>·</span>
              <span>{food.category}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", fontWeight: 700, color: theme.accent }}>₹{food.price}</span>
              <button onClick={() => addToCart(food)} style={{
                background: added[food.id] ? theme.success : `linear-gradient(135deg, ${theme.accent}, ${theme.accentLight})`,
                color: "#fff", border: "none", borderRadius: "50px", padding: "10px 22px",
                cursor: "pointer", fontFamily: "'DM Sans', sans-serif", fontWeight: 600, fontSize: "13px",
                transition: "all 0.25s"
              }}>
                {added[food.id] ? "✓ Added!" : "+ Add"}
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "80px 0", color: theme.textMuted }}>
            <div style={{ fontSize: "48px", marginBottom: "16px" }}>😕</div>
            <p>No dishes found for "<strong>{search}</strong>"</p>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── ORDER PAGE ──────────────────────────────────────────────────────────────

const OrderPage = ({ cart, setCart, user, setPage }) => {
  const [step, setStep] = useState(1); // 1=cart, 2=address, 3=payment, 4=success
  const [address, setAddress] = useState({ name: user?.name || "", phone: "", street: "", city: "Bhopal", pincode: "" });
  const [payment, setPayment] = useState("upi");
  const [placing, setPlacing] = useState(false);
  const [orderId] = useState("FE" + Math.floor(Math.random() * 90000 + 10000));

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const delivery = total > 0 ? 49 : 0;
  const discount = total > 500 ? 50 : 0;
  const grand = total + delivery - discount;

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(i => i.id === id ? { ...i, qty: Math.max(0, i.qty + delta) } : i).filter(i => i.qty > 0));
  };

  const placeOrder = () => {
    setPlacing(true);
    setTimeout(() => { setPlacing(false); setStep(4); }, 2000);
  };

  const inputStyle = {
    width: "100%", background: theme.surface, border: `1px solid ${theme.border}`,
    borderRadius: "12px", padding: "13px 16px", color: theme.text,
    fontFamily: "'DM Sans', sans-serif", fontSize: "14px", outline: "none",
    marginTop: "6px"
  };

  const StepIndicator = () => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "0", marginBottom: "40px" }}>
      {[{ n: 1, l: "Cart" }, { n: 2, l: "Address" }, { n: 3, l: "Payment" }].map((s, i, arr) => (
        <div key={s.n} style={{ display: "flex", alignItems: "center" }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
            <div style={{
              width: "36px", height: "36px", borderRadius: "50%",
              background: step >= s.n ? `linear-gradient(135deg, ${theme.accent}, ${theme.accentLight})` : theme.card,
              border: step >= s.n ? "none" : `1px solid ${theme.border}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 700, fontSize: "14px", color: step >= s.n ? "#fff" : theme.textMuted
            }}>{step > s.n ? "✓" : s.n}</div>
            <span style={{ fontSize: "11px", color: step >= s.n ? theme.accent : theme.textMuted, marginTop: "4px", fontWeight: 500 }}>{s.l}</span>
          </div>
          {i < arr.length - 1 && <div style={{ width: "60px", height: "2px", background: step > s.n ? theme.accent : theme.border, margin: "0 6px", marginBottom: "18px" }} />}
        </div>
      ))}
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", paddingTop: "68px" }}>
      <div style={{ padding: "48px 5%" }}>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "36px", marginBottom: "32px" }}>
          {step === 4 ? "Order Confirmed! 🎉" : "Your Order"}
        </h1>

        {step < 4 && <StepIndicator />}

        {step === 4 ? (
          <div className="fade-up" style={{ maxWidth: "480px", margin: "0 auto", textAlign: "center", background: theme.card, borderRadius: "28px", padding: "56px 40px", border: `1px solid ${theme.border}` }}>
            <div style={{ fontSize: "72px", marginBottom: "16px" }}>🎊</div>
            <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: "28px", marginBottom: "12px" }}>Order Placed!</h2>
            <p style={{ color: theme.textMuted, marginBottom: "8px" }}>Order ID: <strong style={{ color: theme.accent }}>#{orderId}</strong></p>
            <p style={{ color: theme.textMuted, fontSize: "14px", marginBottom: "32px", lineHeight: 1.7 }}>
              Your food is being prepared. Estimated delivery: <strong style={{ color: theme.text }}>30–40 min</strong>
            </p>
            <div style={{ background: theme.surface, borderRadius: "16px", padding: "16px", marginBottom: "28px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", justifyContent: "center" }}>
                {["🍳 Preparing", "🛵 On the Way", "🏠 Delivered"].map((s, i) => (
                  <div key={i} style={{ textAlign: "center", opacity: i === 0 ? 1 : 0.4 }}>
                    <div style={{ fontSize: "22px" }}>{s.split(" ")[0]}</div>
                    <div style={{ fontSize: "11px", color: theme.textMuted, marginTop: "4px" }}>{s.split(" ").slice(1).join(" ")}</div>
                  </div>
                ))}
              </div>
            </div>
            <Btn onClick={() => { setCart([]); setPage("home"); }} style={{ width: "100%", padding: "14px" }}>
              Back to Home
            </Btn>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: "32px", alignItems: "start" }}>
            {/* MAIN PANEL */}
            <div>
              {step === 1 && (
                <div className="fade-in">
                  {cart.length === 0 ? (
                    <div style={{ textAlign: "center", padding: "80px 0" }}>
                      <div style={{ fontSize: "64px", marginBottom: "16px" }}>🛒</div>
                      <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "24px", marginBottom: "10px" }}>Your cart is empty</h3>
                      <p style={{ color: theme.textMuted, marginBottom: "24px" }}>Add some delicious food to get started!</p>
                      <Btn onClick={() => setPage("foods")}>Browse Menu</Btn>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      {cart.map(item => (
                        <div key={item.id} style={{ background: theme.card, borderRadius: "20px", padding: "20px 24px", border: `1px solid ${theme.border}`, display: "flex", alignItems: "center", gap: "20px" }}>
                          <div style={{ fontSize: "40px" }}>{item.emoji}</div>
                          <div style={{ flex: 1 }}>
                            <div style={{ fontWeight: 600, fontSize: "16px" }}>{item.name}</div>
                            <div style={{ color: theme.textMuted, fontSize: "13px" }}>{item.category}</div>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                            <button onClick={() => updateQty(item.id, -1)} style={{ width: "30px", height: "30px", borderRadius: "50%", background: theme.surface, border: `1px solid ${theme.border}`, color: theme.text, cursor: "pointer", fontSize: "16px" }}>−</button>
                            <span style={{ fontWeight: 700, minWidth: "20px", textAlign: "center" }}>{item.qty}</span>
                            <button onClick={() => updateQty(item.id, 1)} style={{ width: "30px", height: "30px", borderRadius: "50%", background: theme.accent, border: "none", color: "#fff", cursor: "pointer", fontSize: "16px" }}>+</button>
                          </div>
                          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "18px", fontWeight: 700, color: theme.accent, minWidth: "80px", textAlign: "right" }}>
                            ₹{item.price * item.qty}
                          </div>
                        </div>
                      ))}
                      <Btn onClick={() => setStep(2)} disabled={cart.length === 0} style={{ alignSelf: "flex-start", marginTop: "8px" }}>
                        Proceed to Address →
                      </Btn>
                    </div>
                  )}
                </div>
              )}

              {step === 2 && (
                <div className="fade-in" style={{ background: theme.card, borderRadius: "24px", padding: "32px", border: `1px solid ${theme.border}` }}>
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", marginBottom: "24px" }}>Delivery Address</h3>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                    {[["Name", "name", "Full name"], ["Phone", "phone", "10-digit mobile"], ["Street Address", "street", "Street, Area, Landmark"], ["City", "city", "City"], ["Pincode", "pincode", "6-digit PIN"]].map(([label, key, placeholder], i) => (
                      <div key={key} style={{ gridColumn: key === "street" ? "1/-1" : "auto" }}>
                        <label style={{ fontSize: "13px", color: theme.textMuted }}>{label}</label>
                        <input style={inputStyle} placeholder={placeholder} value={address[key]}
                          onChange={e => setAddress({ ...address, [key]: e.target.value })} />
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: "12px", marginTop: "24px" }}>
                    <Btn onClick={() => setStep(1)} variant="ghost">← Back</Btn>
                    <Btn onClick={() => setStep(3)}>Continue to Payment →</Btn>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="fade-in" style={{ background: theme.card, borderRadius: "24px", padding: "32px", border: `1px solid ${theme.border}` }}>
                  <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "22px", marginBottom: "24px" }}>Payment Method</h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "28px" }}>
                    {[
                      { id: "upi", label: "UPI / GPay / PhonePe", icon: "📱" },
                      { id: "card", label: "Credit / Debit Card", icon: "💳" },
                      { id: "cod", label: "Cash on Delivery", icon: "💵" },
                    ].map(m => (
                      <div key={m.id} onClick={() => setPayment(m.id)} style={{
                        display: "flex", alignItems: "center", gap: "16px", padding: "18px 20px",
                        borderRadius: "14px", border: `1.5px solid ${payment === m.id ? theme.accent : theme.border}`,
                        background: payment === m.id ? theme.accentGlow : theme.surface,
                        cursor: "pointer", transition: "all 0.2s"
                      }}>
                        <span style={{ fontSize: "24px" }}>{m.icon}</span>
                        <span style={{ fontWeight: 500 }}>{m.label}</span>
                        <div style={{ marginLeft: "auto", width: "18px", height: "18px", borderRadius: "50%", border: `2px solid ${payment === m.id ? theme.accent : theme.textMuted}`, background: payment === m.id ? theme.accent : "transparent", transition: "all 0.2s" }} />
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: "12px" }}>
                    <Btn onClick={() => setStep(2)} variant="ghost">← Back</Btn>
                    <Btn onClick={placeOrder} disabled={placing}>
                      {placing ? "Placing Order…" : `Place Order · ₹${grand}`}
                    </Btn>
                  </div>
                </div>
              )}
            </div>

            {/* ORDER SUMMARY */}
            <div style={{ background: theme.card, borderRadius: "24px", padding: "28px", border: `1px solid ${theme.border}`, position: "sticky", top: "88px" }}>
              <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "20px", marginBottom: "20px" }}>Order Summary</h3>
              {cart.map(item => (
                <div key={item.id} style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px", fontSize: "14px" }}>
                  <span style={{ color: theme.textMuted }}>{item.name} × {item.qty}</span>
                  <span style={{ fontWeight: 600 }}>₹{item.price * item.qty}</span>
                </div>
              ))}
              <div style={{ height: "1px", background: theme.border, margin: "16px 0" }} />
              {[["Subtotal", `₹${total}`], ["Delivery", `₹${delivery}`], discount > 0 ? ["Discount 🎉", `-₹${discount}`] : null].filter(Boolean).map(([l, v]) => (
                <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px", fontSize: "14px" }}>
                  <span style={{ color: theme.textMuted }}>{l}</span>
                  <span style={{ color: l.includes("Discount") ? theme.success : theme.text }}>{v}</span>
                </div>
              ))}
              <div style={{ height: "1px", background: theme.border, margin: "16px 0" }} />
              <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'Playfair Display', serif", fontSize: "20px", fontWeight: 700 }}>
                <span>Total</span>
                <span style={{ color: theme.accent }}>₹{grand}</span>
              </div>
              {total > 500 && <p style={{ color: theme.success, fontSize: "12px", marginTop: "10px" }}>✓ You saved ₹50 on this order!</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── APP ─────────────────────────────────────────────────────────────────────

export default function App() {
  const [page, setPage] = useState("home");
  const [cart, setCart] = useState([]);
  const [user, setUser] = useState(null);

  return (
    <>
      <style>{css}</style>
      <div style={{ background: theme.bg, minHeight: "100vh", color: theme.text }}>
        <Navbar page={page} setPage={setPage} cart={cart} user={user} setUser={setUser} />
        {page === "home" && <HomePage setPage={setPage} />}
        {page === "auth" && <AuthPage setPage={setPage} setUser={setUser} />}
        {page === "foods" && <FoodsPage cart={cart} setCart={setCart} />}
        {page === "orders" && <OrderPage cart={cart} setCart={setCart} user={user} setPage={setPage} />}
      </div>
    </>
  );
}
