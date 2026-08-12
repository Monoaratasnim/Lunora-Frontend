import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../auth";
import { formatPrice, formatDate, formatDateTime } from "../utils";
import {
  AlertTriangleIcon,
  CheckCircleIcon,
  CloseIcon,
  CreditCardIcon,
  EditIcon,
  EyeIcon,
  PackageIcon,
  PlusIcon,
  RefreshIcon,
  TagIcon,
  TrashIcon,
  TrendingUpIcon,
} from "../components/icons";

const NEXT_STATUS = {
  PENDING: "PROCESSING",
  PROCESSING: "SHIPPED",
  SHIPPED: "DELIVERED",
  DELIVERED: "REFUNDED",
};

const ORDER_STATUS_META = {
  PENDING: { label: "Pending", className: "status-pending" },
  PROCESSING: { label: "Processing", className: "status-processing" },
  SHIPPED: { label: "Shipped", className: "status-shipped" },
  DELIVERED: { label: "Delivered", className: "status-delivered" },
  CANCELLED: { label: "Cancelled", className: "status-cancelled" },
  REFUNDED: { label: "Refunded", className: "status-refunded" },
};

const PAYMENT_STATUSES = ["PENDING", "PAID", "FAILED", "REFUNDED"];

const PAYMENT_STATUS_META = {
  PENDING: { label: "Pending", className: "status-pending" },
  PAID: { label: "Paid", className: "status-delivered" },
  FAILED: { label: "Failed", className: "status-cancelled" },
  REFUNDED: { label: "Refunded", className: "status-refunded" },
};

const EMPTY_PRODUCT = {
  name: "",
  slug: "",
  sku: "",
  price: "",
  categoryId: "",
  stockQuantity: "",
  description: "",
};

function formatAddress(order) {
  return [
    order.shippingAddress,
    order.shippingCity,
    order.shippingState,
    order.shippingZip,
    order.shippingCountry,
  ]
    .filter(Boolean)
    .join(", ");
}

export default function Admin() {
  const { user } = useAuth();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");

  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [busyOrderId, setBusyOrderId] = useState(null);

  const [notice, setNotice] = useState(null);
  const noticeTimer = useRef(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [catName, setCatName] = useState("");
  const [catSlug, setCatSlug] = useState("");
  const [catError, setCatError] = useState("");
  const [catSuccess, setCatSuccess] = useState("");
  const [catBusy, setCatBusy] = useState(false);
  const categoryFormRef = useRef(null);

  const [editingProductId, setEditingProductId] = useState(null);
  const [product, setProduct] = useState(EMPTY_PRODUCT);
  const [productError, setProductError] = useState("");
  const [productSuccess, setProductSuccess] = useState("");
  const [productBusy, setProductBusy] = useState(false);
  const productFormRef = useRef(null);

  useEffect(
    () => () => {
      if (noticeTimer.current) clearTimeout(noticeTimer.current);
    },
    []
  );

  function showNotice(kind, text) {
    setNotice({ kind, text });
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 5000);
  }

  function loadOrders() {
    setOrdersLoading(true);
    api
      .get("/api/orders?limit=100")
      .then((data) => {
        const list = data.orders || [];
        setOrders(list);
        setOrdersError("");
        setSelectedOrder((prev) => (prev ? list.find((o) => o.id === prev.id) || null : prev));
      })
      .catch((err) => setOrdersError(err.message))
      .finally(() => setOrdersLoading(false));
  }

  function loadLists() {
    setLoading(true);
    Promise.all([
      api.get("/api/categories?limit=100"),
      api.get("/api/products?limit=100"),
      api.get("/api/orders?limit=100"),
    ])
      .then(([catData, prodData, orderData]) => {
        setCategories(catData.categories || []);
        setProducts(prodData.products || []);
        setOrders(orderData.orders || []);
        setListError("");
        setOrdersError("");
      })
      .catch((err) => setListError(err.message))
      .finally(() => setLoading(false));
  }

  function refreshLists() {
    Promise.all([
      api.get("/api/categories?limit=100"),
      api.get("/api/products?limit=100"),
      api.get("/api/orders?limit=100"),
    ])
      .then(([catData, prodData, orderData]) => {
        setCategories(catData.categories || []);
        setProducts(prodData.products || []);
        setOrders(orderData.orders || []);
        setListError("");
        setOrdersError("");
      })
      .catch((err) => setListError(err.message));
  }

  useEffect(() => {
    loadLists();
  }, []);

  if (!user) {
    return (
      <div className="page container">
        <div className="loading-state">
          <div className="spinner" />
          <p>Loading…</p>
        </div>
      </div>
    );
  }

  if (user.role !== "ADMIN") {
    return (
      <div className="page container">
        <div className="empty-state">
          <span className="empty-icon">🔒</span>
          <h1>Access Denied</h1>
          <p>Only administrators can view this page.</p>
          <Link to="/" className="btn btn-primary">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  const totalStock = products.reduce((sum, p) => sum + p.stockQuantity, 0);
  const activeProducts = products.filter((p) => p.status === "ACTIVE").length;

  function resetCategoryForm() {
    setCatName("");
    setCatSlug("");
    setEditingCategoryId(null);
    setCatError("");
    setCatSuccess("");
  }

  function handleCategoryEdit(category) {
    setCatName(category.name);
    setCatSlug(category.slug);
    setEditingCategoryId(category.id);
    setCatError("");
    setCatSuccess("");
    categoryFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleCategorySubmit(event) {
    event.preventDefault();
    setCatError("");
    setCatSuccess("");
    setCatBusy(true);
    try {
      const payload = {
        name: catName.trim(),
        slug: catSlug.trim(),
      };
      if (editingCategoryId) {
        await api.patch(`/api/categories/${editingCategoryId}`, payload);
        setCatSuccess("Category updated successfully.");
        setEditingCategoryId(null);
      } else {
        await api.post("/api/categories", payload);
        setCatSuccess("Category created successfully.");
      }
      resetCategoryForm();
      refreshLists();
    } catch (err) {
      setCatError(err.message);
    } finally {
      setCatBusy(false);
    }
  }

  function handleProductChange(event) {
    const { name, value } = event.target;
    setProduct((prev) => ({ ...prev, [name]: value }));
  }

  function resetProductForm() {
    setProduct(EMPTY_PRODUCT);
    setEditingProductId(null);
    setProductError("");
    setProductSuccess("");
  }

  function handleProductEdit(item) {
    setProduct({
      name: item.name,
      slug: item.slug,
      sku: item.sku,
      price: String(item.price),
      categoryId: item.categoryId ? String(item.categoryId) : "",
      stockQuantity: String(item.stockQuantity),
      description: item.description || "",
    });
    setEditingProductId(item.id);
    setProductError("");
    setProductSuccess("");
    productFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function handleProductSubmit(event) {
    event.preventDefault();
    setProductError("");
    setProductSuccess("");
    setProductBusy(true);
    try {
      const payload = {
        name: product.name.trim(),
        slug: product.slug.trim(),
        sku: product.sku.trim(),
        price: Number(product.price),
        categoryId: Number(product.categoryId),
        stockQuantity: Number(product.stockQuantity),
        description: product.description.trim() || undefined,
      };
      if (editingProductId) {
        await api.patch(`/api/products/${editingProductId}`, payload);
        setProductSuccess("Product updated successfully.");
      } else {
        await api.post("/api/products", payload);
        setProductSuccess("Product created successfully.");
      }
      resetProductForm();
      refreshLists();
    } catch (err) {
      setProductError(err.message);
    } finally {
      setProductBusy(false);
    }
  }

  async function handleOrderStatusChange(orderId, nextStatus) {
    if (!nextStatus) return;
    setOrdersError("");
    setBusyOrderId(orderId);
    try {
      await api.patch(`/api/orders/${orderId}/status`, { status: nextStatus });
      await loadOrders();
      showNotice("success", `Order status updated to ${nextStatus}.`);
    } catch (err) {
      setOrdersError(err.message);
      showNotice("error", err.message);
    } finally {
      setBusyOrderId(null);
    }
  }

  async function handlePaymentStatusChange(orderId, nextPaymentStatus, currentStatus) {
    if (!nextPaymentStatus || nextPaymentStatus === currentStatus) return;
    setOrdersError("");
    setBusyOrderId(orderId);
    try {
      await api.patch(`/api/orders/${orderId}/payment-status`, {
        paymentStatus: nextPaymentStatus,
      });
      await loadOrders();
      showNotice("success", `Payment status updated to ${nextPaymentStatus}.`);
    } catch (err) {
      setOrdersError(err.message);
      showNotice("error", err.message);
    } finally {
      setBusyOrderId(null);
    }
  }

  function requestDelete(kind, item) {
    const label = kind === "order" ? `Order ${item.orderNumber}` : item.name;
    setConfirmDelete({ kind, id: item.id, label });
  }

  async function performDelete() {
    if (!confirmDelete) return;
    const { kind, id } = confirmDelete;
    setDeleting(true);
    try {
      const endpoint =
        kind === "product"
          ? `/api/products/${id}`
          : kind === "category"
            ? `/api/categories/${id}`
            : `/api/orders/${id}`;
      await api.delete(endpoint);
      const label = kind === "product" ? "Product" : kind === "category" ? "Category" : "Order";
      setConfirmDelete(null);
      showNotice("success", `${label} deleted successfully.`);
      if (kind === "order") {
        if (selectedOrder?.id === id) setSelectedOrder(null);
        await loadOrders();
      } else {
        await refreshLists();
        if (kind === "product" && editingProductId === id) resetProductForm();
        if (kind === "category" && editingCategoryId === id) resetCategoryForm();
      }
    } catch (err) {
      setConfirmDelete(null);
      showNotice("error", err.message);
    } finally {
      setDeleting(false);
    }
  }

  function cancelDelete() {
    if (deleting) return;
    setConfirmDelete(null);
  }

  return (
    <div className="page container">
      <div className="page-header admin-header">
        <div>
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Manage your catalog and inventory</p>
        </div>
      </div>

      {listError && <div className="alert alert-error">{listError}</div>}

      {notice && (
        <div
          className={`alert ${notice.kind === "success" ? "alert-success" : "alert-error"} admin-notice`}
          role="alert"
        >
          <span>{notice.text}</span>
          <button
            type="button"
            className="notice-close"
            onClick={() => setNotice(null)}
            aria-label="Dismiss notification"
          >
            <CloseIcon size={14} />
          </button>
        </div>
      )}

      <div className="admin-stats">
        <div className="stat-card">
          <span className="stat-icon stat-icon-primary">
            <PackageIcon size={22} />
          </span>
          <div>
            <span className="stat-value">{products.length}</span>
            <span className="stat-label">Total Products</span>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon stat-icon-success">
            <CheckCircleIcon size={22} />
          </span>
          <div>
            <span className="stat-value">{activeProducts}</span>
            <span className="stat-label">Active Products</span>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon stat-icon-accent">
            <TagIcon size={22} />
          </span>
          <div>
            <span className="stat-value">{categories.length}</span>
            <span className="stat-label">Categories</span>
          </div>
        </div>
        <div className="stat-card">
          <span className="stat-icon stat-icon-warning">
            <TrendingUpIcon size={22} />
          </span>
          <div>
            <span className="stat-value">{totalStock}</span>
            <span className="stat-label">Units in Stock</span>
          </div>
        </div>
      </div>

      <div className="admin-panel">
        <div className="panel-header">
          <h2 className="panel-title">
            <CreditCardIcon size={18} />
            Orders
            <span className="panel-count">{orders.length}</span>
          </h2>
          <span className="panel-subtitle">Manage customer orders and payment status</span>
        </div>

        {ordersError && <div className="alert alert-error">{ordersError}</div>}

        {ordersLoading ? (
          <div className="loading-state">
            <div className="spinner" />
            <p>Loading orders…</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table order-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th className="actions-cell">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => {
                  const nextStatus = NEXT_STATUS[order.status];
                  const statusMeta = ORDER_STATUS_META[order.status] || {
                    label: order.status,
                    className: "",
                  };
                  const payMeta = PAYMENT_STATUS_META[order.paymentStatus] || {
                    label: order.paymentStatus,
                    className: "",
                  };
                  const itemsSummary = order.items
                    .map((item) => `${item.product?.name || "Product"} ×${item.quantity}`)
                    .join(", ");
                  return (
                    <tr key={order.id} className={busyOrderId === order.id ? "row-busy" : ""}>
                      <td className="td-mono order-num">{order.orderNumber}</td>
                      <td>{order.user?.name || "—"}</td>
                      <td className="td-mono">{formatDate(order.createdAt)}</td>
                      <td className="td-items" title={itemsSummary}>
                        {itemsSummary || "—"}
                      </td>
                      <td className="td-price">{formatPrice(order.total)}</td>
                      <td>
                        <span className={`status-badge ${statusMeta.className}`}>
                          {statusMeta.label}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge ${payMeta.className}`}>
                          {payMeta.label}
                        </span>
                      </td>
                      <td className="actions-cell">
                        <div className="order-actions">
                          <button
                            type="button"
                            className="icon-btn"
                            title="View order details"
                            aria-label={`View order ${order.orderNumber}`}
                            onClick={() => setSelectedOrder(order)}
                          >
                            <EyeIcon size={17} />
                          </button>
                          {nextStatus ? (
                            <div className="select-icon">
                              <select
                                className="admin-select"
                                value=""
                                disabled={busyOrderId === order.id}
                                onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                                aria-label={`Update status of ${order.orderNumber} (currently ${statusMeta.label})`}
                              >
                                <option value="" disabled>
                                  Next status…
                                </option>
                                <option value={nextStatus}>Move to {ORDER_STATUS_META[nextStatus].label}</option>
                              </select>
                              <RefreshIcon size={14} />
                            </div>
                          ) : (
                            <span
                              className="order-no-action"
                              title="No further status transition available"
                            >
                              Final
                            </span>
                          )}
                          <div className="select-icon">
                            <select
                              className="admin-select"
                              value={order.paymentStatus}
                              disabled={busyOrderId === order.id}
                              onChange={(e) =>
                                handlePaymentStatusChange(order.id, e.target.value, order.paymentStatus)
                              }
                              aria-label={`Update payment status of ${order.orderNumber} (currently ${payMeta.label})`}
                            >
                              {PAYMENT_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                            <CreditCardIcon size={14} />
                          </div>
                          <button
                            type="button"
                            className="icon-btn icon-btn-danger"
                            title="Delete order"
                            aria-label={`Delete order ${order.orderNumber}`}
                            disabled={busyOrderId === order.id}
                            onClick={() => requestDelete("order", order)}
                          >
                            <TrashIcon size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan={8} className="td-empty">
                      No orders yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="admin-panel" ref={categoryFormRef}>
        <div className="panel-header">
          <h2 className="panel-title">
            <TagIcon size={18} />
            Categories
            <span className="panel-count">{categories.length}</span>
          </h2>
          <span className="panel-subtitle">Organize products into categories</span>
        </div>
        <form onSubmit={handleCategorySubmit} className="admin-form">
          <div className="admin-form-head">
            <h3 className="admin-form-title">
              {editingCategoryId ? (
                <>
                  <EditIcon size={16} />
                  Edit Category
                </>
              ) : (
                <>
                  <PlusIcon size={16} />
                  Add New Category
                </>
              )}
            </h3>
            {editingCategoryId && (
              <button type="button" className="btn btn-sm btn-outline" onClick={resetCategoryForm}>
                Cancel
              </button>
            )}
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="cat-name">
                Name
              </label>
              <input
                id="cat-name"
                type="text"
                className="form-control"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g. Electronics"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="cat-slug">
                Slug
              </label>
              <input
                id="cat-slug"
                type="text"
                className="form-control"
                value={catSlug}
                onChange={(e) => setCatSlug(e.target.value)}
                placeholder="my-category"
                required
              />
            </div>
          </div>
          {catError && <div className="alert alert-error">{catError}</div>}
          {catSuccess && <div className="alert alert-success">{catSuccess}</div>}
          <button type="submit" className="btn btn-primary" disabled={catBusy}>
            {catBusy ? "Saving…" : editingCategoryId ? "Save Changes" : "Create Category"}
          </button>
        </form>

        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <p>Loading categories…</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table category-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Slug</th>
                  <th>Status</th>
                  <th className="actions-cell">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td className="td-mono">{category.id}</td>
                    <td>{category.name}</td>
                    <td className="td-mono">{category.slug}</td>
                    <td>
                      <span className={`badge ${category.status === "ACTIVE" ? "badge-stock" : "badge-out"}`}>
                        {category.status || "ACTIVE"}
                      </span>
                    </td>
                    <td className="actions-cell">
                      <div className="action-group">
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit category"
                          aria-label={`Edit category ${category.name}`}
                          onClick={() => handleCategoryEdit(category)}
                        >
                          <EditIcon size={17} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn-danger"
                          title="Delete category"
                          aria-label={`Delete category ${category.name}`}
                          onClick={() => requestDelete("category", category)}
                        >
                          <TrashIcon size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {categories.length === 0 && (
                  <tr>
                    <td colSpan={5} className="td-empty">
                      No categories yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="admin-panel" ref={productFormRef}>
        <div className="panel-header">
          <h2 className="panel-title">
            <PackageIcon size={18} />
            Products
            <span className="panel-count">{products.length}</span>
          </h2>
          <span className="panel-subtitle">Add or update products in the catalog</span>
        </div>
        <form onSubmit={handleProductSubmit} className="admin-form">
          <div className="admin-form-head">
            <h3 className="admin-form-title">
              {editingProductId ? (
                <>
                  <EditIcon size={16} />
                  Edit Product
                </>
              ) : (
                <>
                  <PlusIcon size={16} />
                  Add New Product
                </>
              )}
            </h3>
            {editingProductId && (
              <button type="button" className="btn btn-sm btn-outline" onClick={resetProductForm}>
                Cancel
              </button>
            )}
          </div>
          <div className="form-grid-2">
            <div className="form-group">
              <label className="form-label" htmlFor="prod-name">
                Name
              </label>
              <input
                id="prod-name"
                type="text"
                name="name"
                className="form-control"
                value={product.name}
                onChange={handleProductChange}
                placeholder="Product name"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prod-slug">
                Slug
              </label>
              <input
                id="prod-slug"
                type="text"
                name="slug"
                className="form-control"
                value={product.slug}
                onChange={handleProductChange}
                placeholder="my-product"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prod-sku">
                SKU
              </label>
              <input
                id="prod-sku"
                type="text"
                name="sku"
                className="form-control"
                value={product.sku}
                onChange={handleProductChange}
                placeholder="SKU-001"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prod-price">
                Price
              </label>
              <input
                id="prod-price"
                type="number"
                name="price"
                className="form-control"
                min="0.01"
                step="0.01"
                value={product.price}
                onChange={handleProductChange}
                placeholder="49.99"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prod-category">
                Category
              </label>
              <select
                id="prod-category"
                name="categoryId"
                className="form-control"
                value={product.categoryId}
                onChange={handleProductChange}
                required
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="prod-stock">
                Stock Quantity
              </label>
              <input
                id="prod-stock"
                type="number"
                name="stockQuantity"
                className="form-control"
                min="0"
                step="1"
                value={product.stockQuantity}
                onChange={handleProductChange}
                placeholder="50"
                required
              />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="prod-desc">
              Description
            </label>
            <textarea
              id="prod-desc"
              name="description"
              className="form-control"
              value={product.description}
              onChange={handleProductChange}
              rows={3}
              placeholder="Short product description…"
            />
          </div>
          {productError && <div className="alert alert-error">{productError}</div>}
          {productSuccess && <div className="alert alert-success">{productSuccess}</div>}
          <button type="submit" className="btn btn-primary" disabled={productBusy}>
            {productBusy ? "Saving…" : editingProductId ? "Save Changes" : "Create Product"}
          </button>
        </form>

        {loading ? (
          <div className="loading-state">
            <div className="spinner" />
            <p>Loading products…</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="admin-table product-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th className="actions-cell">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((item) => (
                  <tr key={item.id}>
                    <td className="td-mono">{item.id}</td>
                    <td>
                      <Link to={`/products/${item.id}`} className="table-link">
                        {item.name}
                      </Link>
                    </td>
                    <td className="td-mono">{item.sku}</td>
                    <td className="td-price">{formatPrice(item.price)}</td>
                    <td className={item.stockQuantity > 0 ? "" : "td-out"}>{item.stockQuantity}</td>
                    <td>{item.category?.name || "—"}</td>
                    <td>
                      <span className={`badge ${item.status === "ACTIVE" ? "badge-stock" : "badge-out"}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="actions-cell">
                      <div className="action-group">
                        <Link
                          to={`/products/${item.id}`}
                          className="icon-btn"
                          title="View product"
                          aria-label={`View product ${item.name}`}
                        >
                          <EyeIcon size={17} />
                        </Link>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit product"
                          aria-label={`Edit product ${item.name}`}
                          onClick={() => handleProductEdit(item)}
                        >
                          <EditIcon size={17} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn-danger"
                          title="Delete product"
                          aria-label={`Delete product ${item.name}`}
                          onClick={() => requestDelete("product", item)}
                        >
                          <TrashIcon size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td colSpan={8} className="td-empty">
                      No products yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div
            className="modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Order ${selectedOrder.orderNumber}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2 className="modal-title">Order {selectedOrder.orderNumber}</h2>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="detail-grid">
                <div className="detail-item">
                  <span className="detail-label">Customer</span>
                  <span className="detail-value">{selectedOrder.user?.name || "—"}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Customer ID</span>
                  <span className="detail-value td-mono">{selectedOrder.userId}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Order Date</span>
                  <span className="detail-value">{formatDateTime(selectedOrder.createdAt)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Status</span>
                  <span
                    className={`status-badge ${ORDER_STATUS_META[selectedOrder.status]?.className || ""}`}
                  >
                    {(ORDER_STATUS_META[selectedOrder.status] || { label: selectedOrder.status }).label}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Payment</span>
                  <span
                    className={`status-badge ${PAYMENT_STATUS_META[selectedOrder.paymentStatus]?.className || ""}`}
                  >
                    {(PAYMENT_STATUS_META[selectedOrder.paymentStatus] || {
                      label: selectedOrder.paymentStatus,
                    }).label}
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Shipping Address</span>
                  <span className="detail-value detail-address">{formatAddress(selectedOrder)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Subtotal</span>
                  <span className="detail-value">{formatPrice(selectedOrder.subtotal)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Tax</span>
                  <span className="detail-value">{formatPrice(selectedOrder.tax)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Shipping</span>
                  <span className="detail-value">{formatPrice(selectedOrder.shippingFee)}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Total</span>
                  <span className="detail-value detail-total">{formatPrice(selectedOrder.total)}</span>
                </div>
              </div>

              <div className="detail-section-title">Products</div>
              <ul className="order-detail-items">
                {selectedOrder.items.map((item) => (
                  <li key={item.id} className="order-detail-item">
                    <div className="order-detail-item-info">
                      <span className="order-detail-item-name">
                        {item.product?.name || "Product"}
                      </span>
                      <span className="order-detail-item-meta">
                        Qty: {item.quantity} × {formatPrice(item.unitPrice)}
                      </span>
                    </div>
                    <span className="order-detail-item-total">{formatPrice(item.totalPrice)}</span>
                  </li>
                ))}
                {selectedOrder.items.length === 0 && (
                  <li className="order-detail-item">No items in this order.</li>
                )}
              </ul>
            </div>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="modal-overlay" onClick={cancelDelete}>
          <div
            className="modal confirm-modal"
            role="alertdialog"
            aria-modal="true"
            aria-label="Confirm delete"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2 className="modal-title">Confirm Delete</h2>
              <button
                type="button"
                className="modal-close"
                onClick={cancelDelete}
                aria-label="Cancel delete"
              >
                ×
              </button>
            </div>
            <div className="modal-body confirm-body">
              <span className="confirm-icon">
                <AlertTriangleIcon size={26} />
              </span>
              <p className="confirm-text">
                Are you sure you want to delete this {confirmDelete.kind}?
              </p>
              <p className="confirm-item">{confirmDelete.label}</p>
              <p className="confirm-hint">This action cannot be undone.</p>
              <div className="confirm-actions">
                <button type="button" className="btn btn-outline" onClick={cancelDelete} disabled={deleting}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={performDelete}
                  disabled={deleting}
                >
                  {deleting ? (
                    <>
                      <span className="spinner spinner-sm" aria-hidden="true" />
                      Deleting…
                    </>
                  ) : (
                    "Delete"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
