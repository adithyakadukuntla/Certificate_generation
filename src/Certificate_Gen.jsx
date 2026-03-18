import React, { useState } from 'react';
import { Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { 
  FileBadge, 
  Layout as LayoutIcon, 
  Palette,
  Table as TableIcon,
  ChevronRight,
  Menu,
  X,
  User as UserIcon,
  Sparkles
} from 'lucide-react';
import Navbar from './certificate_components/Navbar';
import router from './certificate_components';

function Certificate_Gen() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [template, setTemplate] = useState(null);
  const [excelData, setExcelData] = useState(null);
  const [markers, setMarkers] = useState([]);
  
  const navigate = useNavigate();
  const location = useLocation();

  const getActiveTab = () => {
    const path = location.pathname.split('/').pop() || 'dashboard';
    return ['editor', 'data', 'styles', 'direct'].includes(path) ? path : 'dashboard';
  };

  const activeTab = getActiveTab();

  return (
    <div className="min-h-screen bg-cg-black text-white flex flex-col scroll-smooth overflow-hidden">
      <Navbar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      
      <main className="flex-1 overflow-hidden flex relative">
        {/* Sidebar */}
        <div className={`
          ${sidebarOpen ? 'w-64 translate-x-0' : 'w-0 -translate-x-full lg:w-20 lg:translate-x-0'} 
          transition-all duration-300 cg-glass border-r border-white/10 flex flex-col z-40 bg-black/40
        `}>
          <div className="p-6 flex-1 space-y-2 overflow-y-auto scrollbar-hide">
            {router.filter(r => r.path !== '*').map(route => {
              const label = route.path.split('/').pop() || 'Dashboard';
              const routePath = route.path;
              const isActive = location.pathname === routePath || (routePath === '/generator' && location.pathname === '/generator/dashboard');
              
              let Icon = LayoutIcon;
              if (label === 'editor') Icon = FileBadge;
              if (label === 'data') Icon = TableIcon;
              if (label === 'styles') Icon = Palette;
              if (label === 'direct') Icon = Sparkles;

              return (
                <SidebarItem 
                  key={route.path}
                  icon={<Icon size={20} />} 
                  label={label.charAt(0).toUpperCase() + label.slice(1)} 
                  active={isActive} 
                  collapsed={!sidebarOpen}
                  onClick={() => navigate(route.path)} 
                />
              );
            })}
          </div>
          
          {sidebarOpen && (
            <div className="p-6 border-t border-white/10">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Live Session</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400">Markers</span>
                  <span className="cg-text-gradient font-bold">{markers.length}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-400">Rows</span>
                  <span className="cg-text-gradient font-bold">{excelData ? excelData.length : 0}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Content Area */}
        <div 
          className="flex-1 overflow-y-auto p-4 md:p-8"
          onClick={() => sidebarOpen && setSidebarOpen(false)}
        >
          <div className="max-w-7xl mx-auto">
            <Routes>
              {router.map((route, index) => {
                const Component = route.component;
                return (
                  <Route
                    key={index}
                    path={route.path.replace('/generator', '') || "/"}
                    element={
                      <Component
                        template={template} 
                        setTemplate={setTemplate}
                        markers={markers}
                        setMarkers={setMarkers}
                        excelData={excelData}
                        setExcelData={setExcelData}
                        onStart={() => navigate('/generator/editor')}
                      />
                    }
                  />
                );
              })}
            </Routes>
          </div>
        </div>
      </main>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick, collapsed }) {
  return (
    <button 
      onClick={onClick}
      title={collapsed ? label : ''}
      className={`w-full flex items-center ${collapsed ? 'justify-center' : 'space-x-3 px-4'} py-3 rounded-xl transition-all duration-200 ${
        active 
          ? 'bg-blue-600/20 border border-blue-500/50 text-white' 
          : 'text-gray-400 hover:bg-white/5 hover:text-white border border-transparent'
      }`}
    >
      {icon}
      {!collapsed && <span className="text-sm font-medium">{label}</span>}
      {active && !collapsed && <ChevronRight size={16} className="ml-auto" />}
    </button>
  );
}

export default Certificate_Gen;
