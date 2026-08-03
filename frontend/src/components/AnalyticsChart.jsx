import {
    ResponsiveContainer,
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
} from "recharts";

const data = [
    { month: "Jan", campaigns: 4 },
    { month: "Feb", campaigns: 8 },
    { month: "Mar", campaigns: 6 },
    { month: "Apr", campaigns: 10 },
    { month: "May", campaigns: 12 },
    { month: "Jun", campaigns: 9 },
];

function AnalyticsChart() {
    return (
        <div className="bg-white rounded-xl shadow-lg p-6 mt-8">
            <h2 className="text-xl font-semibold mb-6">
                Campaign Analytics
            </h2>

            <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data}>
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line
                        type="monotone"
                        dataKey="campaigns"
                        stroke="#2563eb"
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
}

export default AnalyticsChart;