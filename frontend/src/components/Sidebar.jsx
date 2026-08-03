import { Link } from "react-router-dom";
import {
    FiHome,
    FiUsers,
    FiBell,
    FiBarChart2,
    FiFileText,
    FiMessageSquare,
    FiLogOut
} from "react-icons/fi";

function Sidebar() {
    return (
        <div className="w-64 bg-slate-900 text-white min-h-screen p-6">

            <h2 className="text-2xl font-bold mb-8">
                AI Communication
            </h2>

            <nav className="space-y-2">

                <Link
                    to="/dashboard"
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-700"
                >
                    <FiHome />
                    Dashboard
                </Link>

                <Link
                    to="/audience"
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-700"
                >
                    <FiUsers />
                    Audience
                </Link>

                <Link
                    to="/campaigns"
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-700"
                >
                    <FiBell />
                    Campaigns
                </Link>

                <Link
                    to="/templates"
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-700"
                >
                    <FiFileText />
                    Templates
                </Link>

                <Link
                    to="/notifications"
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-700"
                >
                    <FiBell />
                    Notifications
                </Link>

                <Link
                    to="/analytics"
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-700"
                >
                    <FiBarChart2 />
                    Analytics
                </Link>

                <Link
                    to="/feedback"
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-700"
                >
                    <FiMessageSquare />
                    Feedback
                </Link>

            </nav>

            <button
                className="mt-10 flex items-center gap-3 bg-red-500 hover:bg-red-600 px-4 py-3 rounded-lg w-full"
                onClick={() => {
                    localStorage.removeItem("token");
                    window.location.href = "/";
                }}
            >
                <FiLogOut />
                Logout
            </button>

        </div>
    );
}

export default Sidebar;