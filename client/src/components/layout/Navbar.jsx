import { LogOut } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { navigationItems } from "./Sidebar";
import { useAuth } from "../../context/AuthContext";

function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/dashboard" className="font-bold text-indigo-700">PrexInter</Link>
        <div className="ml-auto flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-slate-900">
              {user?.name || "User"}
            </p>

            <p className="text-xs text-slate-500">
              {user?.email || ""}
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-600 font-bold text-white">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <LogOut size={16} />
            Logout
          </button>

        </div>
      </div>
      <nav aria-label="Main" className="flex overflow-x-auto border-t border-slate-100 px-2 lg:hidden">
        {navigationItems.map(({ path, label }) => (
          <Link key={path} to={path} className="whitespace-nowrap px-3 py-3 text-sm font-semibold text-indigo-700">
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export default Navbar;
