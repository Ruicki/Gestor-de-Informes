import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import "react-loading-skeleton/dist/skeleton.css";

// Layout
import MainLayout from "./layouts/MainLayout";

// Pages
import PanelAdmin from "./pages/PanelAdmin";
import Clientes from "./pages/Clientes";
import Informes from "./pages/Informes";

export default function App() {
  return (
    <BrowserRouter>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Navigate to="/admin" replace />} />
          <Route path="/admin" element={<PanelAdmin />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/informes" element={<Informes />} />
          <Route path="*" element={<p style={{ opacity: 0.85 }}>Ruta no encontrada</p>} />
        </Routes>
      </MainLayout>

      <Toaster
        position="bottom-right"
        containerStyle={{ zIndex: 99999 }}
        toastOptions={{
          style: {
            background: '#334155',
            color: '#fff',
            borderRadius: '8px',
            padding: '12px 16px',
          },
          success: {
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
    </BrowserRouter>
  );
}
