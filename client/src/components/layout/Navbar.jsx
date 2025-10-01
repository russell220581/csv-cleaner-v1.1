import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useAuth } from '@/features/auth/useAuth';
import { logout } from '@/features/auth/authSlice';
import Logo from '@/components/shared/Logo';

const Navbar = () => {
  const { user, isAuthenticated } = useAuth();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const navLinkClasses = ({ isActive }) =>
    `btn btn-ghost btn-sm ${isActive ? 'btn-active' : ''}`;

  return (
    <div className="navbar bg-base-200">
      <div className="navbar-start">
        <Link
          to={isAuthenticated ? '/dashboard' : '/'}
          className="btn btn-ghost text-xl"
        >
          <Logo />
          CSV Cleaner
        </Link>
      </div>
      <div className="navbar-center hidden lg:flex">
        <ul className="menu menu-horizontal px-1">
          <li>
            <NavLink to="/pricing" className={navLinkClasses}>
              Pricing
            </NavLink>
          </li>
        </ul>
      </div>
      <div className="navbar-end gap-2">
        {isAuthenticated ? (
          <>
            <span className="text-sm hidden sm:inline">
              Welcome, {user?.name}!
            </span>
            <button className="btn btn-ghost" onClick={handleLogout}>
              Log Out
            </button>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost">
              Log In
            </Link>
            <Link to="/register" className="btn btn-primary">
              Get Started
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default Navbar;
