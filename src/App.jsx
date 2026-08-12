import { useState } from "react";
import {
  BrowserRouter,
  Link,
  Navigate,
  NavLink,
  Route,
  Routes,
  useNavigate,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./auth";
import { CartProvider, useCart } from "./cart";
import ProtectedRoute from "./ProtectedRoute";
import Admin from "./pages/Admin";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import MyOrders from "./pages/MyOrders";
import ProductDetails from "./pages/ProductDetails";
import Products from "./pages/Products";
import Register from "./pages/Register";

function Footer() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col footer-about">
            <Link to="/" className="navbar-brand footer-brand">
              <span className="brand-mark">L</span>
              <span className="brand-name">
                Lun<span>ora</span>
              </span>
            </Link>
            <p className="footer-text">
              A modern marketplace for electronics, fashion and home decor.
              Quality products, fair prices, and delivery you can count on.
            </p>
          </div>
          <div className="footer-col">
            <h4 className="footer-title">Shop</h4>
            <Link to="/products" className="footer-link">
              All Products
            </Link>
            <Link to="/products?category=" className="footer-link">
              Browse Categories
            </Link>
            {!isAdmin && (
              <Link to="/cart" className="footer-link">
                Cart
              </Link>
            )}
          </div>
          <div className="footer-col">
            <h4 className="footer-title">Account</h4>
            {!isAdmin && (
              <Link to="/orders" className="footer-link">
                My Orders
              </Link>
            )}
            <Link to="/login" className="footer-link">
              Log In
            </Link>
            <Link to="/register" className="footer-link">
              Register
            </Link>
          </div>
          <div className="footer-col">
            <h4 className="footer-title">Contact</h4>
            <p className="footer-text">hello@lunora.com</p>
            <p className="footer-text">+1 (555) 123-4567</p>
            <p className="footer-text">123 Market Street, Springfield</p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Lunora. All rights reserved.</span>
          <span>Modern Online Store</span>
        </div>
      </div>
    </footer>
  );
}

function Nav() {
  const { user, logout } = useAuth();
  const { totalQuantity } = useCart();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const firstName = user?.name?.split(" ")[0] || "there";

  function handleLogout() {
    logout();
    navigate("/login");
    setOpen(false);
  }

  const linkClass = ({ isActive }) =>
    `nav-link ${isActive ? "active" : ""}`;

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-brand" onClick={() => setOpen(false)}>
          <span className="brand-mark">L</span>
          <span className="brand-name">
            Lun<span>ora</span>
          </span>
        </Link>

        <div className={`nav-links ${open ? "open" : ""}`}>
          <NavLink to="/" end className={linkClass} onClick={() => setOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/products" className={linkClass} onClick={() => setOpen(false)}>
            Products
          </NavLink>
          {user?.role !== "ADMIN" && (
            <NavLink to="/cart" className={linkClass} onClick={() => setOpen(false)}>
              Cart
              {totalQuantity > 0 && (
                <span className="nav-cart-badge">{totalQuantity}</span>
              )}
            </NavLink>
          )}
          {user && user.role !== "ADMIN" && (
            <NavLink to="/orders" className={linkClass} onClick={() => setOpen(false)}>
              My Orders
            </NavLink>
          )}
          {user?.role === "ADMIN" && (
            <NavLink to="/admin" className={linkClass} onClick={() => setOpen(false)}>
              Admin
            </NavLink>
          )}
          <div className="nav-auth-mobile">
            {user ? (
              <>
                <div className="user-chip">
                  <span className="avatar avatar-sm">
                    {user.name?.[0]?.toUpperCase()}
                  </span>
                  <span>Hi, {firstName}</span>
                </div>
                <button type="button" className="btn btn-outline btn-block" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-block" onClick={() => setOpen(false)}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-block" onClick={() => setOpen(false)}>
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="navbar-right">
          <div className="nav-auth-desktop">
            {user ? (
              <>
                <div className="user-chip">
                  <span className="avatar avatar-sm">
                    {user.name?.[0]?.toUpperCase()}
                  </span>
                  <span className="user-greeting">Hi, {firstName}</span>
                </div>
                <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  Sign Up
                </Link>
              </>
            )}
          </div>
          <button
            type="button"
            className={`nav-toggle ${open ? "open" : ""}`}
            onClick={() => setOpen(!open)}
            aria-label="Toggle navigation menu"
            aria-expanded={open}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>
    </nav>
  );
}

function Layout() {
  return (
    <div className="layout">
      <Nav />
      <main className="app-main">
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetails />} />
          <Route path="/cart" element={<Cart />} />
          <Route
            path="/checkout"
            element={
              <ProtectedRoute>
                <Checkout />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <MyOrders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <Admin />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <Layout />
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
