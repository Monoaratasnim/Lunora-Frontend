import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../auth";
import ProductCard from "../components/ProductCard";

const FEATURES = [
  {
    icon: "🚚",
    title: "Free Shipping",
    text: "Free delivery on every order, no minimum spend.",
  },
  {
    icon: "🔒",
    title: "Secure Payment",
    text: "Your payments are protected with bank-grade encryption.",
  },
  {
    icon: "↩️",
    title: "Easy Returns",
    text: "Changed your mind? 30-day hassle-free returns.",
  },
  {
    icon: "🎧",
    title: "24/7 Support",
    text: "Our friendly team is here around the clock to help.",
  },
];

const HERO_IMAGES = {
  headphones:
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80",
  watch:
    "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80",
  decor:
    "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=400&q=80",
};

export default function Home() {
  const { user } = useAuth();
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/api/products?limit=100"),
      api.get("/api/categories?limit=100"),
    ])
      .then(([productData, catData]) => {
        const products = productData.products || [];
        const flagged = products.filter((p) => p.isFeatured);
        setFeatured(flagged.length ? flagged : products.slice(0, 4));
        setCategories(catData.categories || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <div className="page-flush">
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-content">
            <span className="hero-badge">Welcome back, {firstName}</span>
            <h1 className="hero-title">
              Shop smarter with a modern marketplace
            </h1>
            <p className="hero-subtitle">
              Discover quality electronics, fashion and home decor at prices you
              will love. Fresh stock, fast delivery, zero hassle.
            </p>
            <div className="hero-actions">
              <Link to="/products" className="btn btn-primary btn-lg">
                Browse Products
              </Link>
              {user?.role !== "ADMIN" && (
                <Link to="/cart" className="btn btn-outline-light btn-lg">
                  View Cart
                </Link>
              )}
            </div>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-card hero-card-1">
              <img
                className="hero-card-img"
                src={HERO_IMAGES.headphones}
                alt=""
                loading="lazy"
              />
              <strong>Wireless Headphones</strong>
              <small>From $59.99</small>
            </div>
            <div className="hero-card hero-card-2">
              <img
                className="hero-card-img"
                src={HERO_IMAGES.watch}
                alt=""
                loading="lazy"
              />
              <strong>Smart Watch</strong>
              <small>New arrivals</small>
            </div>
            <div className="hero-card hero-card-3">
              <img
                className="hero-card-img"
                src={HERO_IMAGES.decor}
                alt=""
                loading="lazy"
              />
              <strong>Home Decor</strong>
              <small>Up to 25% off</small>
            </div>
          </div>
        </div>
      </section>

      <div className="container">
        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <p>Loading products…</p>
          </div>
        ) : (
          <>
            <section className="section">
              <div className="section-header">
                <div>
                  <h2 className="section-title">Featured Products</h2>
                  <p className="section-subtitle">Hand-picked items our customers love</p>
                </div>
                <Link to="/products" className="section-link">
                  View all →
                </Link>
              </div>
              {featured.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-icon">🛍️</span>
                  <h3>No products yet</h3>
                  <p>Check back soon — new products are on the way.</p>
                </div>
              ) : (
                <div className="grid-products">
                  {featured.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </section>

            {categories.length > 0 && (
              <section className="section">
                <div className="section-header">
                  <div>
                    <h2 className="section-title">Shop by Category</h2>
                    <p className="section-subtitle">Find exactly what you are looking for</p>
                  </div>
                </div>
                <div className="grid-categories">
                  {categories.map((category) => (
                    <Link
                      key={category.id}
                      to={`/products?category=${category.id}`}
                      className="category-card"
                    >
                      {category.imageUrl ? (
                        <img
                          className="category-img"
                          src={category.imageUrl}
                          alt={category.name}
                          loading="lazy"
                        />
                      ) : (
                        <span className="category-icon">🛒</span>
                      )}
                      <span className="category-name">{category.name}</span>
                      <span className="category-link">Explore →</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <section className="section">
              <div className="features">
                {FEATURES.map((feature) => (
                  <div key={feature.title} className="feature">
                    <span className="feature-icon">{feature.icon}</span>
                    <h3 className="feature-title">{feature.title}</h3>
                    <p className="feature-text">{feature.text}</p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
