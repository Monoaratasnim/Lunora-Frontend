import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { formatDateTime, formatPrice, getProductImage } from "../utils";

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/api/orders")
      .then((data) => setOrders(data.orders || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="page container">
        <div className="loading-state">
          <div className="spinner" />
          <p>Loading orders…</p>
        </div>
      </div>
    );
  }

  if (error) return <div className="page container alert alert-error">{error}</div>;

  return (
    <div className="page container">
      <div className="page-header">
        <h1 className="page-title">My Orders</h1>
        <p className="page-subtitle">
          {orders.length} order{orders.length !== 1 ? "s" : ""} placed
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📦</span>
          <h3>No orders yet</h3>
          <p>When you place an order it will show up here.</p>
          <Link to="/products" className="btn btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-card-header">
                <div className="order-id">
                  <span className="order-number">{order.orderNumber}</span>
                  <span className="order-date">{formatDateTime(order.createdAt)}</span>
                </div>
                <span className={`status-badge status-${order.status.toLowerCase()}`}>
                  {order.status}
                </span>
              </div>
              <div className="order-card-body">
                {order.items.map((item) => (
                  <div key={item.id} className="order-item-row">
                    <img
                      src={getProductImage(item.product, item.product.name)}
                      alt={item.product.name}
                      className="order-item-img"
                    />
                    <div className="order-item-info">
                      <Link
                        to={`/products/${item.product.id}`}
                        className="order-item-name"
                      >
                        {item.product.name}
                      </Link>
                      <span className="order-item-meta">
                        {formatPrice(item.unitPrice)} × {item.quantity}
                      </span>
                    </div>
                    <span className="order-item-price">
                      {formatPrice(item.totalPrice)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="order-card-footer">
                <div className="order-shipping">
                  {order.shippingAddress && (
                    <span>
                      {order.shippingAddress}
                      {order.shippingCity ? `, ${order.shippingCity}` : ""}
                      {order.shippingState ? `, ${order.shippingState}` : ""}
                      {order.shippingZip ? ` ${order.shippingZip}` : ""}
                      {order.shippingCountry ? `, ${order.shippingCountry}` : ""}
                    </span>
                  )}
                  {order.paymentStatus && (
                    <span className="pay-badge">Payment: {order.paymentStatus}</span>
                  )}
                </div>
                <div className="order-total">
                  Total: <strong>{formatPrice(order.total)}</strong>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
