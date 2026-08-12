import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api";
import ProductCard from "../components/ProductCard";

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState(searchParams.get("category") || "");

  useEffect(() => {
    Promise.all([
      api.get("/api/products?limit=100"),
      api.get("/api/categories?limit=100"),
    ])
      .then(([productData, catData]) => {
        setProducts(productData.products || []);
        setCategories(catData.categories || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function selectCategory(value) {
    setCategory(value);
    if (value) setSearchParams({ category: value });
    else setSearchParams({});
  }

  const filtered = useMemo(() => {
    let list = products;
    if (category) {
      list = list.filter((p) => String(p.category?.id) === String(category));
    }
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q)
      );
    }
    return list;
  }, [products, category, search]);

  return (
    <div className="page container">
      <div className="page-header">
        <h1 className="page-title">Products</h1>
        <p className="page-subtitle">
          {products.length} items available across {categories.length} categories
        </p>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <span className="search-icon" aria-hidden="true">
            🔍
          </span>
          <input
            type="search"
            className="form-control"
            placeholder="Search products…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="chips" role="group" aria-label="Filter by category">
          <button
            type="button"
            className={`chip ${!category ? "active" : ""}`}
            onClick={() => selectCategory("")}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`chip ${String(cat.id) === String(category) ? "active" : ""}`}
              onClick={() => selectCategory(String(cat.id))}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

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
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">🔎</span>
          <h3>No products found</h3>
          <p>
            {search || category
              ? "Try a different search term or category."
              : "There are no products available yet."}
          </p>
          {(search || category) && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setSearch("");
                selectCategory("");
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <>
          <p className="results-count">
            Showing {filtered.length} product{filtered.length !== 1 ? "s" : ""}
          </p>
          <div className="grid-products">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
