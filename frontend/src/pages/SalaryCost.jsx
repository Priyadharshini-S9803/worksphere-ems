import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import API from "../api/axios";
import toast from "react-hot-toast";

const SalaryCost = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await API.get("/api/dashboard/stats");
        setData(res.data);
      } catch {
        toast.error("Failed to load salary data!");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const deptCosts = data?.deptMonthlyCost
    ? Object.entries(data.deptMonthlyCost).sort((a, b) => b[1] - a[1])
    : [];

  const maxCost = deptCosts.length > 0
    ? Math.max(...deptCosts.map(([, v]) => v)) : 1;

  const deptColors = [
    "bg-indigo-500", "bg-purple-500", "bg-emerald-500",
    "bg-amber-500", "bg-rose-500", "bg-blue-500", "bg-teal-500"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-emerald-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="mb-6">
          <Link to="/dashboard"
            className="text-indigo-600 text-sm font-medium hover:underline">
            ← Back to Dashboard
          </Link>
          <div className="mt-3">
            <h2 className="text-2xl font-black text-gray-800 flex items-center gap-2">
              💸 Salary Cost Calculator
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Real-time payroll cost breakdown — monthly and annual projections
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : (
          <>
            {/* Top Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
              <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white shadow-lg">
                <p className="text-emerald-100 text-sm font-medium">Total Monthly Payroll</p>
                <p className="text-3xl font-black mt-2">
                  ₹{(data?.totalMonthlyCost || 0).toLocaleString("en-IN")}
                </p>
                <p className="text-emerald-200 text-xs mt-2">Active employees only</p>
              </div>
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white shadow-lg">
                <p className="text-indigo-100 text-sm font-medium">Projected Annual Cost</p>
                <p className="text-3xl font-black mt-2">
                  ₹{(data?.totalAnnualCost || 0).toLocaleString("en-IN")}
                </p>
                <p className="text-indigo-200 text-xs mt-2">Monthly × 12</p>
              </div>
              <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl p-6 text-white shadow-lg">
                <p className="text-amber-100 text-sm font-medium">Highest Cost Department</p>
                <p className="text-2xl font-black mt-2">
                  {data?.highestCostDept || "—"}
                </p>
                <p className="text-amber-200 text-xs mt-2">
                  ₹{deptCosts[0]?.[1]?.toLocaleString("en-IN") || 0}/month
                </p>
              </div>
            </div>

            {/* Department Breakdown */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
              <h3 className="text-lg font-bold text-gray-800 mb-6">
                🏢 Department-wise Cost Breakdown
              </h3>

              {deptCosts.length === 0 ? (
                <p className="text-center text-gray-400 py-8">No employee data yet</p>
              ) : (
                <div className="space-y-5">
                  {deptCosts.map(([dept, cost], index) => {
                    const pct = Math.round((cost / maxCost) * 100);
                    const annualCost = cost * 12;
                    return (
                      <div key={dept}>
                        <div className="flex justify-between items-center mb-2">
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${deptColors[index % deptColors.length]}`}></div>
                            <span className="font-semibold text-gray-700">{dept}</span>
                          </div>
                          <div className="text-right">
                            <span className="font-bold text-gray-800 text-sm">
                              ₹{cost.toLocaleString("en-IN")}/mo
                            </span>
                            <span className="text-gray-400 text-xs ml-2">
                              ₹{annualCost.toLocaleString("en-IN")}/yr
                            </span>
                          </div>
                        </div>
                        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ${deptColors[index % deptColors.length]}`}
                            style={{ width: `${pct}%` }}
                          ></div>
                        </div>
                        <div className="flex justify-between mt-1">
                          <span className="text-xs text-gray-400">
                            {Math.round((cost / (data?.totalMonthlyCost || 1)) * 100)}% of total payroll
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Cost Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-100">
                <h3 className="text-lg font-bold text-gray-800">📊 Full Cost Summary</h3>
              </div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left py-3 px-6 text-gray-500 font-semibold">Department</th>
                    <th className="text-right py-3 px-6 text-gray-500 font-semibold">Monthly Cost</th>
                    <th className="text-right py-3 px-6 text-gray-500 font-semibold">Annual Cost</th>
                    <th className="text-right py-3 px-6 text-gray-500 font-semibold">% of Total</th>
                  </tr>
                </thead>
                <tbody>
                  {deptCosts.map(([dept, cost]) => (
                    <tr key={dept} className="border-t border-gray-50 hover:bg-gray-50 transition">
                      <td className="py-4 px-6 font-semibold text-gray-800">{dept}</td>
                      <td className="py-4 px-6 text-right font-bold text-emerald-600">
                        ₹{cost.toLocaleString("en-IN")}
                      </td>
                      <td className="py-4 px-6 text-right text-gray-600">
                        ₹{(cost * 12).toLocaleString("en-IN")}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <span className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded-lg text-xs font-bold">
                          {Math.round((cost / (data?.totalMonthlyCost || 1)) * 100)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                  <tr className="border-t-2 border-gray-200 bg-indigo-50">
                    <td className="py-4 px-6 font-black text-gray-800">Total</td>
                    <td className="py-4 px-6 text-right font-black text-indigo-600">
                      ₹{(data?.totalMonthlyCost || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="py-4 px-6 text-right font-black text-indigo-600">
                      ₹{(data?.totalAnnualCost || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <span className="bg-indigo-600 text-white px-2 py-1 rounded-lg text-xs font-bold">100%</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SalaryCost;