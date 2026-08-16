import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import {
    getCampaigns,
    deleteCampaign
} from "../services/campaignService";

function Campaigns() {

    const [campaigns, setCampaigns] = useState([]);
    const [search, setSearch] = useState("");

    useEffect(() => {
        loadCampaigns();
    }, []);

    const loadCampaigns = async () => {

        try {

            const data = await getCampaigns();

            console.log(data);

            setCampaigns(Array.isArray(data) ? data : data.data || []);

        } catch (error) {

            console.log(error);

        }

    };

    const handleDelete = async (id) => {

        if (!window.confirm("Delete this campaign?")) return;

        try {

            await deleteCampaign(id);

            loadCampaigns();

        } catch (error) {

            console.log(error);

            alert("Delete Failed");

        }

    };

    const filteredCampaigns = campaigns.filter((campaign) =>
        campaign.title?.toLowerCase().includes(search.toLowerCase()) ||
        campaign.district?.toLowerCase().includes(search.toLowerCase()) ||
        campaign.category?.toLowerCase().includes(search.toLowerCase())
    );

    return (

        <div className="flex min-h-screen bg-gray-100">

            <Sidebar />

            <div className="flex-1 p-8">

                <div className="flex justify-between items-center mb-6">

                    <div>

                        <h1 className="text-4xl font-bold">
                            Campaign Management
                        </h1>

                        <p className="text-gray-500 mt-1">
                            Total Campaigns : {campaigns.length}
                        </p>

                    </div>

                    <button
                        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg shadow"
                    >
                        + Create Campaign
                    </button>

                </div>

                <div className="bg-white rounded-xl shadow-lg p-6">

                    <input
                        type="text"
                        placeholder="🔍 Search Campaign..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full mb-5 p-3 border rounded-lg shadow-sm"
                    />

                    <table className="min-w-full">

                        <thead>

                            <tr className="border-b text-gray-700">

                                <th className="text-left py-3">ID</th>
                                <th className="text-left py-3">Title</th>
                                <th className="text-left py-3">District</th>
                                <th className="text-left py-3">Category</th>
                                <th className="text-left py-3">Status</th>
                                <th className="text-center py-3">Actions</th>

                            </tr>

                        </thead>

                        <tbody>

                            {filteredCampaigns.map((campaign) => (

                                <tr
                                    key={campaign.id}
                                    className="border-b hover:bg-gray-50 transition"
                                >

                                    <td className="py-4">
                                        {campaign.id}
                                    </td>

                                    <td className="font-semibold">
                                        {campaign.title}
                                    </td>

                                    <td>
                                        {campaign.district}
                                    </td>

                                    <td>
                                        {campaign.category}
                                    </td>

                                    <td>

                                        <span
                                            className={`px-3 py-1 rounded-full text-white text-sm font-semibold
                                            ${campaign.status === "Sent"
                                                    ? "bg-green-500"
                                                    : campaign.status === "Draft"
                                                        ? "bg-yellow-500"
                                                        : "bg-blue-500"
                                                }`}
                                        >
                                            {campaign.status}
                                        </span>

                                    </td>

                                    <td>

                                        <div className="flex gap-2 justify-center">

                                            <button
                                                className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded"
                                            >
                                                Edit
                                            </button>

                                            <button
                                                className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                                                onClick={() =>
                                                    handleDelete(campaign.id)
                                                }
                                            >
                                                Delete
                                            </button>

                                        </div>

                                    </td>

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

            </div>

        </div>

    );
}

export default Campaigns;