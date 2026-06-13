import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import API from "../api/axios";
import toast from "react-hot-toast";

const ITEMS_PER_PAGE = 5; // Show 5 employees per page

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const fetchEmployees = async () => {
    try {
      const res = await API.get("/api/employees");
      setEmployees(res.data);
    } catch (err) {
      toast.error("Failed to load employees!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchEmployees(); }, []);

  // Reset to page 1 when searching
  const handleSearch = async (e) => {
    const value = e.target.value;
    setSearch(value);
    setCurrentPage(1);
    if (value.trim() === "") { fetchEmployees(); return; }
    try {
      const res = await API.get(`/api/employees/search?name=${value}`);
      setEmployees(res.data);
    } catch (err) {
      toast.error("Search failed!");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this employee?")) return;
    try {
      await API.delete(`/api/employees/${id}`);
      toast.success("Employee deleted!");
      fetchEmployees();
      // Go back one page if current page becomes empty
      const newTotal = employees.length - 1;
      const newTotalPages = Math.ceil(newTotal / ITEMS_PER_PAGE);
      if (currentPage > newTotalPages) setCurrentPage(Math.max(1, newTotalPages));
    } catch (err) {
      toast.error("Failed to delete employee!");
    }
  };

  const exportCSV = () => {
    const headers = ["ID,Name,Department,Salary,Joining Date,Status"];
    const rows = employees.map(
      (e) => `${e.id},${e.employeeName},${e.department},${e.salary},${e.joiningDate},${e.status}`
    );
    const csv = [...headers, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "employees.csv";
    a.click();
    toast.success("Report exported!");
  };

  // ── Pagination logic ──────────────────────────────
  const totalPages = Math.ceil(employees.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const currentEmployees = employees.slice(startIndex, endIndex);

  const goToPage = (page) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Generate page numbers to show
  const getPageNumbers = () => {
    const pages = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      if (currentPage <= 3) {
        pages.push(1, 2, 3, 4, "...", totalPages);
      } else if (currentPage >= totalPages - 2) {
        pages.push(1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
      } else {
        pages.push(1, "...", currentPage - 1, currentPage, currentPage + 1, "...", totalPages);
      }
    }
    return pages;
  };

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
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-black text-gray-800">👥 Employees</h2>
            <p className="text-gray-500 text-sm mt-1">
              Showing {employees.length === 0 ? 0 : startIndex + 1}–{Math.min(endIndex, employees.length)} of {employees.length} employees
            </p>
          </div>
          <div className="flex gap-3">
            <button onClick={exportCSV}
              className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm">
              📥 Export CSV
            </button>
            <Link to="/employees/add"
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm">
              ＋ Add Employee
            </Link>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
            <input type="text" value={search} onChange={handleSearch}
              placeholder="Search employees by name..."
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition text-sm"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-4">
          {loading ? (
            <div className="flex justify-center items-center py-20">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : employees.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-5xl mb-3">🔍</p>
              <p className="text-gray-400 font-medium">No employees found</p>
              <Link to="/employees/add"
                className="mt-4 inline-block bg-indigo-600 text-white px-6 py-2 rounded-xl text-sm font-semibold hover:bg-indigo-700 transition">
                Add First Employee
              </Link>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                  <th className="text-left py-4 px-5 font-semibold">#</th>
                  <th className="text-left py-4 px-5 font-semibold">Name</th>
                  <th className="text-left py-4 px-5 font-semibold">Department</th>
                  <th className="text-left py-4 px-5 font-semibold">Salary</th>
                  <th className="text-left py-4 px-5 font-semibold">Joining Date</th>
                  <th className="text-left py-4 px-5 font-semibold">Status</th>
                  <th className="text-left py-4 px-5 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentEmployees.map((emp, index) => (
                  <tr key={emp.id} className="border-t border-gray-50 hover:bg-indigo-50/30 transition-all">
                    <td className="py-4 px-5 text-gray-400 font-medium">
                      {startIndex + index + 1}
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0">
                          {emp.employeeName?.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold text-gray-800">{emp.employeeName}</span>
                      </div>
                    </td>
                    <td className="py-4 px-5">
                      <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${deptColors[emp.department] || "bg-gray-100 text-gray-600"}`}>
                        {emp.department}
                      </span>
                    </td>
                    <td className="py-4 px-5 font-semibold text-gray-700">
                      ₹{emp.salary?.toLocaleString("en-IN")}
                    </td>
                    <td className="py-4 px-5 text-gray-500">{emp.joiningDate}</td>
                    <td className="py-4 px-5">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        emp.status === "ACTIVE"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-red-100 text-red-600"
                      }`}>
                        {emp.status === "ACTIVE" ? "● Active" : "● Inactive"}
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      <div className="flex gap-2">
                        <Link to={`/employees/edit/${emp.id}`}
                          className="bg-amber-50 text-amber-600 hover:bg-amber-100 px-3 py-1.5 rounded-lg text-xs font-semibold transition">
                          ✏️ Edit
                        </Link>
                        <button onClick={() => handleDelete(emp.id)}
                          className="bg-red-50 text-red-600 hover:bg-red-100 px-3 py-1.5 rounded-lg text-xs font-semibold transition">
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* ── Pagination Controls ── */}
        {totalPages > 1 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 px-6 py-4">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">

              {/* Info text */}
              <p className="text-sm text-gray-500">
                Page <span className="font-semibold text-gray-700">{currentPage}</span> of{" "}
                <span className="font-semibold text-gray-700">{totalPages}</span>
              </p>

              {/* Page buttons */}
              <div className="flex items-center gap-1">

                {/* Previous */}
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-gray-100 text-gray-600 hover:bg-indigo-100 hover:text-indigo-600"
                >
                  ← Prev
                </button>

                {/* Page numbers */}
                {getPageNumbers().map((page, index) =>
                  page === "..." ? (
                    <span key={`dots-${index}`} className="px-3 py-2 text-gray-400 text-sm">
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      onClick={() => goToPage(page)}
                      className={`w-9 h-9 rounded-xl text-sm font-semibold transition-all ${
                        currentPage === page
                          ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                          : "bg-gray-100 text-gray-600 hover:bg-indigo-100 hover:text-indigo-600"
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}

                {/* Next */}
                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed bg-gray-100 text-gray-600 hover:bg-indigo-100 hover:text-indigo-600"
                >
                  Next →
                </button>

              </div>

              {/* Jump to page */}
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span>Go to</span>
                <input
                  type="number" min="1" max={totalPages}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const val = parseInt(e.target.value);
                      if (val >= 1 && val <= totalPages) {
                        goToPage(val);
                        e.target.value = "";
                      }
                    }
                  }}
                  placeholder={currentPage}
                  className="w-14 px-2 py-1.5 border border-gray-200 rounded-lg text-center focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                />
                <span>page</span>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Employees;