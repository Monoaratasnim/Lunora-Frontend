import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../auth";
import { useCart } from "../cart";
import StarRating from "../components/StarRating";
import { formatDate, formatPrice, getProductImage, stockInfo } from "../utils";

export default function ProductDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  const [reviews, setReviews] = useState([]);
  const [reviewsError, setReviewsError] = useState("");
  const [rating, setRating] = useState("5");
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitBusy, setSubmitBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError("");
    setActiveImage(0);
    api
      .get(`/api/products/${id}`)
      .then((data) => setProduct(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  function loadReviews() {
    api
      .get(`/api/reviews?productId=${id}`)
      .then((data) => setReviews(data.reviews || []))
      .catch((err) => setReviewsError(err.message));
  }

  useEffect(() => {
    setReviews([]);
    setReviewsError("");
    loadReviews();
  }, [id]);

  const averageRating = useMemo(() => {
    if (!reviews.length) return null;
    const sum = reviews.reduce((acc, r) => acc + Number(r.rating), 0);
    return sum / reviews.length;
  }, [reviews]);

  async function handleReviewSubmit(event) {
    event.preventDefault();
    setSubmitError("");
    setSubmitted(false);
    setSubmitBusy(true);
    try {
      const body = {
        rating: parseInt(rating, 10),
        comment: comment.trim(),
        productId: Number(id),
      };
      if (title.trim()) body.title = title.trim();
      await api.post("/api/reviews", body);
      setRating("5");
      setTitle("");
      setComment("");
      setSubmitted(true);
      loadReviews();
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitBusy(false);
    }
  }

  if (loading)
    return (
      <div className="page container">
        <div className="loading-state">
          <div className="spinner" />
          <p>Loading product…</p>
        </div>
      </div>
    );

  if (error) return <div className="page container alert alert-error">{error}</div>;
  if (!product)
    return (
      <div className="page container">
        <div className="empty-state">
          <span className="empty-icon">📦</span>
          <h3>Product not found</h3>
          <Link to="/products" className="btn btn-primary">
            Back to products
          </Link>
        </div>
      </div>
    );

  const maxQuantity = Math.max(1, product.stockQuantity);
  const outOfStock = product.stockQuantity < 1;
  const stock = stockInfo(product.stockQuantity);
  const images = product.images?.length ? product.images : [];
  const onSale =
    product.compareAtPrice &&
    parseFloat(product.compareAtPrice) > parseFloat(product.price);

  function handleAddToCart() {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  return (
    <div className="page container">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to="/products">Products</Link>
        <span aria-hidden="true">/</span>
        <span>{product.name}</span>
      </nav>

      <div className="product-layout">
        <div className="gallery">
          <div className="gallery-main">
            <img
              src={images[activeImage] || getProductImage(product)}
              alt={product.name}
            />
          </div>
          {images.length > 1 && (
            <div className="gallery-thumbs">
              {images.map((image, index) => (
                <button
                  key={image + index}
                  type="button"
                  className={`thumb ${index === activeImage ? "active" : ""}`}
                  onClick={() => setActiveImage(index)}
                >
                  <img src={image} alt={`${product.name} view ${index + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="product-info-panel">
          <span className="product-category">
            {product.category?.name || "Uncategorized"}
          </span>
          <h1 className="product-title">{product.name}</h1>

          {averageRating !== null && (
            <div className="product-meta">
              <StarRating rating={averageRating} size="md" />
              <span className="meta-text">
                {averageRating.toFixed(1)} · {reviews.length} review
                {reviews.length !== 1 ? "s" : ""}
              </span>
            </div>
          )}

          <div className="product-price-row">
            <span className="price price-lg">{formatPrice(product.price)}</span>
            {onSale && (
              <span className="price-old">{formatPrice(product.compareAtPrice)}</span>
            )}
          </div>

          <p className="product-lead">
            {product.description || "No description available."}
          </p>

          <div className="product-meta">
            <span className={`badge badge-lg ${stock.className}`}>{stock.label}</span>
            <span className="meta-text">{product.stockQuantity} in stock</span>
          </div>

          {!outOfStock && user?.role !== "ADMIN" && (
            <div className="purchase-row">
              <div className="qty-selector">
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <input
                  type="number"
                  className="qty-input"
                  min={1}
                  max={maxQuantity}
                  value={quantity}
                  onChange={(e) => {
                    const value = parseInt(e.target.value, 10);
                    if (Number.isNaN(value)) setQuantity(1);
                    else setQuantity(Math.min(Math.max(1, value), maxQuantity));
                  }}
                />
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => setQuantity((q) => Math.min(maxQuantity, q + 1))}
                  disabled={quantity >= maxQuantity}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                className="btn btn-primary btn-lg add-to-cart"
                onClick={handleAddToCart}
              >
                {added ? "✓ Added to Cart" : "Add to Cart"}
              </button>
            </div>
          )}

          {added && (
            <div className="alert alert-success added-note" role="status">
              Added {quantity} × {product.name} to your cart.
            </div>
          )}

          <dl className="detail-table">
            <div>
              <dt>SKU</dt>
              <dd>{product.sku || "—"}</dd>
            </div>
            <div>
              <dt>Category</dt>
              <dd>{product.category?.name || "Uncategorized"}</dd>
            </div>
            <div>
              <dt>Availability</dt>
              <dd>{stock.label}</dd>
            </div>
          </dl>
        </div>
      </div>

      <section className="reviews-section">
        <div className="section-header">
          <div>
            <h2 className="section-title">Customer Reviews</h2>
            <p className="section-subtitle">
              {reviews.length} review{reviews.length !== 1 ? "s" : ""}
              {averageRating !== null && ` · ${averageRating.toFixed(1)} average`}
            </p>
          </div>
        </div>

        {reviewsError && <div className="alert alert-error">{reviewsError}</div>}

        {reviews.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">💬</span>
            <h3>No reviews yet</h3>
            <p>Be the first to share your thoughts about this product.</p>
          </div>
        ) : (
          <div className="review-list">
            {reviews.map((review) => (
              <div key={review.id} className="review-card">
                <div className="review-avatar">
                  {(review.user?.name || "C")[0].toUpperCase()}
                </div>
                <div className="review-body">
                  <div className="review-header">
                    <div>
                      <span className="review-author">
                        {review.user?.name || "Customer"}
                      </span>
                      {review.title && (
                        <h4 className="review-title">{review.title}</h4>
                      )}
                    </div>
                    <div className="review-rating">
                      <StarRating rating={review.rating} size="sm" />
                      <span className="review-date">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                  </div>
                  {review.comment && <p className="review-comment">{review.comment}</p>}
                </div>
              </div>
            ))}
          </div>
        )}

        {user ? (
          <form onSubmit={handleReviewSubmit} className="review-form-card">
            <h3 className="form-title">Write a review</h3>
            <div className="form-group">
              <label className="form-label">Your rating</label>
              <div className="star-picker" role="group" aria-label="Select rating">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    className={`star-picker-btn ${Number(rating) >= value ? "active" : ""}`}
                    onClick={() => setRating(String(value))}
                    aria-label={`${value} star${value !== 1 ? "s" : ""}`}
                  >
                    ★
                  </button>
                ))}
                <span className="picker-value">
                  {rating} {Number(rating) === 1 ? "star" : "stars"}
                </span>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="review-title">
                Title (optional)
              </label>
              <input
                id="review-title"
                type="text"
                className="form-control"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={120}
                placeholder="Great quality, exactly as described"
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="review-comment">
                Comment
              </label>
              <textarea
                id="review-comment"
                className="form-control"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={2000}
                rows={4}
                placeholder="Share your experience with this product…"
                required
              />
            </div>
            {submitError && <div className="alert alert-error">{submitError}</div>}
            {submitted && (
              <div className="alert alert-success">Review submitted!</div>
            )}
            <button type="submit" className="btn btn-primary" disabled={submitBusy}>
              {submitBusy ? "Submitting…" : "Submit Review"}
            </button>
          </form>
        ) : (
          <p className="login-hint">
            <Link to="/login">Log in</Link> to write a review.
          </p>
        )}
      </section>
    </div>
  );
}
