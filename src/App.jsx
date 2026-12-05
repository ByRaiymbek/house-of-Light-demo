import { useEffect, useMemo, useState } from "react";
import { products as catalogProducts } from "../server/catalog.js";

const categories = ["All pieces", "Rings", "Earrings", "Necklaces"];

const careTopics = [
  {
    title: "Delivery & order updates",
    body: "Every piece is prepared with care and sent in our signature packaging. Complimentary insured delivery is available on every order. Your tracking details arrive by email as soon as your parcel is on its way.",
  },
  {
    title: "Returns, exchanges & engraving",
    body: "If your piece is not quite right, contact our concierge within 30 days of delivery. We can help arrange an exchange or return. Personalised and engraved pieces are made especially for you and cannot be returned.",
  },
  {
    title: "Care, repair & sizing",
    body: "Our atelier can help with resizing, a professional polish, or a repair. Keep your jewelry in its pouch when not worn and avoid contact with perfume, lotions, and water to preserve its finish.",
  },
];

const formatPrice = (price) =>
  new Intl.NumberFormat("en-FR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(price);

function Icon({ name }) {
  if (name === "bag") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 8h14l1 13H4L5 8Z" />
        <path d="M9 9V6a3 3 0 0 1 6 0v3" />
      </svg>
    );
  }
  if (name === "arrow") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M4 12h15m-6-6 6 6-6 6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.8 4.8a5.4 5.4 0 0 0-7.6 0L12 6l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.6a5.4 5.4 0 0 0 0-7.6Z" />
    </svg>
  );
}

function getRouteFromLocation() {
  const path = window.location.hash.startsWith("#/")
    ? window.location.hash.slice(1)
    : "/";
  if (path === "/cart") return { page: "cart" };
  const productMatch = path.match(/^\/products\/([^/]+)\/?$/);
  if (productMatch) return { page: "product", productId: productMatch[1] };
  if (path === "/") return { page: "home" };
  return { page: "not-found" };
}

function readSavedBag() {
  const saved = window.localStorage.getItem("maison-lumiere-bag");
  if (!saved) return [];

  try {
    const items = JSON.parse(saved);
    if (!Array.isArray(items)) return [];
    return items.filter(
      (item) =>
        item &&
        typeof item.id === "string" &&
        typeof item.name === "string" &&
        typeof item.image === "string" &&
        Number.isFinite(item.price) &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0,
    );
  } catch {
    window.localStorage.removeItem("maison-lumiere-bag");
    return [];
  }
}

function ProductDetailPage({ product, loading, loadError, onBack, onAddToBag, onOpenConcierge }) {
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <section className="store-page section-shell">
        <p className={loading ? "notice" : "notice error-notice"} role={loading ? "status" : "alert"}>
          {loading ? "Loading this piece…" : loadError || "This piece is not in the collection."}
        </p>
        {!loading && (
          <button className="button button-dark" onClick={onBack}>
            Back to the collection <Icon name="arrow" />
          </button>
        )}
      </section>
    );
  }

  return (
    <section className="product-detail-page section-shell">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <button onClick={onBack}>Jewelry</button>
        <span>/</span>
        <span>{product.name}</span>
      </nav>
      <div className="product-detail">
        <div className="product-detail-image">
          <img src={product.image} alt={product.name} />
          {product.badge && <span className="product-badge">{product.badge}</span>}
        </div>
        <div className="product-detail-copy">
          <p className="eyebrow">{product.category} · Made in Paris</p>
          <h1>{product.name}</h1>
          <p className="detail-price">{formatPrice(product.price)}</p>
          <p className="detail-description">{product.detailDescription || product.description}</p>
          <div className="detail-purchase">
            <div className="quantity-control" aria-label="Quantity">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={() => setQuantity((value) => Math.max(1, value - 1))}
              >
                −
              </button>
              <span aria-live="polite">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((value) => value + 1)}
              >
                +
              </button>
            </div>
            <button className="button button-dark detail-add-button" onClick={() => onAddToBag(product, quantity)}>
              Add to bag · {formatPrice(product.price * quantity)}
              <Icon name="arrow" />
            </button>
          </div>
          <p className="detail-delivery">Complimentary insured delivery and signature gift wrapping.</p>
          <div className="detail-specifications">
            <h2>Details &amp; materials</h2>
            <ul>
              {(product.details || [product.description]).map((detail) => <li key={detail}>{detail}</li>)}
            </ul>
          </div>
          <div className="detail-concierge">
            <span>Need a little help finding your fit?</span>
            <button className="underlined-link" onClick={() => onOpenConcierge("Jewelry consultation")}>
              Speak with our concierge <Icon name="arrow" />
            </button>
          </div>
        </div>
      </div>
      <button className="underlined-link detail-back-link" onClick={onBack}>
        <span aria-hidden="true">←</span> Back to the collection
      </button>
    </section>
  );
}

function CartPage({ items, onUpdateQuantity, onRemove, onContinueShopping, onContactConcierge }) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <section className="cart-page section-shell">
      <p className="eyebrow">Your selection</p>
      <h1>Your shopping bag.</h1>
      {items.length === 0 ? (
        <div className="empty-cart">
          <p>Your bag is waiting for something lovely.</p>
          <button className="button button-dark" onClick={onContinueShopping}>
            Explore the collection <Icon name="arrow" />
          </button>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-items">
            {items.map((item) => (
              <article className="cart-item" key={item.id}>
                <button className="cart-item-image" onClick={() => onContinueShopping(item.id)} aria-label={`View ${item.name}`}>
                  <img src={item.image} alt={item.name} />
                </button>
                <div className="cart-item-copy">
                  <p className="eyebrow">{item.category}</p>
                  <h2>{item.name}</h2>
                  <p>{item.description}</p>
                  <div className="cart-item-actions">
                    <div className="quantity-control" aria-label={`Quantity of ${item.name}`}>
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name} quantity`}
                        disabled={item.quantity <= 1}
                        onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span aria-live="polite">{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.name} quantity`}
                        onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <button className="remove-item" onClick={() => onRemove(item.id)}>Remove</button>
                  </div>
                </div>
                <span className="cart-item-price">{formatPrice(item.price * item.quantity)}</span>
              </article>
            ))}
            <button className="underlined-link cart-continue-link" onClick={onContinueShopping}>
              Continue shopping <Icon name="arrow" />
            </button>
          </div>
          <aside className="order-summary">
            <p className="eyebrow">A little note</p>
            <h2>Order summary</h2>
            <div><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            <div><span>Insured delivery</span><span>Complimentary</span></div>
            <div className="summary-total"><span>Total</span><span>{formatPrice(subtotal)}</span></div>
            <p className="summary-note">Taxes, if applicable, are confirmed by our concierge when your order is arranged.</p>
            <button className="button button-dark summary-button" onClick={onContactConcierge}>
              Arrange your order <Icon name="arrow" />
            </button>
            <p className="summary-note">Our Paris-based team will help with sizing, delivery, and any final details.</p>
          </aside>
        </div>
      )}
    </section>
  );
}

function App() {
  const products = catalogProducts;
  const productsLoaded = true;
  const productsError = "";
  const [activeCategory, setActiveCategory] = useState("All pieces");
  const [favorites, setFavorites] = useState([]);
  const [bag, setBag] = useState(readSavedBag);
  const [cartNotice, setCartNotice] = useState(null);
  const [route, setRoute] = useState(getRouteFromLocation);
  const [openCare, setOpenCare] = useState(0);
  const [isConciergeOpen, setIsConciergeOpen] = useState(false);
  const [conciergeTopic, setConciergeTopic] = useState("Jewelry consultation");
  const [formState, setFormState] = useState({ status: "idle", message: "" });
  const [newsletterState, setNewsletterState] = useState({ status: "idle", message: "" });

  useEffect(() => {
    const handleHashChange = () => setRoute(getRouteFromLocation());
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  useEffect(() => {
    window.localStorage.setItem("maison-lumiere-bag", JSON.stringify(bag));
  }, [bag]);

  useEffect(() => {
    if (!cartNotice) return undefined;
    const timeout = window.setTimeout(() => setCartNotice(null), 4500);
    return () => window.clearTimeout(timeout);
  }, [cartNotice]);

  const visibleProducts = useMemo(
    () =>
      activeCategory === "All pieces"
        ? products
        : products.filter((product) => product.category === activeCategory),
    [activeCategory, products],
  );

  const bagCount = bag.reduce((total, item) => total + item.quantity, 0);

  function navigate(path) {
    window.location.hash = path === "/" ? "#/" : `#${path}`;
    setRoute(getRouteFromLocation());
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function navigateToSection(section) {
    if (route.page === "home") {
      document.getElementById(section)?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    window.location.hash = `#${section}`;
    setRoute(getRouteFromLocation());
    window.requestAnimationFrame(() => {
      document.getElementById(section)?.scrollIntoView({ behavior: "smooth" });
    });
  }

  function openConcierge(topic = "Jewelry consultation") {
    setConciergeTopic(topic);
    setIsConciergeOpen(true);
  }

  function addToBag(product, quantity = 1) {
    setBag((items) => {
      const current = items.find((item) => item.id === product.id);
      if (current) {
        return items.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item,
        );
      }
      return [...items, { ...product, quantity }];
    });
    setCartNotice({ name: product.name, quantity });
  }

  function updateBagQuantity(productId, quantity) {
    if (quantity < 1) {
      setBag((items) => items.filter((item) => item.id !== productId));
      return;
    }
    setBag((items) =>
      items.map((item) => item.id === productId ? { ...item, quantity } : item),
    );
  }

  function removeFromBag(productId) {
    setBag((items) => items.filter((item) => item.id !== productId));
  }

  function toggleFavorite(productId) {
    setFavorites((items) =>
      items.includes(productId) ? items.filter((id) => id !== productId) : [...items, productId],
    );
  }

  function submitConcierge(event) {
    event.preventDefault();
    setFormState({
      status: "success",
      message: "Demo only — your message hasn’t been sent.",
    });
  }

  function submitNewsletter(event) {
    event.preventDefault();
    setNewsletterState({
      status: "success",
      message: "Demo only — you haven’t been added to a mailing list.",
    });
  }

  return (
    <>
      <div className="announcement">
        <span>Complimentary insured delivery on every order</span>
        <span className="announcement-note">Made with intention. Kept for a lifetime.</span>
      </div>

      <header className="site-header">
        <a
          className="wordmark"
          href="/"
          aria-label="Maison Lumière home"
          onClick={(event) => {
            event.preventDefault();
            navigate("/");
          }}
        >
          <span>MAISON LUMIÈRE</span>
          <small>PARIS · EST. 2012</small>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="/#collection" onClick={(event) => { event.preventDefault(); navigateToSection("collection"); }}>Jewelry</a>
          <a href="/#maison" onClick={(event) => { event.preventDefault(); navigateToSection("maison"); }}>Our maison</a>
          <a href="/#care" onClick={(event) => { event.preventDefault(); navigateToSection("care"); }}>Client care</a>
        </nav>
        <div className="header-actions">
          <button className="text-button appointment-link" onClick={() => openConcierge()}>
            Book an appointment
          </button>
          <button className="bag-link" type="button" onClick={() => navigate("/cart")} aria-label={`Open shopping bag (${bagCount} items)`}>
            <Icon name="bag" />
            <span>{bagCount}</span>
          </button>
        </div>
      </header>

      <main>
        {route.page === "home" ? (
          <>
        <section className="hero" id="home">
          <div className="hero-copy">
            <p className="eyebrow">A little light, carried with you</p>
            <h1>Made for the<br />moments that matter.</h1>
            <p className="hero-description">
              Fine jewelry with a quieter kind of confidence. Thoughtfully made in Paris, to be
              worn every day and kept forever.
            </p>
            <a className="button button-dark" href="#collection">
              Discover the collection <Icon name="arrow" />
            </a>
            <span className="hero-caption">18k recycled gold · considered by design</span>
          </div>
          <div className="hero-image-wrap">
            <img
              className="hero-image"
              src="https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1800&q=90"
              alt="A sculptural gold necklace worn close to the skin"
            />
            <div className="image-caption">
              <span>THE EVERYDAY ICONS</span>
              <span>01 / 04</span>
            </div>
          </div>
          <a className="scroll-cue" href="#collection">Scroll to discover <span>↓</span></a>
        </section>

        <section className="collection section-shell" id="collection">
          <div className="section-heading">
            <div>
              <p className="eyebrow">The collection</p>
              <h2>Objects to become yours.</h2>
            </div>
            <p className="section-intro">
              Designed to feel like you. Created to collect a little life along the way.
            </p>
          </div>
          <div className="category-list" role="group" aria-label="Filter jewelry by category">
            {categories.map((category) => (
              <button
                className={activeCategory === category ? "category-chip active" : "category-chip"}
                key={category}
                onClick={() => setActiveCategory(category)}
                aria-pressed={activeCategory === category}
              >
                {category}
              </button>
            ))}
          </div>
          {productsError ? (
            <p className="notice error-notice" role="alert">{productsError}</p>
          ) : products.length === 0 ? (
            <p className="notice">A moment while we prepare the collection…</p>
          ) : (
            <div className="product-grid">
              {visibleProducts.map((product) => (
                <article className="product-card" key={product.id}>
                  <div className="product-image-wrap">
                    <button
                      className="product-image-open"
                      onClick={() => navigate(`/products/${product.id}`)}
                      aria-label={`View ${product.name} details`}
                    >
                      <img src={product.image} alt="" loading="lazy" />
                    </button>
                    {product.badge && <span className="product-badge">{product.badge}</span>}
                    <button
                      className={favorites.includes(product.id) ? "favorite-button selected" : "favorite-button"}
                      onClick={() => toggleFavorite(product.id)}
                      aria-label={`${favorites.includes(product.id) ? "Remove" : "Add"} ${product.name} ${favorites.includes(product.id) ? "from" : "to"} favorites`}
                      aria-pressed={favorites.includes(product.id)}
                    >
                      <Icon name="heart" />
                    </button>
                    <button className="quick-add" onClick={() => addToBag(product)}>
                      Add to bag <Icon name="arrow" />
                    </button>
                  </div>
                  <div className="product-info">
                    <div>
                      <h3>
                        <button className="product-name-link" onClick={() => navigate(`/products/${product.id}`)}>
                          {product.name}
                        </button>
                      </h3>
                      <p>{product.description}</p>
                    </div>
                    <span>{formatPrice(product.price)}</span>
                  </div>
                </article>
              ))}
            </div>
          )}
          <a className="underlined-link collection-link" href="#care">
            Find your forever piece <Icon name="arrow" />
          </a>
        </section>

        <section className="maison-story" id="maison">
          <div className="story-image-wrap">
            <img
              src="https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1400&q=85"
              alt="Gold jewelry arranged in the soft light of the atelier"
              loading="lazy"
            />
            <span className="story-image-label">ATELIER · RUE SAINT-HONORÉ</span>
          </div>
          <div className="story-copy">
            <p className="eyebrow">A Parisian point of view</p>
            <h2>Less, but with<br />more meaning.</h2>
            <p>
              We believe the most beautiful things are the ones you make your own. Each Maison
              Lumière piece begins in our Paris atelier, where considered forms meet the human
              touch of the hand.
            </p>
            <p>
              Recycled precious metals. Stones chosen for their character. Nothing hurried, and
              nothing without purpose.
            </p>
            <a className="underlined-link" href="#care">
              Get to know our maison <Icon name="arrow" />
            </a>
            <div className="signature">À bientôt, <span>Claire</span></div>
          </div>
        </section>

        <section className="service-band">
          <p className="eyebrow">The Maison Lumière experience</p>
          <div className="service-grid">
            <article>
              <span className="service-number">01</span>
              <h3>Made with intention</h3>
              <p>Thoughtful materials, a lighter footprint, and pieces designed to outlast a season.</p>
            </article>
            <article>
              <span className="service-number">02</span>
              <h3>A human touch</h3>
              <p>From a first question to a final polish, our Paris-based concierge is here for you.</p>
            </article>
            <article>
              <span className="service-number">03</span>
              <h3>Yours, for a lifetime</h3>
              <p>Complimentary care guidance, thoughtful repairs, and a lifetime of lovely wear.</p>
            </article>
          </div>
        </section>

        <section className="care-section section-shell" id="care">
          <div className="care-heading">
            <p className="eyebrow">Here for every chapter</p>
            <h2>Before and after<br />your purchase.</h2>
            <p>Considered care, from the first hello to the years you wear it.</p>
            <button className="button button-peach" onClick={() => openConcierge()}>
              Speak with the Maison <Icon name="arrow" />
            </button>
          </div>
          <div className="care-content">
            <div className="care-list">
              {careTopics.map((topic, index) => (
                <article className="care-item" key={topic.title}>
                  <button
                    className="care-toggle"
                    aria-expanded={openCare === index}
                    onClick={() => setOpenCare(openCare === index ? -1 : index)}
                  >
                    <span>{topic.title}</span>
                    <span className="toggle-mark">{openCare === index ? "−" : "+"}</span>
                  </button>
                  {openCare === index && <p className="care-answer">{topic.body}</p>}
                </article>
              ))}
            </div>
            <div className="contact-card">
              <p className="eyebrow">A note, a question, a moment</p>
              <h3>Speak with the Maison.</h3>
              <p>+33 1 42 68 55 60</p>
              <p>concierge@maisonlumiere.fr</p>
              <p>Monday — Saturday, 10:30–19:00 CET</p>
              <button className="button button-peach" onClick={() => openConcierge()}>
                Email the concierge <Icon name="arrow" />
              </button>
              <a className="underlined-link" href="tel:+33142685560">Call the salon</a>
            </div>
          </div>
        </section>

        <section className="newsletter">
          <div>
            <p className="eyebrow">Letters from Paris</p>
            <h2>A little lumière<br />in your inbox.</h2>
          </div>
          <div className="newsletter-copy">
            <p>Notes from our atelier, new collections, and things worth keeping. Never too often.</p>
            <p className="newsletter-message">Demo only — signups are not submitted.</p>
            <form className="newsletter-form" onSubmit={submitNewsletter}>
              <label className="sr-only" htmlFor="newsletter-email">Email address</label>
              <input id="newsletter-email" name="email" type="email" placeholder="Your email address" required maxLength="254" />
              <button className="underlined-link" disabled={newsletterState.status === "sending"}>
                {newsletterState.status === "sending" ? "Joining…" : "Join the list"} <Icon name="arrow" />
              </button>
            </form>
            {newsletterState.message && (
              <p className={newsletterState.status === "success" ? "newsletter-message success" : "newsletter-message error"} role="status">
                {newsletterState.message}
              </p>
            )}
          </div>
          <span className="newsletter-mark">M·L</span>
        </section>
          </>
        ) : route.page === "cart" ? (
          <CartPage
            items={bag}
            onUpdateQuantity={updateBagQuantity}
            onRemove={removeFromBag}
            onContinueShopping={(productId) => productId ? navigate(`/products/${productId}`) : navigateToSection("collection")}
            onContactConcierge={() => openConcierge("An order")}
          />
        ) : route.page === "product" ? (
          <ProductDetailPage
            product={products.find((item) => item.id === route.productId)}
            loading={!productsLoaded}
            loadError={productsError}
            onBack={() => navigateToSection("collection")}
            onAddToBag={addToBag}
            onOpenConcierge={openConcierge}
          />
        ) : (
          <section className="store-page section-shell">
            <p className="eyebrow">Not quite what you were looking for?</p>
            <h1>This page is not here.</h1>
            <button className="button button-dark" onClick={() => navigate("/")}>
              Return to the Maison <Icon name="arrow" />
            </button>
          </section>
        )}
      </main>

      {cartNotice && (
        <aside className="cart-notice" role="status" aria-live="polite" aria-atomic="true">
          <span className="cart-notice-check" aria-hidden="true">✓</span>
          <div className="cart-notice-copy">
            <strong>Added to your bag</strong>
            <span>{cartNotice.quantity > 1 ? `${cartNotice.quantity} × ` : ""}{cartNotice.name}</span>
          </div>
          <button
            className="cart-notice-view"
            onClick={() => {
              setCartNotice(null);
              navigate("/cart");
            }}
          >
            View bag
          </button>
          <button
            className="cart-notice-close"
            aria-label="Dismiss cart notification"
            onClick={() => setCartNotice(null)}
          >
            ×
          </button>
        </aside>
      )}

      <footer className="site-footer">
        <div className="footer-main">
          <a className="wordmark footer-wordmark" href="/" onClick={(event) => { event.preventDefault(); navigate("/"); }}>
            <span>MAISON LUMIÈRE — PARIS</span>
            <small>Haute Joaillerie &amp; Horlogerie de Prestige since 2012.</small>
          </a>
          <div className="footer-column">
            <h3>Discover</h3>
            <a href="/#collection" onClick={(event) => { event.preventDefault(); navigateToSection("collection"); }}>Shop the collection</a>
            <a href="/#maison" onClick={(event) => { event.preventDefault(); navigateToSection("maison"); }}>Our maison</a>
            <a href="/#care" onClick={(event) => { event.preventDefault(); navigateToSection("care"); }}>Client care</a>
          </div>
          <div className="footer-column">
            <h3>Our promise</h3>
            <a href="/#maison" onClick={(event) => { event.preventDefault(); navigateToSection("maison"); }}>Materials &amp; making</a>
            <a href="/#care" onClick={(event) => { event.preventDefault(); navigateToSection("care"); }}>Care &amp; repairs</a>
            <a href="/#care" onClick={(event) => { event.preventDefault(); navigateToSection("care"); }}>Delivery &amp; returns</a>
          </div>
          <div className="footer-column">
            <h3>Come say bonjour</h3>
            <span>12 Rue Saint-Honoré, Paris</span>
            <a href="mailto:concierge@maisonlumiere.fr">concierge@maisonlumiere.fr</a>
            <button className="text-button" onClick={() => openConcierge()}>Book an appointment</button>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© 2026 Maison Lumière Paris. All rights reserved.</span>
          <span>Made with intention, in Paris.</span>
          <div><a href="#home">Instagram</a><a href="#home">Pinterest</a></div>
        </div>
      </footer>

      {isConciergeOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setIsConciergeOpen(false);
        }}>
          <section className="concierge-modal" role="dialog" aria-modal="true" aria-labelledby="concierge-title">
            <button
              className="modal-close"
              aria-label="Close concierge form"
              onClick={() => setIsConciergeOpen(false)}
            >
              ×
            </button>
            <p className="eyebrow">A little help from Paris</p>
            <h2 id="concierge-title">Speak with the Maison.</h2>
            <p className="modal-intro">
              Tell us what is on your mind. This static demo does not send messages.
            </p>
            <form className="concierge-form" onSubmit={submitConcierge}>
              <label>
                Your name
                <input name="name" autoComplete="name" required minLength="2" maxLength="100" />
              </label>
              <label>
                Email address
                <input name="email" type="email" autoComplete="email" required maxLength="254" />
              </label>
              <label>
                Phone <span className="optional">(optional)</span>
                <input name="phone" type="tel" autoComplete="tel" maxLength="40" />
              </label>
              <label>
                How can we help?
                <select name="topic" defaultValue={conciergeTopic} required>
                  <option>Jewelry consultation</option>
                  <option>An order</option>
                  <option>Repairs &amp; care</option>
                  <option>Other</option>
                </select>
              </label>
              <label className="full-field">
                Your message
                <textarea name="message" rows="4" required minLength="10" maxLength="2000" />
              </label>
              {formState.message && (
                <p className={formState.status === "success" ? "form-message success" : "form-message error"} role="status">
                  {formState.message}
                </p>
              )}
              <button className="button button-dark submit-button" disabled={formState.status === "sending"}>
                Send your note <Icon name="arrow" />
              </button>
            </form>
          </section>
        </div>
      )}
    </>
  );
}

export default App;
