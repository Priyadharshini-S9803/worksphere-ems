import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import API from "../api/axios";
import toast from "react-hot-toast";

const EditEmployee = () => {
  const { id } = useParams();
  const [formData, setFormData] = useState({
    employeeName: "", department: "", salary: "", joiningDate: "", status: "ACTIVE",
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchEmployee = async () => {
      try {
        const res = await API.get(`/api/employees/${id}`);
        setFormData(res.data);
      } catch (err) {
        toast.error("Failed to load employee data!");
      }
    };
    fetchEmployee();
  }, [id]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.put(`/api/employees/${id}`, formData);
      toast.success("Employee updated successfully!");
      navigate("/employees");
    } catch (err) {
      toast.error("Failed to update employee!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-6 py-8">

        {/* Header */}
        <div className="mb-6">
          <Link to="/employees" className="text-indigo-600 hover:text-indigo-700 text-sm font-medium flex items-center gap-1 mb-3">
            ← Back to Employees
          </Link>
          <h2 className="text-2xl font-black text-gray-800">✏️ Edit Employee</h2>
          <p className="text-gray-500 text-sm mt-1">Update the employee information below</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">👤 Employee Name</label>
              <input type="text" name="employeeName" value={formData.employeeName}
                onChange={handleChange} required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">🏢 Department</label>
              <select name="department" value={formData.department}
                onChange={handleChange} required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition text-sm"
              >
                <option value="">Select Department</option>
                <option value="Engineering">Engineering</option>
                <option value="Marketing">Marketing</option>
                <option value="Sales">Sales</option>
                <option value="HR">HR</option>
                <option value="Finance">Finance</option>
                <option value="Operations">Operations</option>
                <option value="Design">Design</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">💰 Salary (₹)</label>
              <input type="number" name="salary" value={formData.salary}
                onChange={handleChange} required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">📅 Joining Date</label>
              <input type="date" name="joiningDate" value={formData.joiningDate}
                onChange={handleChange} required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white transition text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">✅ Status</label>
              <div className="flex gap-4">
                <label className={`flex-1 flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition ${
                  formData.status === "ACTIVE" ? "border-emerald-500 bg-emerald-50" : "border-gray-200 bg-gray-50"
                }`}>
                  <input type="radio" name="status" value="ACTIVE"
                    checked={formData.status === "ACTIVE"} onChange={handleChange} className="hidden"/>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    formData.status === "ACTIVE" ? "border-emerald-500 bg-emerald-500" : "border-gray-400"
                  }`}>
                    {formData.status === "ACTIVE" && <div className="w-2 h-2 bg-white rounded-full"/>}
                  </div>
                  <span className={`text-sm font-semibold ${formData.status === "ACTIVE" ? "text-emerald-700" : "text-gray-500"}`}>
                    ● Active
                  </span>
                </label>
                <label className={`flex-1 flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition ${
                  formData.status === "INACTIVE" ? "border-red-400 bg-red-50" : "border-gray-200 bg-gray-50"
                }`}>
                  <input type="radio" name="status" value="INACTIVE"
                    checked={formData.status === "INACTIVE"} onChange={handleChange} className="hidden"/>
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    formData.status === "INACTIVE" ? "border-red-400 bg-red-400" : "border-gray-400"
                  }`}>
                    {formData.status === "INACTIVE" && <div className="w-2 h-2 bg-white rounded-full"/>}
                  </div>
                  <span className={`text-sm font-semibold ${formData.status === "INACTIVE" ? "text-red-600" : "text-gray-500"}`}>
                    ● Inactive
                  </span>
                </label>
              </div>
            </div>

            <div className="flex gap-4 pt-2">
              <button type="submit" disabled={loading}
                className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-sm disabled:opacity-50">
                {loading ? "Updating..." : "✅ Update Employee"}
              </button>
              <Link to="/employees"
                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-200 transition text-center">
                Cancel
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EditEmployee;