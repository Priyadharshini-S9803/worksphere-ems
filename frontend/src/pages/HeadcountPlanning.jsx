import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import API from "../api/axios";
import toast from "react-hot-toast";

const DEPARTMENTS = [
  "Engineering", "Marketing", "Sales",
  "HR", "Finance", "Operations", "Design"
];

const HeadcountPlanning = () => {
  const [targets, setTargets] = useState({});
  const [analysis, setAnalysis] = useState(null);
  const [currentCounts, setCurrentCounts] = useState({});
  const [loading, setLoading] = useState(false);
  const [analyzed, setAnalyzed] = useState(false);

  // Load current employee counts
  useEffect(() => {
    const fetchCurrent = async () => {
      try {
        const res = await API.get("/api/employees");
        const counts = {};
        res.data
          .filter(e => e.status === "ACTIVE")
          .forEach(e => {
            counts[e.department] = (counts[e.department] || 0) + 1;
          });
        setCurrentCounts(counts);

        // Pre-fill targets with current counts
        const initial = {};
        DEPARTMENTS.forEach(d => {
          initial[d] = counts[d] || 0;
        });
        setTargets(initial);
      } catch {
        toast.error("Failed to load employee data!");
      }
    };
    fetchCurrent();
  }, []);

  const handleTargetChange = (dept, value) => {
    setTargets(prev => ({
      ...prev,
      [dept]: parseInt(value) || 0
    }));
  };

  const runAnalysis = async () => {
    setLoading(true);
    try {
      const numericTargets = {};
      Object.keys(targets).forEach(dept => {
        numericTargets[dept] = parseInt(targets[dept]) || 0;
      });

      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:8080/api/dashboard/headcount", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(numericTargets)
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`${res.status}: ${errorText}`);
      }

      const data = await res.json();
      setAnalysis(data);
      setAnalyzed(true);
      toast.success("Headcount analysis complete!");
    } catch (err) {
      console.error("Error:", err.message);
      toast.error("Analysis failed: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const statusConfig = {
    UNDERSTAFFED: {
      bg: "bg-red-50", border: "border-red-200",
      badge: "bg-red-100 text-red-700", icon: "🔴",
      label: "Understaffed"
    },
    OVERSTAFFED: {
      bg: "bg-amber-50", border: "border-amber-200",
      badge: "bg-amber-100 text-amber-700", icon: "🟡",
      label: "Overstaffed"
    },
    OPTIMAL: {
      bg: "bg-emerald-50", border: "border-emerald-200",
      badge: "bg-emerald-100 text-emerald-700", icon: "🟢",
      label: "Optimal"
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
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
              🎯 Headcount Planning Tool
            </h2>
            <p className="text-gray-500 text-sm mt-1">
              Set target headcount per department and instantly see gaps or surplus
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Input Panel */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-2">
              📝 Set Target Headcount
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              Enter how many employees you need in each department
            </p>

            <div className="space-y-4">
              {DEPARTMENTS.map((dept) => {
                const current = currentCounts[dept] || 0;
                return (
                  <div key={dept}
                    className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                    <div className="flex-1">
                      <p className="font-semibold text-gray-700 text-sm">{dept}</p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Current: <span className="font-bold text-indigo-600">{current}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleTargetChange(dept, (targets[dept] || 0) - 1)}
                        className="w-8 h-8 bg-gray-200 hover:bg-gray-300 rounded-lg flex items-center justify-center font-bold text-gray-600 transition">
                        −
                      </button>
                      <input
                        type="number" min="0"
                        value={targets[dept] || 0}
                        onChange={(e) => handleTargetChange(dept, e.target.value)}
                        className="w-16 text-center py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-bold text-gray-800"
                      />
                      <button
                        onClick={() => handleTargetChange(dept, (targets[dept] || 0) + 1)}
                        className="w-8 h-8 bg-indigo-100 hover:bg-indigo-200 rounded-lg flex items-center justify-center font-bold text-indigo-600 transition">
                        ＋
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={runAnalysis}
              disabled={loading}
              className="w-full mt-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3.5 rounded-xl font-bold hover:from-indigo-700 hover:to-purple-700 transition shadow-lg disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Analyzing...
                </>
              ) : "🎯 Run Headcount Analysis"}
            </button>
          </div>

          {/* Results Panel */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-bold text-gray-800 mb-2">
              📊 Analysis Results
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              Gap analysis — current vs target headcount
            </p>

            {!analyzed ? (
              <div className="text-center py-16">
                <p className="text-5xl mb-4">🎯</p>
                <p className="text-gray-400 font-medium">
                  Set your targets and click Run Analysis
                </p>
                <p className="text-gray-300 text-sm mt-2">
                  Results will appear here
                </p>
              </div>
            ) : (
              <>
                {/* Summary */}
                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="bg-indigo-50 rounded-xl p-3 text-center">
                    <p className="text-2xl font-black text-indigo-600">
                      {analysis?.totalCurrent || 0}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Current</p>
                  </div>
                  <div className="bg-purple-50 rounded-xl p-3 text-center">
                    <p className="text-2xl font-black text-purple-600">
                      {analysis?.totalTarget || 0}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Target</p>
                  </div>
                  <div className={`rounded-xl p-3 text-center ${
                    (analysis?.totalTarget - analysis?.totalCurrent) > 0
                      ? "bg-red-50" : "bg-emerald-50"
                  }`}>
                    <p className={`text-2xl font-black ${
                      (analysis?.totalTarget - analysis?.totalCurrent) > 0
                        ? "text-red-600" : "text-emerald-600"
                    }`}>
                      {analysis?.totalTarget - analysis?.totalCurrent > 0 ? "+" : ""}
                      {analysis?.totalTarget - analysis?.totalCurrent}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Net Gap</p>
                  </div>
                </div>

                {/* Department Results */}
                <div className="space-y-3">
                  {analysis?.analysis?.map((dept) => {
                    const config = statusConfig[dept.status];
                    return (
                      <div key={dept.department}
                        className={`${config.bg} ${config.border} border rounded-xl p-4`}>
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="font-bold text-gray-800 text-sm">
                              {dept.department}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              Current: <strong>{dept.current}</strong> →
                              Target: <strong>{dept.target}</strong>
                            </p>
                          </div>
                          <div className="text-right">
                            <span className={`${config.badge} px-2 py-1 rounded-lg text-xs font-bold`}>
                              {config.icon} {config.label}
                            </span>
                            <p className={`text-sm font-black mt-1 ${
                              dept.gap > 0 ? "text-red-600"
                              : dept.gap < 0 ? "text-amber-600"
                              : "text-emerald-600"
                            }`}>
                              {dept.gap > 0 ? `Need ${dept.gap} more`
                               : dept.gap < 0 ? `${Math.abs(dept.gap)} surplus`
                               : "Perfect ✓"}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeadcountPlanning;