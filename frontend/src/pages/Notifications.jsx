import Sidebar from "../components/Sidebar";

function Notifications() {

    return (

        <div className="flex min-h-screen bg-gray-100">

            <Sidebar />

            <div className="flex-1 p-8">

                <div className="flex justify-between items-center mb-6">

                    <div>
                        <h1 className="text-4xl font-bold">
                            Notifications
                        </h1>

                        <p className="text-gray-500">
                            Manage all notifications
                        </p>
                    </div>

                    <button className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-lg shadow">
                        + Create Notification
                    </button>

                </div>

                <div className="bg-white rounded-xl shadow-lg p-6">

                    <h2 className="text-xl font-semibold mb-4">
                        Notification List
                    </h2>

                    <p className="text-gray-500">
                        Notifications will appear here.
                    </p>

                </div>

            </div>

        </div>

    );

}

export default Notifications;