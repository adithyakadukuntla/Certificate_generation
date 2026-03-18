import React from 'react';
import { 
  Plus, 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  Layers 
} from 'lucide-react';

function Dashboard({ onStart }) {
  return (
    <div className="space-y-12 py-8">
        

      {/* Quick Stats / Recent Activity */}
      <div className="cg-card p-8 rounded-3xl">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-xl font-bold">Quick Start Guide</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Step num="1" title="Upload Template" description="Add your background image" />
          <Step num="2" title="Add Markers" description="Place text placeholders" />
          <Step num="3" title="Import Data" description="Upload Excel/CSV file" />
          <Step num="4" title="Export ZIP" description="Download all certificates" />
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }) {
  return (
    <div className="cg-glass p-8 rounded-3xl border border-white/5 hover:border-white/20 transition-all duration-300 group">
      <div className="mb-6 p-4 bg-white/5 rounded-2xl w-fit group-hover:bg-white/10 transition-colors">
        {icon}
      </div>
      <h3 className="text-xl font-bold mb-3">{title}</h3>
      <p className="text-gray-400 leading-relaxed text-sm">
        {description}
      </p>
    </div>
  );
}

function Step({ num, title, description }) {
  return (
    <div className="flex space-x-4">
      <div className="w-8 h-8 rounded-lg bg-blue-600/20 text-blue-400 flex items-center justify-center font-bold flex-shrink-0">
        {num}
      </div>
      <div>
        <h4 className="font-bold text-sm">{title}</h4>
        <p className="text-xs text-gray-500">{description}</p>
      </div>
    </div>
  );
}

export default Dashboard;
