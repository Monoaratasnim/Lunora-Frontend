import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../auth";
import { useCart } from "../cart";
import { formatPrice, getProductImage } from "../utils";

export default function Checkout() {
  const { user } = useAuth();
  const { items, clearCart, subtotal } = useCart();
  const navigate = useNavigate();
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingCity, setShippingCity] = useState("");
  const [shippingState, setShippingState] = useState("");
  const [shippingZip, setShippingZip] = useState("");
  const [shippingCountry, setShippingCountry] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post("/api/orders", {
        items: items.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
        shippingAddress,
        shippingCity: shippingCity || undefined,
        shippingState: shippingState || undefined,
        shippingZip: shippingZip || undefined,
        shippingCountry: shippingCountry || undefined,
      });
      clearCart();
      navigate("/orders", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (user?.role === "ADMIN") {
    return (
      <div className="page container">
        <div className="page-header">
          <h1 className="page-title">Checkout</h1>
        </div>
        <div className="empty-state">
          <span className="empty-icon">🛍️</span>
          <h3>Shopping is not available for admin accounts</h3>
          <p>
            Admin accounts manage products, categories and orders instead of
            shopping.
          </p>
          <Link to="/admin" className="btn btn-primary btn-lg">
            Go to Admin Dashboard
          </Link>
          <Link to="/products" className="btn btn-outline btn-lg">
            View Products
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="page container">
        <div className="page-header">
          <h1 className="page-title">Checkout</h1>
        </div>
        <div className="empty-state">
          <span className="empty-icon">🛒</span>
          <h3>Your cart is empty</h3>
          <p>Add some products before heading to checkout.</p>
          <Link to="/products" className="btn btn-primary">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page container">
      <div className="page-header">
        <h1 className="page-title">Checkout</h1>
        <p className="page-subtitle">Almost there — fill in your shipping details</p>
      </div>

      <div className="checkout-layout">
        <form onSubmit={handleSubmit} className="checkout-form-card">
          <h3 className="form-title">Shipping Details</h3>
          <div className="form-group">
            <label className="form-label" htmlFor="shipping-address">
              Street Address
            </label>
            <input
              id="shipping-address"
              type="text"
              className="form-control"
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              placeholder="123 Main Street, Apt 4B"
              required
            />
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="shipping-city">
                City
              </label>
              <input
                id="shipping-city"
                type="text"
                className="form-control"
                value={shippingCity}
                onChange={(e) => setShippingCity(e.target.value)}
                placeholder="Springfield"
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="shipping-state">
                State / Province
              </label>
              <input
                id="shipping-state"
                type="text"
                className="form-control"
                value={shippingState}
                onChange={(e) => setShippingState(e.target.value)}
                placeholder="IL"
              />
            </div>
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="shipping-zip">
                ZIP / Postal Code
              </label>
              <input
                id="shipping-zip"
                type="text"
                className="form-control"
                value={shippingZip}
                onChange={(e) => setShippingZip(e.target.value)}
                placeholder="62701"
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="shipping-country">
                Country
              </label>
              <input
                id="shipping-country"
                type="text"
                className="form-control"
                value={shippingCountry}
                onChange={(e) => setShippingCountry(e.target.value)}
                placeholder="United States"
              />
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={busy}>
            {busy ? "Placing order…" : `Place Order · ${formatPrice(subtotal)}`}
          </button>
        </form>

        <aside className="summary-card">
          <h3 className="summary-title">Your Order</h3>
          <div className="checkout-items">
            {items.map((item) => (
              <div key={item.product.id} className="checkout-item">
                <img src={getProductImage(item.product)} alt={item.product.name} />
                <div className="checkout-item-info">
                  <span className="checkout-item-name">{item.product.name}</span>
                  <span className="checkout-item-meta">Qty {item.quantity}</span>
                </div>
                <span className="checkout-item-price">
                  {formatPrice(parseFloat(item.product.price) * item.quantity)}
                </span>
              </div>
            ))}
          </div>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span className="text-success">Free</span>
          </div>
          <div className="summary-row">
            <span>Tax</span>
            <span>$0.00</span>
          </div>
          <div className="summary-row summary-total">
            <span>Total</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
