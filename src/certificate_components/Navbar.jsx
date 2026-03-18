import React from 'react';
import { User as UserIcon, Menu, X } from 'lucide-react';

function Navbar({ sidebarOpen, setSidebarOpen }) {
  return (
    <nav className="h-16 border-b border-white/10 cg-glass px-6 flex items-center justify-between sticky top-0 z-50 bg-black/40">
      <div className="flex items-center space-x-4">
        <button 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 hover:bg-white/10 rounded-xl transition-all"
        >
          {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <div className="flex items-center space-x-6 text-sm font-medium text-gray-400">
        {/* Nav links could be added here if needed for general site navigation */}
      </div>

      <div className="flex items-center space-x-4">
        <div className="flex flex-col items-end mr-2">
          <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400 leading-none">Admin</span>
          <span className="text-xs text-gray-400 font-medium">designadmin.vjdataquesters.com</span>
        </div>
        <div className="h-9 w-9 rounded-xl border border-white/10 bg-gradient-to-br from-gray-800 to-black flex items-center justify-center shadow-lg">
          <UserIcon size={18} className="text-gray-400" />
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
