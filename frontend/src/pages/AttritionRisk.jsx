import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import API from "../api/axios";
import toast from "react-hot-toast";

const riskConfig = {
  HIGH: {
    bg: "bg-red-50", border: "border-red-200",
    badge: "bg-red-100 text-red-700",
    dot: "bg-red-500", label: "High Risk", icon: "🔴"
  },
  MEDIUM: {
    bg: "bg-amber-50", border: "border-amber-200",
    badge: "bg-amber-100 text-amber-700",
    dot: "bg-amber-400", label: "Medium Risk", icon: "🟡"
  },
  LOW: {
    bg: "bg-emerald-50", border: "border-emerald-200",
    badge: "bg-emerald-100 text-emerald-700",
    dot: "bg-emerald-500", label: "Low Risk", icon: "🟢"
  },
};

const AttritionRisk = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await API.get("/api/dashboard/stats");
        setData(res.data);
      } catch {
        toast.error("Failed to load risk data!");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const employees = data?.attritionRisk || [];
  const filtered = filter === "ALL"
    ? employees
    : employees.filter(e => e.riskLevel === filter);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-red-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="mb-6">
          <Link to="/dashboard"
            className="text-indigo-600 text-sm font-medium hover:underline">
            ← Back to Dashboard
          </Link>
          <div className="flex justify-between items-start mt-3">
            <div>
              <h2 className="text-2xl font-black text-gray-800 flex items-center gap-2">
                ⚠️ Attrition Risk Predictor
              </h2>
              <p className="text-gray-500 text-sm mt-1">
                Rule-based risk analysis based on salary benchmarks and tenure patterns
              </p>
            </div>
          </div>
        </div>

        {/* Risk Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-red-600">High Risk</p>
                <p className="text-4xl font-black text-red-600 mt-1">
                  {data?.highRiskCount || 0}
                </p>
                <p className="text-xs text-red-400 mt-1">Likely to leave soon</p>
              </div>
              <span className="text-4xl">🔴</span>
            </div>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-amber-600">Medium Risk</p>
                <p className="text-4xl font-black text-amber-600 mt-1">
                  {data?.mediumRiskCount || 0}
                </p>
                <p className="text-xs text-amber-400 mt-1">Needs attention</p>
              </div>
              <span className="text-4xl">🟡</span>
            </div>
          </div>
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm font-medium text-emerald-600">Low Risk</p>
                <p className="text-4xl font-black text-emerald-600 mt-1">
                  {data?.lowRiskCount || 0}
                </p>
                <p className="text-xs text-emerald-400 mt-1">Stable employees</p>
              </div>
              <span className="text-4xl">🟢</span>
            </div>
          </div>
        </div>

        {/* How it works */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 mb-6">
          <p className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
            🧠 How Risk is Calculated
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="bg-indigo-50 rounded-xl p-4">
              <p className="font-semibold text-indigo-700 mb-1">💰 Salary Factor</p>
              <p className="text-gray-600 text-xs">Salary significantly below department average increases risk score</p>
            </div>
            <div className="bg-purple-50 rounded-xl p-4">
              <p className="font-semibold text-purple-700 mb-1">⏳ Tenure Factor</p>
              <p className="text-gray-600 text-xs">Long tenure (2+ years) without visible growth signals risk</p>
            </div>
            <div className="bg-amber-50 rounded-xl p-4">
              <p className="font-semibold text-amber-700 mb-1">📊 Combined Score</p>
              <p className="text-gray-600 text-xs">60+ = High Risk · 30–59 = Medium · Below 30 = Low Risk</p>
            </div>
          </div>
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-4">
          {["ALL", "HIGH", "MEDIUM", "LOW"].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                filter === f
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white text-gray-600 border border-gray-200 hover:bg-indigo-50"
              }`}>
              {f === "ALL" ? "All Employees" : `${f.charAt(0) + f.slice(1).toLowerCase()} Risk`}
              <span className="ml-2 bg-white/20 px-2 py-0.5 rounded-full text-xs">
                {f === "ALL" ? employees.length
                  : employees.filter(e => e.riskLevel === f).length}
              </span>
            </button>
          ))}
        </div>

        {/* Employee Risk Cards */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center">
            <p className="text-4xl mb-3">🎉</p>
            <p className="text-gray-500">No employees in this risk category!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((emp) => {
              const config = riskConfig[emp.riskLevel];
              const salaryDiff = Math.abs(emp.salary - emp.deptAvgSalary);
              const salaryPct = Math.round((salaryDiff / emp.deptAvgSalary) * 100);

              return (
                <div key={emp.id}
                  className={`${config.bg} ${config.border} border rounded-2xl p-5`}>

                  {/* Top row */}
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center font-bold text-indigo-600 shadow-sm">
                        {emp.employeeName?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-gray-800 text-sm">{emp.employeeName}</p>
                        <p className="text-xs text-gray-500">{emp.department}</p>
                      </div>
                    </div>
                    <span className={`${config.badge} px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1`}>
                      {config.icon} {config.label}
                    </span>
                  </div>

                  {/* Risk Score Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Risk Score</span>
                      <span className="font-bold">{emp.riskScore}/100</span>
                    </div>
                    <div className="h-2 bg-white rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all ${
                          emp.riskLevel === "HIGH" ? "bg-red-500"
                          : emp.riskLevel === "MEDIUM" ? "bg-amber-400"
                          : "bg-emerald-500"
                        }`}
                        style={{ width: `${emp.riskScore}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-white/60 rounded-xl p-3">
                      <p className="text-gray-500">Monthly Salary</p>
                      <p className="font-bold text-gray-800 mt-0.5">
                        ₹{emp.salary?.toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div className="bg-white/60 rounded-xl p-3">
                      <p className="text-gray-500">Dept Average</p>
                      <p className="font-bold text-gray-800 mt-0.5">
                        ₹{emp.deptAvgSalary?.toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div className="bg-white/60 rounded-xl p-3">
                      <p className="text-gray-500">Tenure</p>
                      <p className="font-bold text-gray-800 mt-0.5">
                        {Math.floor(emp.tenureMonths / 12)}y {emp.tenureMonths % 12}m
                      </p>
                    </div>
                    <div className="bg-white/60 rounded-xl p-3">
                      <p className="text-gray-500">vs Avg Salary</p>
                      <p className={`font-bold mt-0.5 ${
                        emp.salaryVsAvg === "above"
                          ? "text-emerald-600" : "text-red-600"
                      }`}>
                        {emp.salaryVsAvg === "above" ? "↑" : "↓"} {salaryPct}%
                      </p>
                    </div>
                  </div>

                  {/* Action hint */}
                  {emp.riskLevel === "HIGH" && (
                    <div className="mt-3 bg-red-100 rounded-xl p-3 text-xs text-red-700">
                      💡 <strong>Suggested action:</strong> Consider salary revision or growth discussion
                    </div>
                  )}
                  {emp.riskLevel === "MEDIUM" && (
                    <div className="mt-3 bg-amber-100 rounded-xl p-3 text-xs text-amber-700">
                      💡 <strong>Suggested action:</strong> Schedule 1-on-1 check-in meeting
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AttritionRisk;