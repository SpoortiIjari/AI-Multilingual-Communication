import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { getAudience } from "../services/audienceService";

function Audience() {

    const [audience, setAudience] = useState([]);
    const [search, setSearch] = useState("");

    useEffect(() => {
        loadAudience();
    }, []);

    const loadAudience = async () => {

        try {

            const response = await getAudience();

            setAudience(response.data || response);

        } catch (err) {

            console.log(err);

        }

    };

    const filteredAudience = audience.filter((person) =>
        person.full_name?.toLowerCase().includes(search.toLowerCase()) ||
        person.district?.toLowerCase().includes(search.toLowerCase())
    );

    return (

        <div className="flex min-h-screen bg-gray-100">

            <Sidebar />

            <div className="flex-1 p-8">

                <div className="flex justify-between items-center mb-6">

                    <div>

                        <h1 className="text-4xl font-bold">
                            Audience Management
                        </h1>

                        <p className="text-gray-500">
                            {audience.length} Audience Members
                        </p>

                    </div>

                    <button className="bg-blue-600 text-white px-5 py-3 rounded-lg">
                        + Add Audience
                    </button>

                </div>

                <div className="bg-white p-6 rounded-xl shadow">

                    <input
                        className="w-full border rounded-lg p-3 mb-5"
                        placeholder="Search Audience..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <table className="min-w-full">

                        <thead>
                            <tr className="border-b text-left">
                                <th className="py-3">ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>District</th>
                                <th>Language</th>
                                <th>Category</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>

                            {filteredAudience.map((person) => (

                                <tr
                                    key={person.id}
                                    className="border-b hover:bg-gray-50 transition"
                                >

                                    <td className="py-3">{person.id}</td>

                                    <td>{person.full_name}</td>

                                    <td>{person.email}</td>

                                    <td>{person.phone}</td>

                                    <td>{person.district}</td>

                                    <td>{person.language}</td>

                                    <td>
                                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm">
                                            {person.category}
                                        </span>
                                    </td>

                                    <td>

                                        <button className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded mr-2">
                                            Edit
                                        </button>

                                        <button className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded">
                                            Delete
                                        </button>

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

export default Audience;