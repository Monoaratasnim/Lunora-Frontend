import { Link } from "react-router-dom";
import { formatPrice, getProductImage, stockInfo } from "../utils";

export default function ProductCard({ product }) {
  const stock = stockInfo(product.stockQuantity);
  const onSale =
    product.compareAtPrice &&
    parseFloat(product.compareAtPrice) > parseFloat(product.price);

  return (
    <div className="product-card">
      <Link to={`/products/${product.id}`} className="product-image">
        <img src={getProductImage(product)} alt={product.name} loading="lazy" />
        <div className="product-badges">
          {onSale && <span className="badge badge-sale">Sale</span>}
          <span className={`badge ${stock.className}`}>{stock.label}</span>
        </div>
      </Link>
      <div className="product-info">
        <span className="product-category">
          {product.category?.name || "Uncategorized"}
        </span>
        <Link to={`/products/${product.id}`} className="product-name">
          {product.name}
        </Link>
        <p className="product-desc">
          {product.description || "No description available."}
        </p>
        <div className="product-price-row">
          <span className="price">{formatPrice(product.price)}</span>
          {onSale && (
            <span className="price-old">{formatPrice(product.compareAtPrice)}</span>
          )}
        </div>
        <div className="product-actions">
          <Link to={`/products/${product.id}`} className="btn btn-outline btn-block">
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
}
