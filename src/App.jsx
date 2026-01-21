import React, { useMemo, useState } from "react";
import { PRODUCTS } from "./data.js";

const usd = (n) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

function clsx(...xs) {
  return xs.filter(Boolean).join(" ");
}

function Modal({ open, onClose, children, ariaLabel }) {
  if (!open) return null;
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={ariaLabel}>
      <button className="overlayBg" onClick={onClose} aria-label="Close overlay" />
      <div className="modal">{children}</div>
    </div>
  );
}

function Drawer({ open, title, onClose, children }) {
  return (
    <div className={clsx("drawerWrap", open && "open")} aria-hidden={!open}>
      <button className="drawerBg" onClick={onClose} aria-label="Close cart overlay" />
      <aside className="drawer" role="dialog" aria-modal="true">
        <div className="drawerHead">
          <div className="drawerTitle">{title}</div>
          <button className="iconBtn" onClick={onClose} type="button" aria-label="Close">
            ✕
          </button>
        </div>
        <div className="drawerBody">{children}</div>
      </aside>
    </div>
  );
}

function Qty({ value, onDec, onInc }) {
  return (
    <div className="qty">
      <button className="qtyBtn" type="button" onClick={onDec}>
        –
      </button>
      <div className="qtyVal">{value}</div>
      <button className="qtyBtn" type="button" onClick={onInc}>
        +
      </button>
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState("light"); // light | dark
  const [route, setRoute] = useState("home"); // home | all | body | aroma | homecat | checkout
  const [search, setSearch] = useState("");

  const [featuredTab, setFeaturedTab] = useState("body"); // body | aroma | home
  const [activeProduct, setActiveProduct] = useState(null);
  const [activeQty, setActiveQty] = useState(1);

  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState({}); // {id: qty}

  const [user, setUser] = useState(null); // {email}
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPass, setLoginPass] = useState("");

  const heroBg =
    "https://images.unsplash.com/photo-1616627561839-074385245ff6?auto=format&fit=crop&w=1800&q=70";

  const cartLines = useMemo(() => {
    return Object.entries(cart)
      .map(([id, qty]) => {
        const p = PRODUCTS.find((x) => x.id === id);
        return p ? { p, qty } : null;
      })
      .filter(Boolean);
  }, [cart]);

  const cartCount = useMemo(() => cartLines.reduce((s, x) => s + x.qty, 0), [cartLines]);
  const subtotal = useMemo(() => cartLines.reduce((s, x) => s + x.qty * x.p.price, 0), [cartLines]);

  function addToCart(p, qty = 1) {
    setCart((prev) => ({ ...prev, [p.id]: (prev[p.id] || 0) + qty }));
  }

  function setLineQty(id, qty) {
    setCart((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[id];
      else next[id] = qty;
      return next;
    });
  }

  function openProduct(p) {
    setActiveProduct(p);
    setActiveQty(1);
  }

  function goCheckout() {
    // ✅ must login to checkout
    if (!user) {
      setLoginOpen(true);
      return;
    }
    setRoute("checkout");
    setCartOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function doLogin(e) {
    e.preventDefault();
    if (!loginEmail.trim()) return;
    setUser({ email: loginEmail.trim() });
    setLoginOpen(false);
    setLoginPass("");
  }

  function placeOrder() {
    if (!user) {
      setLoginOpen(true);
      return;
    }
    if (cartCount === 0) {
      setCartOpen(true);
      return;
    }
    alert("Order placed (demo).");
    setCart({});
    setRoute("home");
  }

  const featured = useMemo(() => {
    return PRODUCTS.filter((p) => p.featured && p.category === featuredTab).slice(0, 6);
  }, [featuredTab]);

  const catalog = useMemo(() => {
    let list = [...PRODUCTS];

    if (route === "body") list = list.filter((p) => p.category === "body");
    if (route === "aroma") list = list.filter((p) => p.category === "aroma");
    if (route === "homecat") list = list.filter((p) => p.category === "home");

    const q = search.trim().toLowerCase();
    if (q) list = list.filter((p) => p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q));
    return list;
  }, [route, search]);

  return (
    <div className={clsx("app", theme)}>
      {/* Header */}
      <header className="header">
        <div className="container wide headerInner">
          <div className="brand" onClick={() => setRoute("home")} role="button" tabIndex={0}>
            Odai
          </div>

          <nav className="nav">
            <button className={clsx("navLink", route === "all" && "active")} onClick={() => setRoute("all")} type="button">
              All Products
            </button>
            <button className={clsx("navLink", route === "body" && "active")} onClick={() => setRoute("body")} type="button">
              Body Care
            </button>
            <button className={clsx("navLink", route === "aroma" && "active")} onClick={() => setRoute("aroma")} type="button">
              Aromatherapy
            </button>
            <button className={clsx("navLink", route === "homecat" && "active")} onClick={() => setRoute("homecat")} type="button">
              Home
            </button>
          </nav>

          <div className="searchWrap">
            <span className="sIcon">🔎</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
            />
          </div>

          <div className="rightActions">
            <button className="iconPill" type="button" onClick={() => setCartOpen(true)} aria-label="Cart">
              🛒
              {cartCount > 0 && <span className="count">{cartCount}</span>}
            </button>

            <button
              className="pillBtn"
              type="button"
              onClick={() => (user ? setUser(null) : setLoginOpen(true))}
            >
              👤 {user ? "Logout" : "Login"}
            </button>

            <button
              className="iconPill"
              type="button"
              onClick={() => setTheme((t) => (t === "light" ? "dark" : "light"))}
              aria-label="Toggle theme"
            >
              {theme === "light" ? "🌙" : "☀️"}
            </button>
          </div>
        </div>
      </header>

      {/* HOME */}
      {route === "home" && (
        <>
          <section className="hero" style={{ backgroundImage: `url(${heroBg})` }}>
            <div className="heroOverlay" />
            <div className="container wide heroInner">
              <h1>Wellness, Naturally</h1>
              <p>
                Discover our curated collection of premium, artisanal products designed to bring calm and balance to your everyday life.
              </p>
              <div className="heroBtns">
                <button className="btn primary" type="button" onClick={() => setRoute("all")}>
                  Shop Now
                </button>
                <button
                  className="btn secondary"
                  type="button"
                  onClick={() => window.scrollTo({ top: 820, behavior: "smooth" })}
                >
                  Learn More
                </button>
              </div>
              <button
                className="scrollHint"
                type="button"
                onClick={() => window.scrollTo({ top: 820, behavior: "smooth" })}
                aria-label="Scroll"
              >
                ⌄
              </button>
            </div>
          </section>

          <section className="featured">
            <div className="container wide">
              <h2>Featured Products</h2>
              <p className="sub centerText">
                Carefully curated products to bring wellness and calm to your everyday routine.
              </p>

              <div className="tabs">
                <button className={clsx("tab", featuredTab === "body" && "active")} onClick={() => setFeaturedTab("body")} type="button">
                  Body Care
                </button>
                <button className={clsx("tab", featuredTab === "aroma" && "active")} onClick={() => setFeaturedTab("aroma")} type="button">
                  Aromatherapy
                </button>
                <button className={clsx("tab", featuredTab === "home" && "active")} onClick={() => setFeaturedTab("home")} type="button">
                  Home
                </button>
              </div>

              <div className="grid3">
                {featured.map((p) => (
                  <article key={p.id} className="card">
                    <div className="cardImg" role="button" tabIndex={0} onClick={() => openProduct(p)}>
                      <img src={p.image} alt={p.name} />
                    </div>
                    <div className="cardBody">
                      <div className="cat">{p.categoryLabel}</div>
                      <div className="title">{p.name}</div>
                      <div className="price">{usd(p.price)}</div>
                      <button
                        className="addBtn"
                        type="button"
                        onClick={() => {
                          addToCart(p, 1);
                          setCartOpen(true);
                        }}
                      >
                        🛒 Add to Cart
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <div className="center">
                <button className="btn primary" type="button" onClick={() => setRoute("all")}>
                  View All Products
                </button>
              </div>
            </div>
          </section>

          <footer className="footer">
            <div className="container wide footerInner">
              <div className="footCol">
                <div className="footTitle">Odai</div>
                <div className="footText">
                  Premium wellness and lifestyle products curated for your everyday calm.
                </div>
              </div>

              <div className="footCol">
                <div className="footHead">Shop</div>
                <button className="footLink" onClick={() => setRoute("all")} type="button">All Products</button>
                <button className="footLink" onClick={() => setRoute("body")} type="button">Body Care</button>
                <button className="footLink" onClick={() => setRoute("aroma")} type="button">Aromatherapy</button>
                <button className="footLink" onClick={() => setRoute("homecat")} type="button">Home</button>
              </div>

              <div className="footCol">
                <div className="footHead">Customer Service</div>
                <button className="footLink" type="button">Contact Us</button>
                <button className="footLink" type="button">Shipping Info</button>
                <button className="footLink" type="button">Returns & Exchanges</button>
                <button className="footLink" type="button">FAQ</button>
              </div>

              <div className="footCol">
                <div className="footHead">Newsletter</div>
                <div className="footText">Subscribe for wellness tips and exclusive offers.</div>
                <div className="newsletter">
                  <input placeholder="Your email" />
                  <button className="btn primary small" type="button">Join</button>
                </div>
              </div>
            </div>

            <div className="container wide footBottom">
              <div>2024 Odai. All rights reserved.</div>
              <div className="legal">
                <button type="button" className="footLinkInline">Privacy Policy</button>
                <button type="button" className="footLinkInline">Terms of Service</button>
              </div>
            </div>
          </footer>
        </>
      )}

      {/* CATALOG */}
      {route !== "home" && route !== "checkout" && (
        <main className="catalog">
          <div className="container wide">
            <div className="catalogTop">
              <h2 className="catalogTitle">
                {route === "all"
                  ? "All Products"
                  : route === "body"
                    ? "Body Care"
                    : route === "aroma"
                      ? "Aromatherapy"
                      : "Home"}
              </h2>
              <p className="sub">Click a product to view details.</p>
            </div>

            <div className="grid3">
              {catalog.map((p) => (
                <article key={p.id} className="card">
                  <div className="cardImg" role="button" tabIndex={0} onClick={() => openProduct(p)}>
                    <img src={p.image} alt={p.name} />
                  </div>
                  <div className="cardBody">
                    <div className="cat">{p.categoryLabel}</div>
                    <div className="title">{p.name}</div>
                    <div className="price">{usd(p.price)}</div>
                    <button
                      className="addBtn"
                      type="button"
                      onClick={() => {
                        addToCart(p, 1);
                        setCartOpen(true);
                      }}
                    >
                      🛒 Add to Cart
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </main>
      )}

      {/* CHECKOUT */}
      {route === "checkout" && (
        <main className="checkout">
          <div className="container wide">
            <div className="checkoutGrid">
              <div className="checkoutLeft">
                <h2 className="catalogTitle">Checkout</h2>
                <p className="sub">
                  {user ? (
                    <>Logged in as <b>{user.email}</b></>
                  ) : (
                    <>You must login to checkout.</>
                  )}
                </p>

                {!user && (
                  <div className="notice">
                    <div className="noticeTitle">Login required</div>
                    <div className="noticeText">Please login to continue to checkout.</div>
                    <button className="btn primary" type="button" onClick={() => setLoginOpen(true)}>
                      Login
                    </button>
                  </div>
                )}

                <div className="panel">
                  <div className="panelTitle">Shipping Details</div>
                  <div className="formGrid">
                    <label className="field">
                      <span>Full Name</span>
                      <input disabled={!user} placeholder="John Doe" />
                    </label>
                    <label className="field">
                      <span>Email</span>
                      <input disabled={!user} defaultValue={user?.email || ""} placeholder="you@email.com" />
                    </label>
                    <label className="field">
                      <span>Address</span>
                      <input disabled={!user} placeholder="Street + number" />
                    </label>
                    <label className="field">
                      <span>City</span>
                      <input disabled={!user} placeholder="City" />
                    </label>
                    <label className="field">
                      <span>Postal Code</span>
                      <input disabled={!user} placeholder="12345" />
                    </label>
                    <label className="field">
                      <span>Country</span>
                      <input disabled={!user} placeholder="Country" />
                    </label>
                  </div>

                  <div className="panelActions">
                    <button className="btn secondary" type="button" onClick={() => setRoute("all")}>
                      Back to shop
                    </button>
                    <button className="btn primary" type="button" disabled={!user} onClick={placeOrder}>
                      Place Order
                    </button>
                  </div>
                </div>
              </div>

              <div className="checkoutRight">
                <div className="panel sticky">
                  <div className="panelTitle">Order Summary</div>

                  {cartLines.length === 0 ? (
                    <div className="sub">Your cart is empty.</div>
                  ) : (
                    <div className="summaryList">
                      {cartLines.map(({ p, qty }) => (
                        <div key={p.id} className="sumRowLine">
                          <div className="sumThumb">
                            <img src={p.image} alt={p.name} />
                          </div>
                          <div className="sumMeta">
                            <div className="sumName">{p.name}</div>
                            <div className="sub">{qty} × {usd(p.price)}</div>
                          </div>
                          <div className="sumPrice">{usd(qty * p.price)}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="sumTotals">
                    <div className="totLine">
                      <span>Subtotal</span>
                      <span>{usd(subtotal)}</span>
                    </div>
                    <div className="totLine total">
                      <span>Total</span>
                      <span>{usd(subtotal)}</span>
                    </div>
                  </div>

                  <button className="btn secondary" type="button" onClick={() => setCartOpen(true)}>
                    Edit Cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>
      )}

      {/* PRODUCT MODAL (zoals screenshot) */}
      <Modal open={!!activeProduct} onClose={() => setActiveProduct(null)} ariaLabel="Product details">
        {activeProduct && (
          <div className="productModal">
            <button className="modalClose" type="button" onClick={() => setActiveProduct(null)} aria-label="Close">
              ✕
            </button>

            <div className="pmLeft">
              <img src={activeProduct.image} alt={activeProduct.name} />
            </div>

            <div className="pmRight">
              <div className="pmCat">{activeProduct.categoryLabel}</div>
              <div className="pmTitle">{activeProduct.name}</div>
              <div className="pmPrice">{usd(activeProduct.price)}</div>
              <div className="pmDesc">{activeProduct.desc}</div>

              <div className="pmQtyRow">
                <div className="pmQtyLabel">Quantity:</div>
                <Qty
                  value={activeQty}
                  onDec={() => setActiveQty((q) => Math.max(1, q - 1))}
                  onInc={() => setActiveQty((q) => q + 1)}
                />
              </div>

              <button
                className="addBtn big"
                type="button"
                onClick={() => {
                  addToCart(activeProduct, activeQty);
                  setActiveProduct(null);
                  setCartOpen(true);
                }}
              >
                🛒 Add to Cart – {usd(activeProduct.price * activeQty)}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* CART DRAWER */}
      <Drawer open={cartOpen} title="Cart" onClose={() => setCartOpen(false)}>
        {cartLines.length === 0 ? (
          <div className="sub">Your cart is empty.</div>
        ) : (
          <>
            <div className="cartList">
              {cartLines.map(({ p, qty }) => (
                <div className="cartRow" key={p.id}>
                  <div className="cartThumb">
                    <img src={p.image} alt={p.name} />
                  </div>
                  <div className="cartInfo">
                    <div className="cartName">{p.name}</div>
                    <div className="sub">{usd(p.price)}</div>
                  </div>
                  <Qty
                    value={qty}
                    onDec={() => setLineQty(p.id, qty - 1)}
                    onInc={() => setLineQty(p.id, qty + 1)}
                  />
                  <div className="cartLine">{usd(p.price * qty)}</div>
                </div>
              ))}
            </div>

            <div className="cartBottom">
              <div className="totLine">
                <span>Subtotal</span>
                <span>{usd(subtotal)}</span>
              </div>

              <div className="cartBtns">
                <button className="btn secondary" type="button" onClick={() => setCart({})}>
                  Clear
                </button>

                <button className="btn primary" type="button" onClick={goCheckout}>
                  Checkout
                </button>
              </div>

              {!user && <div className="sub warnText">Checkout requires login.</div>}
            </div>
          </>
        )}
      </Drawer>

      {/* LOGIN MODAL */}
      <Modal open={loginOpen} onClose={() => setLoginOpen(false)} ariaLabel="Login">
        <div className="loginModal">
          <div className="loginHead">
            <div className="loginTitle">Login</div>
            <button className="iconBtn" type="button" onClick={() => setLoginOpen(false)} aria-label="Close">
              ✕
            </button>
          </div>

          <form onSubmit={doLogin} className="loginForm">
            <label className="field">
              <span>Email</span>
              <input value={loginEmail} onChange={(e) => setLoginEmail(e.target.value)} placeholder="you@email.com" />
            </label>
            <label className="field">
              <span>Password</span>
              <input
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                type="password"
                placeholder="••••••••"
              />
            </label>

            <button className="btn primary" type="submit">
              Login
            </button>

            <div className="sub">(Demo) any email + password works.</div>
          </form>
        </div>
      </Modal>
    </div>
  );
}
