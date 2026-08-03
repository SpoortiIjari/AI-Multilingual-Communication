import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import DashboardCard from "../components/DashboardCard";
import AnalyticsChart from "../components/AnalyticsChart";
import { getDashboardStats } from "../services/dashboardService";

function Dashboard() {

    const [stats, setStats] = useState({
        campaigns: 0,
        audience: 0,
        notifications: 0,
        templates: 0
    });

    useEffect(() => {

        loadDashboard();

    }, []);

    const loadDashboard = async () => {

        try {

            const data = await getDashboardStats();

            setStats(data);

        } catch (error) {

            console.log(error);

        }

    };

    return (

        <div className="flex min-h-screen bg-gray-100">

            <Sidebar />

            <div className="flex-1 p-8">

                <h1 className="text-4xl font-bold mb-8">
                    Dashboard
                </h1>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

                    <DashboardCard
                        title="Campaigns"
                        value={stats.campaigns}
                    />

                    <DashboardCard
                        title="Audience"
                        value={stats.audience}
                    />

                    <DashboardCard
                        title="Notifications"
                        value={stats.notifications}
                    />

                    <DashboardCard
                        title="Templates"
                        value={stats.templates}
                    />

                </div>

                <AnalyticsChart />

            </div>

        </div>

    );
}

export default Dashboard;