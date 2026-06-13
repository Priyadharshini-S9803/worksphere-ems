import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    toast.success("Logged out successfully!");
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    { path: "/dashboard", label: "📊 Dashboard" },
    { path: "/employees", label: "👥 Employees" },
    { path: "/attrition-risk", label: "⚠️ Risk" },
    { path: "/salary-cost", label: "💸 Costs" },
    { path: "/headcount", label: "🎯 Planning" },
  ];

  return (
    <nav className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-purple-700 text-white px-8 py-0 shadow-xl">
      <div className="max-w-7xl mx-auto flex justify-between items-center h-16">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="bg-white text-indigo-600 font-black text-lg w-9 h-9 rounded-lg flex items-center justify-center shadow">
              E
            </div>
            <span className="font-bold text-xl tracking-wide">EMS</span>
          </div>
          <div className="flex gap-1">
            {navLinks.map(({ path, label }) => (
              <Link key={path} to={path}
                className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                  isActive(path)
                    ? "bg-white/20 text-white"
                    : "text-indigo-200 hover:bg-white/10 hover:text-white"
                }`}>
                {label}
              </Link>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-sm font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="hidden md:block">
              <p className="text-xs text-indigo-200">Welcome back</p>
              <p className="text-sm font-semibold">{user?.name}</p>
            </div>
          </div>
          <button onClick={handleLogout}
            className="bg-white/10 hover:bg-white/20 border border-white/20 text-white px-4 py-2 rounded-lg text-sm font-medium transition-all">
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;