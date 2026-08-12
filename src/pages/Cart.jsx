import { Link } from "react-router-dom";
import { useAuth } from "../auth";
import { useCart } from "../cart";
import { formatPrice, getProductImage } from "../utils";

export default function Cart() {
  const { user } = useAuth();
  const { items, updateQuantity, removeFromCart, subtotal, totalQuantity } = useCart();

  if (user?.role === "ADMIN") {
    return (
      <div className="page container">
        <div className="page-header">
          <h1 className="page-title">Your Cart</h1>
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
          <h1 className="page-title">Your Cart</h1>
        </div>
        <div className="empty-state">
          <span className="empty-icon">🛒</span>
          <h3>Your cart is empty</h3>
          <p>Looks like you have not added anything yet. Let us fix that.</p>
          <Link to="/products" className="btn btn-primary btn-lg">
            Browse Products
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page container">
      <div className="page-header">
        <h1 className="page-title">Your Cart</h1>
        <p className="page-subtitle">
          {totalQuantity} item{totalQuantity !== 1 ? "s" : ""} in your cart
        </p>
      </div>

      <div className="cart-layout">
        <div className="cart-items-list">
          {items.map((item) => {
            const price = parseFloat(item.product.price);
            return (
              <div key={item.product.id} className="cart-row">
                <Link to={`/products/${item.product.id}`} className="cart-row-img">
                  <img
                    src={getProductImage(item.product)}
                    alt={item.product.name}
                  />
                </Link>
                <div className="cart-row-info">
                  <Link to={`/products/${item.product.id}`} className="cart-row-name">
                    {item.product.name}
                  </Link>
                  <span className="cart-row-category">
                    {item.product.category?.name || "Uncategorized"}
                  </span>
                  <span className="cart-row-price">
                    {formatPrice(item.product.price)} each
                  </span>
                </div>
                <div className="cart-qty">
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="qty-value">{item.quantity}</span>
                  <button
                    type="button"
                    className="qty-btn"
                    onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                    disabled={item.quantity >= item.product.stockQuantity}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <div className="cart-row-total">
                  <strong>{formatPrice(price * item.quantity)}</strong>
                  <button
                    type="button"
                    className="btn-ghost-danger"
                    onClick={() => removeFromCart(item.product.id)}
                  >
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <aside className="summary-card">
          <h3 className="summary-title">Order Summary</h3>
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
          <Link to="/checkout" className="btn btn-primary btn-block btn-lg">
            Proceed to Checkout
          </Link>
          <Link to="/products" className="btn btn-outline btn-block">
            Continue Shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}
