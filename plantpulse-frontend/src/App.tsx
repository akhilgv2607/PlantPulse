
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import EquipmentPage from "./pages/Equipment";
import AlertsPage from "./pages/Alerts";
import EquipmentDetails from "./pages/EquipmentDetails";
import Analytics from "./pages/Analytics";

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#f5f6f4]">
        <Sidebar />

        <div className="ml-64 min-h-screen">
          <Header />

          <main className="p-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/equipment" element={<EquipmentPage />} />
              <Route
                path="/equipment/:equipmentId"
                element={<EquipmentDetails />}
              />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/alerts" element={<AlertsPage />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
