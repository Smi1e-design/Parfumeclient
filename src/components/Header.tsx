import { Heart, Menu, ShoppingBag, User } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { closeMenu, toggleMenu } from "../store/uiSlice";
import { logout } from "../store/authSlice";
import { useAppDispatch, useAppSelector } from "../store";

export function Header() {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { mobileMenuOpen } = useAppSelector((state) => state.ui);

  return (
    <header className="site-header">
      <div className="container nav-row">
        <Link to="/" className="brand-mark" onClick={() => dispatch(closeMenu())}>
          <span>Perfume</span>Shop
        </Link>
        <nav className={`nav-links ${mobileMenuOpen ? "open" : ""}`}>
          <NavLink to="/" onClick={() => dispatch(closeMenu())}>Home</NavLink>
          <NavLink to="/catalog" onClick={() => dispatch(closeMenu())}>Catalog</NavLink>
          <NavLink to="/favorites" onClick={() => dispatch(closeMenu())}>Wishlist</NavLink>
          <NavLink to="/orders" onClick={() => dispatch(closeMenu())}>Orders</NavLink>
          <NavLink to="/profile" onClick={() => dispatch(closeMenu())}>Profile</NavLink>
          {user ? (
            <button className="link-button" onClick={() => dispatch(logout())}>Logout</button>
          ) : (
            <>
              <NavLink to="/login" onClick={() => dispatch(closeMenu())}>Login</NavLink>
              <NavLink to="/register" onClick={() => dispatch(closeMenu())}>Register</NavLink>
            </>
          )}
        </nav>
        <div className="nav-actions">
          <Link to="/favorites" aria-label="Favorites"><Heart size={18} /></Link>
          <Link to="/cart" aria-label="Cart"><ShoppingBag size={18} /></Link>
          <Link to="/profile" aria-label="Profile"><User size={18} /></Link>
          <button className="menu-toggle" onClick={() => dispatch(toggleMenu())}>
            <Menu size={20} />
          </button>
        </div>
      </div>
    </header>
  );
}
