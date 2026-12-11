import { LogOut } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import AdminLayout from "@/components/admin/AdminLayout";

export default function LogoutConfirmation() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/admin-login");
  };

  return (
    <AdminLayout>
      <div className="flex items-start justify-center mt-20">
        <div className="bg-white rounded-2xl p-10 max-w-sm w-full mx-auto shadow-lg text-center">
          {/* Icon */}
          <LogOut className="w-12 h-12 mx-auto mb-5 text-[#B86544]" strokeWidth={1.5} />

          {/* Title */}
          <h2 className="text-xl font-bold text-gray-800 mb-3">
            Confirm Logout
          </h2>

          {/* Description */}
          <p className="text-gray-600 text-sm mb-8">
            Are you sure you want to logout from the admin panel?
          </p>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={handleLogout}
              className="bg-[#7B1F3A] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#5a1629] transition"
            >
              Yes, Logout
            </button>
            <button
              onClick={() => navigate(-1)}
              className="bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-200 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export { LogoutConfirmation };

