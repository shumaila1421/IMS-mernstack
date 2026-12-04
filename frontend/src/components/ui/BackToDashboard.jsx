import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { UserStore } from "../../context/UserContext";

export default function BackToDashboard() {
  const navigate = useNavigate();
  const { user } = useContext(UserStore);

  // Staff ke paas Overview page nahi hota, is liye unhein ye button nahi dikhta
  if (user?.role === "staff") {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => navigate("/dashboard")}
      className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-emerald-700"
    >
      <ArrowLeft size={18} />
      Back to Dashboard
    </button>
  );
}
