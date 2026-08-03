import {
  BrowserRouter,
  Routes,
  Route
} from "react-router-dom";
import Campaigns from "./pages/Campaigns";
import Audience from "./pages/Audience";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Templates from "./pages/Templates";
import Notifications from "./pages/Notifications";

function App() {

  return (

    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={<Login />}
        />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/campaigns"
          element={<Campaigns />} />

        <Route
          path="/audience"
          element={<Audience />}
        />
        <Route
          path="/templates"
          element={<Templates />}
        />

      </Routes>

    </BrowserRouter>

  );
}

export default App;