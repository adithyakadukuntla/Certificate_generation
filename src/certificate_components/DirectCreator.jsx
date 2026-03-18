import React, { useRef, useState, useEffect } from 'react';
import { 
  Download, 
  Type, 
  Image as ImageIcon, 
  Trash2, 
  Plus, 
  Move, 
  Layout as LayoutIcon,
  ChevronRight,
  Settings,
  ChevronLeft,
  PenTool,
  Upload,
  Save,
  Check,
  Palette,
  FolderOpen
} from 'lucide-react';

const THEMES = {
  vnr: {
    name: 'VNR Premium',
    primary: '#002B5B',
    accent: '#D4AF37',
    borderType: 'geometric',
    bg: '#ffffff'
  },
  modern: {
    name: 'Modern Royale',
    primary: '#1a1a1a',
    accent: '#3b82f6',
    borderType: 'minimal',
    bg: '#ffffff'
  },
  classic: {
    name: 'Classic Scroll',
    primary: '#4a3728',
    accent: '#8b7355',
    borderType: 'vintage',
    bg: '#fdfbf7'
  },
  minimal: {
    name: 'Clean Minimal',
    primary: '#000000',
    accent: '#e2e8f0',
    borderType: 'none',
    bg: '#ffffff'
  }
};

const LOCAL_ASSETS = [
  { name: 'College Logo', path: '/src/assets/certificate-logos/college.png', type: 'logo' },
  { name: 'Club Logo', path: '/src/assets/certificate-logos/club.jpeg', type: 'logo' },
  { name: 'Principal Sig', path: '/src/assets/signatures/CKR.jpeg', type: 'signature' },
  { name: 'HOD Sig (Sunanda)', path: '/src/assets/signatures/Sunanda.jpeg', type: 'signature' },
  { name: 'Faculty Sig (Sunil)', path: '/src/assets/signatures/SunilKumar.jpeg', type: 'signature' }
];

function DirectCreator() {
  const canvasRef = useRef(null);
  const [activeTheme, setActiveTheme] = useState('vnr');
  const [templateName, setTemplateName] = useState('New Certificate');
  
  const [elements, setElements] = useState([
    { id: 'heading_1', type: 'text', x: 600, y: 350, text: 'CERTIFICATE', fontSize: 80, fontWeight: '900', color: '#002B5B', fontFamily: 'Cinzel', textAlign: 'center' },
    { id: 'sub_1', type: 'text', x: 600, y: 430, text: 'OF PARTICIPATION', fontSize: 36, fontWeight: '700', color: '#002B5B', fontFamily: 'Cinzel', textAlign: 'center' },
    { id: 'recipient_1', type: 'text', x: 600, y: 600, text: '[RECIPIENT NAME]', fontSize: 56, fontWeight: 'bold', color: '#002B5B', fontFamily: 'Pinyon Script', textAlign: 'center' },
  ]);

  const [selectedId, setSelectedId] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isSaving, setIsSaving] = useState(false);

  const fonts = [
    'Arial', 'Inter', 'Cinzel', 'Playfair Display', 'Pinyon Script', 
    'Dancing Script', 'Alex Brush', 'Great Vibes', 'Montserrat', 'Source Serif 4',
    'Lora', 'Oswald', 'Pacifico', 'Sacramento'
  ];

  useEffect(() => {
    renderCanvas();
  }, [elements, selectedId, activeTheme]);

  const renderCanvas = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const theme = THEMES[activeTheme];
    
    canvas.width = 1200;
    canvas.height = 1000;

    // Background
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Border Rendering based on Theme
    if (theme.borderType === 'geometric') {
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 12;
      ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);
      
      ctx.fillStyle = theme.primary;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(300, 0); ctx.lineTo(200, 80); ctx.lineTo(0, 300); ctx.fill();
      ctx.fillStyle = theme.accent;
      ctx.beginPath(); ctx.moveTo(0, 350); ctx.lineTo(50, 300); ctx.lineTo(0, 250); ctx.fill();
      ctx.fillStyle = theme.primary;
      ctx.beginPath(); ctx.moveTo(canvas.width, canvas.height); ctx.lineTo(canvas.width - 300, canvas.height); ctx.lineTo(canvas.width - 200, canvas.height - 80); ctx.lineTo(canvas.width, canvas.height - 300); ctx.fill();
    } else if (theme.borderType === 'minimal') {
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 2;
      ctx.strokeRect(50, 50, canvas.width - 100, canvas.height - 100);
      ctx.lineWidth = 1;
      ctx.strokeRect(60, 60, canvas.width - 120, canvas.height - 120);
    } else if (theme.borderType === 'vintage') {
      ctx.strokeStyle = theme.primary;
      ctx.lineWidth = 4;
      ctx.strokeRect(40, 40, canvas.width - 80, canvas.height - 80);
      ctx.setLineDash([10, 5]);
      ctx.strokeRect(55, 55, canvas.width - 110, canvas.height - 110);
      ctx.setLineDash([]);
    }

    // Elements Loop
    for (const el of elements) {
      if (el.type === 'text') {
        ctx.font = `${el.fontWeight || 'normal'} ${el.fontSize}px ${el.fontFamily}`;
        ctx.fillStyle = el.color;
        ctx.textAlign = el.textAlign || 'center';
        ctx.textBaseline = 'middle';
        
        const lines = el.text.split('\n');
        lines.forEach((line, i) => {
          ctx.fillText(line, el.x, el.y + (i * el.fontSize * 1.2));
        });
      } else if (el.type === 'image') {
        try {
          const img = new Image();
          img.src = el.src;
          await new Promise((res) => { img.onload = res; img.onerror = res; });
          if (img.complete && img.naturalWidth > 0) {
            ctx.drawImage(img, el.x - el.width/2, el.y - el.height/2, el.width, el.height);
          } else {
            ctx.fillStyle = '#f1f5f9';
            ctx.fillRect(el.x - el.width/2, el.y - el.height/2, el.width, el.height);
            ctx.strokeStyle = '#cbd5e1';
            ctx.setLineDash([5, 2]);
            ctx.strokeRect(el.x - el.width/2, el.y - el.height/2, el.width, el.height);
            ctx.setLineDash([]);
            ctx.fillStyle = '#64748b';
            ctx.font = '12px Inter';
            ctx.textAlign = 'center';
            ctx.fillText(el.role.toUpperCase(), el.x, el.y);
          }
        } catch (e) {}
      }

      if (selectedId === el.id) {
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 3]);
        if (el.type === 'text') {
          const width = ctx.measureText(el.text.split('\n')[0]).width;
          ctx.strokeRect(el.x - (el.textAlign === 'center' ? width/2 : 0) - 10, el.y - el.fontSize/2 - 10, width + 20, el.fontSize + 20);
        } else {
          ctx.strokeRect(el.x - el.width/2 - 10, el.y - el.height/2 - 10, el.width + 20, el.height + 20);
        }
        ctx.setLineDash([]);
      }
    }
  };

  const addElement = (type) => {
    const id = `${type}_${Date.now()}`;
    const newEl = type === 'text' 
      ? { id, type: 'text', x: 600, y: 500, text: 'New Text', fontSize: 24, fontWeight: '500', color: '#1a1a1a', fontFamily: 'Inter', textAlign: 'center' }
      : { id, type: 'image', x: 600, y: 300, width: 100, height: 100, src: '', role: type, label: `New ${type}` };
    setElements([...elements, newEl]);
    setSelectedId(id);
  };

  const getCanvasCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
  };

  const handleMouseDown = (e) => {
    const { x, y } = getCanvasCoords(e);
    const found = [...elements].reverse().find(el => {
      if (el.type === 'text') {
        const fs = el.fontSize;
        return x > el.x - 200 && x < el.x + 200 && y > el.y - fs/2 && y < el.y + fs/2;
      }
      return x > el.x - el.width/2 && x < el.x + el.width/2 && y > el.y - el.height/2 && y < el.y + el.height/2;
    });
    if (found) {
      setSelectedId(found.id);
      setIsDragging(true);
      setDragOffset({ x: x - found.x, y: y - found.y });
    } else {
      setSelectedId(null);
    }
  };

  const handleMouseMove = (e) => {
    if (!isDragging || !selectedId) return;
    const { x, y } = getCanvasCoords(e);
    setElements(elements.map(el => el.id === selectedId ? { ...el, x: Math.round(x - dragOffset.x), y: Math.round(y - dragOffset.y) } : el));
  };

  const handleMouseUp = () => setIsDragging(false);

  const updateElement = (id, updates) => {
    setElements(elements.map(el => el.id === id ? { ...el, ...updates } : el));
  };

  const saveToTemplates = async () => {
    setIsSaving(true);
    const templateData = {
      name: templateName,
      activeTheme,
      elements
    };
    
    // Log for the agent to commit
    console.log("PUBLISH_TEMPLATE:", JSON.stringify(templateData));

    const blob = new Blob([JSON.stringify(templateData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${templateName.toLowerCase().replace(/\s+/g, '_')}.json`;
    link.click();
    
    const certLink = document.createElement('a');
    certLink.download = `${templateName.toLowerCase().replace(/\s+/g, '_')}_preview.png`;
    certLink.href = canvasRef.current.toDataURL('image/png');
    certLink.click();
    
    setTimeout(() => setIsSaving(false), 2000);
  };

  const selectedElement = elements.find(el => el.id === selectedId);

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-120px)] gap-6 overflow-hidden">
      {/* Sidebar Controls */}
      <div className="w-full lg:w-96 flex flex-col gap-4 overflow-y-auto pr-2 scrollbar-hide pb-10">
        
        {/* Theme & Name */}
        <div className="cg-glass p-6 rounded-3xl border border-white/10 shrink-0">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-black uppercase tracking-tighter text-blue-400">Design Studio v2.0</h2>
            <div className="flex gap-2">
              <button onClick={() => addElement('text')} title="Add Text" className="p-2 bg-white/5 hover:bg-blue-500/20 text-white rounded-lg transition-colors"><Type size={16}/></button>
              <button onClick={() => addElement('logo')} title="Add Logo" className="p-2 bg-white/5 hover:bg-emerald-500/20 text-white rounded-lg transition-colors"><ImageIcon size={16}/></button>
              <button onClick={() => addElement('signature')} title="Add Signature" className="p-2 bg-white/5 hover:bg-amber-500/20 text-white rounded-lg transition-colors"><PenTool size={16}/></button>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase">Design Name</label>
              <input 
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm outline-none focus:border-blue-500"
                placeholder="e.g., Annual Sports Award"
              />
            </div>
            
            <div>
              <label className="text-[10px] font-bold text-gray-400 uppercase mb-2 block">Premium Themes</label>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(THEMES).map(([id, theme]) => (
                  <button 
                    key={id}
                    onClick={() => setActiveTheme(id)}
                    className={`text-[10px] p-3 rounded-xl border transition-all text-left group ${activeTheme === id ? 'border-blue-500 bg-blue-500/10' : 'border-white/10 bg-white/5 hover:bg-white/10'}`}
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: theme.primary }} />
                      <span className={activeTheme === id ? 'text-white font-bold' : 'text-gray-400'}>{theme.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Selected Element Props */}
        <div className="cg-glass p-6 rounded-3xl border border-white/10 flex-1 min-h-0 flex flex-col">
          <div className="flex items-center justify-between mb-4">
             <h3 className="text-xs font-black uppercase text-gray-500">Properties</h3>
             {selectedId && (
               <button onClick={() => { setElements(elements.filter(e => e.id !== selectedId)); setSelectedId(null); }} className="text-red-400 hover:text-red-300"><Trash2 size={16}/></button>
             )}
          </div>

          {!selectedElement ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 opacity-40">
              <Move className="mb-4 text-gray-400" />
              <p className="text-xs text-gray-400">Select an element on the canvas to edit its properties</p>
            </div>
          ) : (
            <div className="space-y-4 overflow-y-auto pr-1 scrollbar-hide">
              {selectedElement.type === 'text' ? (
                <>
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase">Text Content</label>
                    <textarea 
                      value={selectedElement.text}
                      onChange={(e) => updateElement(selectedId, { text: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500 resize-none"
                      rows={3}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[10px] font-bold text-gray-400 uppercase">Size</label>
                      <input type="number" value={selectedElement.fontSize} onChange={(e) => updateElement(selectedId, { fontSize: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm"/>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-gray-400 uppercase">Font</label>
                      <select value={selectedElement.fontFamily} onChange={(e) => updateElement(selectedId, { fontFamily: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs">
                        {fonts.map(f => <option key={f} value={f} style={{fontFamily: f}}>{f}</option>)}
                      </select>
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <div><label className="text-[10px] font-bold text-gray-400 uppercase">Width</label><input type="number" value={selectedElement.width} onChange={(e) => updateElement(selectedId, { width: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm"/></div>
                    <div><label className="text-[10px] font-bold text-gray-400 uppercase">Height</label><input type="number" value={selectedElement.height} onChange={(e) => updateElement(selectedId, { height: Number(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm"/></div>
                  </div>
                  
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase block mb-2">Asset Gallery</label>
                    <div className="grid grid-cols-2 gap-2">
                      {LOCAL_ASSETS.filter(a => a.type === selectedElement.role || selectedElement.role === 'image').map(asset => (
                        <button 
                          key={asset.path}
                          onClick={() => updateElement(selectedId, { src: asset.path })}
                          className={`p-2 rounded-xl border transition-all hover:bg-white/5 flex flex-col items-center gap-1 ${selectedElement.src === asset.path ? 'border-blue-500 bg-blue-500/10' : 'border-white/10'}`}
                        >
                          <img src={asset.path} alt={asset.name} className="h-10 w-auto object-contain" />
                          <span className="text-[8px] text-gray-400 truncate w-full text-center">{asset.name}</span>
                        </button>
                      ))}
                      <label className="p-2 rounded-xl border border-dashed border-white/20 hover:border-blue-500 cursor-pointer flex flex-col items-center justify-center gap-1 transition-all group">
                        <Upload size={14} className="text-gray-500 group-hover:text-blue-400" />
                        <span className="text-[8px] text-gray-400 uppercase">Custom</span>
                        <input type="file" className="hidden" onChange={(e) => {
                          const f = e.target.files[0];
                          if(f) {
                            const r = new FileReader();
                            r.onload = (ev) => updateElement(selectedId, { src: ev.target.result });
                            r.readAsDataURL(f);
                          }
                        }} />
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-6 pt-6 border-t border-white/5 space-y-3">
            <button 
              onClick={saveToTemplates}
              disabled={isSaving}
              className={`w-full py-3 rounded-2xl flex items-center justify-center gap-2 font-bold transition-all ${isSaving ? 'bg-emerald-500/20 text-emerald-400' : 'bg-emerald-600 hover:bg-emerald-500 text-white'}`}
            >
              {isSaving ? <><Check size={18}/> Saved to Files</> : <><Save size={18}/> Save to Templates</>}
            </button>
            <button 
              onClick={() => {
                const link = document.createElement('a');
                link.download = `${templateName}.png`;
                link.href = canvasRef.current.toDataURL('image/png', 1.0);
                link.click();
              }}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2"
            >
              <Download size={18}/> Export Image
            </button>
          </div>
        </div>
      </div>

      {/* Canvas Area */}
      <div className="flex-1 flex flex-col min-h-0 relative">
        <div className="cg-card rounded-[2.5rem] overflow-hidden relative flex-1 bg-cg-black border border-white/10 cg-bg-checkered flex items-center justify-center">
          <div className="max-w-full max-h-full overflow-auto p-20">
            <canvas 
              ref={canvasRef}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              className="shadow-2xl max-w-full h-auto bg-white cursor-move rounded-md"
              style={{ maxHeight: '80vh', boxShadow: '0 0 100px rgba(0,0,0,0.4)' }}
            />
          </div>

          <div className="absolute top-6 left-6 flex items-center gap-2 bg-black/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
            <span className="text-[10px] font-black tracking-widest text-gray-300 uppercase">Studio Canvas</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DirectCreator;
