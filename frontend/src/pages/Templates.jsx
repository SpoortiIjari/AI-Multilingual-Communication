import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { getTemplates } from "../services/templateService";

function Templates() {

    const [templates, setTemplates] = useState([]);

    useEffect(() => {
        loadTemplates();
    }, []);

    const loadTemplates = async () => {

        try {

            const response = await getTemplates();

            setTemplates(response.data || []);

        } catch (err) {

            console.log(err);

        }

    };

    return (

        <div className="flex min-h-screen bg-gray-100">

            <Sidebar />

            <div className="flex-1 p-8">

                <div className="flex justify-between items-center mb-6">

                    <div>

                        <h1 className="text-4xl font-bold">
                            Templates
                        </h1>

                        <p className="text-gray-500">
                            {templates.length} Templates
                        </p>

                    </div>

                    <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg shadow">
                        + Create Template
                    </button>

                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                    {templates.map((template) => (

                        <div
                            key={template.id}
                            className="bg-white rounded-xl shadow-lg p-6"
                        >

                            <h2 className="text-xl font-bold mb-2">
                                {template.title}
                            </h2>

                            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                                {template.campaign_type}
                            </span>

                            <p className="mt-4 text-gray-600">
                                {template.content}
                            </p>

                            <div className="mt-5 flex justify-between">

                                <span className="text-gray-500">
                                    🌐 {template.language}
                                </span>

                                <button className="text-blue-600 font-semibold">
                                    View
                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            </div>

        </div>

    );
}

export default Templates;