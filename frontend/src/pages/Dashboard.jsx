import { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import API from "../api/axios";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

// ── Stat Card ─────────────────────────────────────
const StatCard = ({ title, value, color, icon, bg }) => (
  <div className={`${bg} rounded-2xl p-6 shadow-sm border border-white/60 hover:shadow-md transition-all hover:-translate-y-0.5`}>
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-medium text-gray-500 mb-1">{title}</p>
        <p className={`text-4xl font-black ${color}`}>{value}</p>
      </div>
      <div className="text-3xl bg-white rounded-xl w-12 h-12 flex items-center justify-center shadow-sm">
        {icon}
      </div>
    </div>
  </div>
);

// ── Employee Profile Modal ─────────────────────────
const ProfileModal = ({ employee, onClose }) => {
  if (!employee) return null;

  // Calculate tenure
  const joinDate = new Date(employee.joiningDate);
  const today = new Date();
  const totalMonths = (today.getFullYear() - joinDate.getFullYear()) * 12
    + (today.getMonth() - joinDate.getMonth());
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  const tenureText = years > 0
    ? `${years} year${years > 1 ? "s" : ""} ${months} month${months !== 1 ? "s" : ""}`
    : `${months} month${months !== 1 ? "s" : ""}`;

  const deptColors = {
    Engineering: "bg-blue-100 text-blue-700",
    Marketing: "bg-pink-100 text-pink-700",
    Sales: "bg-orange-100 text-orange-700",
    HR: "bg-purple-100 text-purple-700",
    Finance: "bg-green-100 text-green-700",
    Operations: "bg-yellow-100 text-yellow-700",
    Design: "bg-rose-100 text-rose-700",
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
        onClick={(e) => e.stopPropagation()}>

        {/* Header with gradient */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-8 text-center relative">
          <button onClick={onClose}
            className="absolute top-4 right-4 text-white/70 hover:text-white text-2xl font-light">
            ✕
          </button>
          {/* Avatar */}
          <div className="w-20 h-20 bg-white text-indigo-600 rounded-full flex items-center justify-center text-3xl font-black mx-auto mb-3 shadow-lg">
            {employee.employeeName?.charAt(0).toUpperCase()}
          </div>
          <h2 className="text-white text-xl font-bold">{employee.employeeName}</h2>
          <span className={`mt-2 inline-block px-3 py-1 rounded-full text-xs font-semibold ${deptColors[employee.department] || "bg-gray-100 text-gray-600"}`}>
            {employee.department}
          </span>
        </div>

        {/* Details */}
        <div className="p-6">
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-indigo-50 rounded-2xl p-4 text-center">
              <p className="text-2xl font-black text-indigo-600">{tenureText.split(" ")[0]}</p>
              <p className="text-xs text-gray-500 mt-1">
                {years > 0 ? "Years" : "Months"} at company
              </p>
              <p className="text-xs font-medium text-indigo-500 mt-1">{tenureText}</p>
            </div>
            <div className="bg-emerald-50 rounded-2xl p-4 text-center">
              <p className="text-2xl font-black text-emerald-600">
                {employee.status === "ACTIVE" ? "●" : "○"}
              </p>
              <p className="text-xs text-gray-500 mt-1">Status</p>
              <p className={`text-xs font-semibold mt-1 ${employee.status === "ACTIVE" ? "text-emerald-600" : "text-red-500"}`}>
                {employee.status}
              </p>
            </div>
          </div>

          {/* Info rows */}
          <div className="space-y-3">
            <div className="flex justify-between items-center py-3 border-b border-gray-100">
              <span className="text-gray-500 text-sm flex items-center gap-2">💰 Salary</span>
              <span className="font-bold text-gray-800">₹{employee.salary?.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between items-center py-3 border-b border-gray-100">
              <span className="text-gray-500 text-sm flex items-center gap-2">📅 Joined On</span>
              <span className="font-semibold text-gray-700">{employee.joiningDate}</span>
            </div>
            <div className="flex justify-between items-center py-3">
              <span className="text-gray-500 text-sm flex items-center gap-2">🪪 Employee ID</span>
              <span className="font-semibold text-gray-700">EMP-{String(employee.id).padStart(4, "0")}</span>
            </div>
          </div>

          <button onClick={onClose}
            className="w-full mt-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition">
            Close Profile
          </button>
        </div>
      </div>
    </div>
  );
};

// ── Time ago helper ────────────────────────────────
const timeAgo = (timestamp) => {
  const now = new Date();
  const then = new Date(timestamp);
  const diffMs = now - then;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? "s" : ""} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
};

// ── Action colors ──────────────────────────────────
const actionStyle = {
  ADDED: { bg: "bg-emerald-100", text: "text-emerald-700", icon: "➕", label: "Added" },
  UPDATED: { bg: "bg-amber-100", text: "text-amber-700", icon: "✏️", label: "Updated" },
  DELETED: { bg: "bg-red-100", text: "text-red-700", icon: "🗑️", label: "Deleted" },
};

// ── Main Dashboard ─────────────────────────────────
const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [allEmployees, setAllEmployees] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, empRes] = await Promise.all([
          API.get("/api/dashboard/stats"),
          API.get("/api/employees"),
        ]);
        setStats(statsRes.data);
        setAllEmployees(empRes.data);
      } catch (err) {
        toast.error("Failed to load dashboard data!");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      <Navbar />
      <div className="flex justify-center items-center h-96">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium">Loading dashboard...</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      <Navbar />

      {/* Profile Modal */}
      {selectedEmployee && (
        <ProfileModal
          employee={selectedEmployee}
          onClose={() => setSelectedEmployee(null)}
        />
      )}

      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* Welcome Banner */}
        <div className="mb-8 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold">Good day, {user?.name}! 👋</h1>
              <p className="text-indigo-200 mt-1">Here's what's happening with your team today.</p>
            </div>
            <div className="hidden md:block text-right">
              <p className="text-indigo-200 text-sm">
                {new Date().toLocaleDateString("en-IN", {
                  weekday: "long", year: "numeric",
                  month: "long", day: "numeric"
                })}
              </p>
            </div>
          </div>
        </div>

        {/* ── WORK ANNIVERSARY BANNER ── */}
        {stats?.anniversaries?.length > 0 && (
          <div className="mb-6 bg-gradient-to-r from-amber-400 to-orange-400 rounded-2xl p-5 shadow-md">
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">🎉</span>
              <h3 className="text-white font-bold text-lg">Work Anniversaries This Week!</h3>
            </div>
            <div className="flex flex-wrap gap-3">
              {stats.anniversaries.map((a, i) => (
                <div key={i} className="bg-white/20 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center gap-2">
                  <span className="text-xl">🏆</span>
                  <div>
                    <p className="text-white font-semibold text-sm">{a.employeeName}</p>
                    <p className="text-amber-100 text-xs">
                      {a.years} year{a.years > 1 ? "s" : ""} at {a.department}!
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <StatCard title="Total Employees" value={stats?.totalEmployees || 0}
            color="text-indigo-600" icon="👥" bg="bg-indigo-50" />
          <StatCard title="Active Employees" value={stats?.activeEmployees || 0}
            color="text-emerald-600" icon="✅" bg="bg-emerald-50" />
          <StatCard title="Departments" value={stats?.departmentCount || 0}
            color="text-amber-600" icon="🏢" bg="bg-amber-50" />
          <StatCard title="Joined This Month" value={stats?.recentlyJoinedCount || 0}
            color="text-purple-600" icon="🆕" bg="bg-purple-50" />
        </div>

        {/* Smart Insights */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
          <div className="flex items-center gap-2 mb-5">
            <span className="text-xl">💡</span>
            <h3 className="text-lg font-bold text-gray-800">Team Overview</h3>
            <span className="ml-auto bg-indigo-100 text-indigo-600 text-xs font-semibold px-3 py-1 rounded-full">
              Rule Based
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl p-5 border border-indigo-100">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">📅</span>
                <p className="font-semibold text-indigo-700">Recent Joinings</p>
              </div>
              <p className="text-gray-600 text-sm">{stats?.insightJoined || "No recent joinings"}</p>
            </div>
            <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl p-5 border border-emerald-100">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">🏆</span>
                <p className="font-semibold text-emerald-700">Most Active Department</p>
              </div>
              <p className="text-gray-600 text-sm font-medium">
                {stats?.mostActiveDepartment || "No data yet"}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom 2-column grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">

          {/* ── LIVE ACTIVITY FEED ── */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-5">
              <span className="text-xl">📰</span>
              <h3 className="text-lg font-bold text-gray-800">Live Activity Feed</h3>
              <span className="ml-auto flex items-center gap-1">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                <span className="text-xs text-emerald-600 font-medium">Live</span>
              </span>
            </div>

            {stats?.activityFeed?.length > 0 ? (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {stats.activityFeed.map((activity, index) => {
                  const style = actionStyle[activity.action] || actionStyle.UPDATED;
                  return (
                    <div key={index}
                      className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition">
                      <div className={`${style.bg} w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-sm`}>
                        {style.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-800">
                          <span className={`font-semibold ${style.text}`}>{style.label}</span>
                          {" "}
                          <span className="font-semibold">{activity.employeeName}</span>
                          {" "}in{" "}
                          <span className="text-indigo-600">{activity.department}</span>
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          by {activity.performedBy} · {timeAgo(activity.timestamp)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-4xl mb-2">📭</p>
                <p className="text-gray-400 text-sm">No activity yet — add an employee to start!</p>
              </div>
            )}
          </div>

          {/* ── EMPLOYEE PROFILE CARDS ── */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-2 mb-5">
              <span className="text-xl">🪪</span>
              <h3 className="text-lg font-bold text-gray-800">Employee Profiles</h3>
              <span className="ml-auto text-xs text-gray-400">Click to view details</span>
            </div>

            {allEmployees.length > 0 ? (
              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {allEmployees.slice(0, 8).map((emp) => {
                  const joinDate = new Date(emp.joiningDate);
                  const today = new Date();
                  const totalMonths = (today.getFullYear() - joinDate.getFullYear()) * 12
                    + (today.getMonth() - joinDate.getMonth());
                  const years = Math.floor(totalMonths / 12);
                  const months = totalMonths % 12;
                  const tenure = years > 0 ? `${years}y ${months}m` : `${months}m`;

                  return (
                    <div key={emp.id}
                      onClick={() => setSelectedEmployee(emp)}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-indigo-50 transition cursor-pointer group">
                      <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 text-white rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                        {emp.employeeName?.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-gray-800 text-sm truncate">{emp.employeeName}</p>
                        <p className="text-xs text-gray-400">{emp.department} · {tenure}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${emp.status === "ACTIVE" ? "bg-emerald-500" : "bg-red-400"}`}></span>
                        <span className="text-xs text-indigo-500 group-hover:text-indigo-700 font-medium opacity-0 group-hover:opacity-100 transition">
                          View →
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-10">
                <p className="text-4xl mb-2">👤</p>
                <p className="text-gray-400 text-sm">No employees yet — add some!</p>
              </div>
            )}
          </div>
        </div>

        {/* Recently Joined Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-5">
            <span className="text-xl">🕐</span>
            <h3 className="text-lg font-bold text-gray-800">Recently Joined Employees</h3>
          </div>
          {stats?.recentlyJoined?.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 rounded-xl">
                    <th className="text-left py-3 px-4 text-gray-500 font-semibold rounded-l-xl">Name</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-semibold">Department</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-semibold">Joining Date</th>
                    <th className="text-left py-3 px-4 text-gray-500 font-semibold rounded-r-xl">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentlyJoined.map((emp) => (
                    <tr key={emp.id}
                      className="border-t border-gray-50 hover:bg-indigo-50/30 transition cursor-pointer"
                      onClick={() => setSelectedEmployee(emp)}>
                      <td className="py-3 px-4 font-semibold text-gray-800">{emp.employeeName}</td>
                      <td className="py-3 px-4">
                        <span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded-lg text-xs font-medium">
                          {emp.department}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-gray-500">{emp.joiningDate}</td>
                      <td className="py-3 px-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          emp.status === "ACTIVE"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-100 text-red-700"
                        }`}>
                          {emp.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-5xl mb-3">👤</p>
              <p className="text-gray-400 font-medium">No employees joined in the last 30 days</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Dashboard;