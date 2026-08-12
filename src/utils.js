export function formatPrice(value) {
  const num = parseFloat(value);
  if (Number.isNaN(num)) return "$0.00";
  return num.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export function getProductImage(product, fallbackText) {
  if (product?.images && product.images.length > 0) return product.images[0];
  const text = encodeURIComponent(fallbackText || product?.name || "Product");
  return `https://placehold.co/800x600/e2e8f0/64748b?text=${text}&font=montserrat`;
}

export function stockInfo(stock) {
  if (stock <= 0) return { label: "Out of Stock", className: "badge-out" };
  if (stock <= 10) return { label: "Low Stock", className: "badge-low" };
  return { label: "In Stock", className: "badge-stock" };
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatDateTime(iso) {
  return new Date(iso).toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
