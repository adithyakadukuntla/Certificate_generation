import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { Analytics } from "@vercel/analytics/react";

import router from "./certificate_components";
import Certificate_Gen from "./Certificate_Gen";

function App() {
  const [load, setLoad] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoad(false);
    }, 1000); // Reduced for better DX, user can adjust

    return () => clearTimeout(timer);
  }, []);

  if (load) {
    return (
      <div className="min-h-screen bg-cg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Router>
      <Analytics />
      <div className="flex flex-col min-h-screen bg-cg-black">
        <Routes>
          {/* Main Entry Point - Redirects to generator in this specific setup */}
          <Route path="/" element={<Navigate to="/generator" replace />} />
          
          {/* Certificate Generator Routes wrapped in the main generator component */}
          <Route path="/generator/*" element={<Certificate_Gen />} />
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/generator" replace />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
