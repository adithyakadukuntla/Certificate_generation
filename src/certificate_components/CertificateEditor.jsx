import React, { useRef, useState, useEffect } from 'react';
import { Upload, Type, Move, Trash2, Sliders, Save, Image as ImageIcon, Layout as LayoutIcon, Plus } from 'lucide-react';

function CertificateEditor({ template, setTemplate, markers, setMarkers }) {
  const [selectedMarker, setSelectedMarker] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  const fonts = [
    'Arial', 'Times New Roman', 'Inter', 'Roboto', 'Playfair Display', 
    'Montserrat', 'Lora', 'Oswald', 'Dancing Script', 'Pacifico'
  ];

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setTemplate(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const addMarker = (type = 'text') => {
    const newMarker = {
      id: Date.now(),
      type: type,
      label: type === 'signature' ? 'Faculty Signature' : `Field ${markers.length + 1}`,
      x: 200,
      y: 200,
      fontSize: type === 'signature' ? 100 : 24,
      color: '#000000',
      fontFamily: 'Arial',
      fontWeight: 'bold',
      textAlign: 'center',
      signatureId: null
    };
    setMarkers([...markers, newMarker]);
    setSelectedMarker(newMarker.id);
  };

  const updateMarker = (id, updates) => {
    setMarkers(markers.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const deleteMarker = (id) => {
    setMarkers(markers.filter(m => m.id !== id));
    if (selectedMarker === id) setSelectedMarker(null);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !template) return;

    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.src = template;
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      
      // Pre-load signatures if any
      const sigMarkers = markers.filter(m => m.type === 'signature' && m.signatureId);
      if (sigMarkers.length > 0) {
        let loaded = 0;
        sigMarkers.forEach(m => {
          const sImg = new Image();
          sImg.src = `/src/assets/signatures/${m.signatureId}.png`;
          sImg.onload = () => {
            loaded++;
            if (loaded === sigMarkers.length) renderCanvas();
          };
        });
      } else {
        renderCanvas();
      }
    };
  }, [template, markers, selectedMarker]);

  const renderCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !template) return;

    const img = new Image();
    img.src = template;
    
    // Draw base image
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    
    // Draw markers
    markers.forEach(m => {
      if (!m.x || !m.y) return;
      
      const fs = m.fontSize || 24;
      
      if (m.type === 'signature' && m.signatureId) {
        const sigImg = new Image(); // Browser caches this high-speed
        sigImg.src = `/src/assets/signatures/${m.signatureId}.png`;
        const width = fs * 1.5;
        ctx.drawImage(sigImg, m.x - width/2, m.y - fs/2, width, fs);
      } else if (m.type !== 'signature') {
        const width = ctx.measureText(`[${m.label}]`).width;
        ctx.font = `${m.fontWeight || 'bold'} ${fs}px ${m.fontFamily || 'Arial'}`;
        ctx.fillStyle = m.color || '#000000';
        ctx.textAlign = m.textAlign || 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`[${m.label}]`, m.x, m.y);
      }
      
      if (selectedMarker === m.id) {
        const width = m.type === 'signature' ? fs * 1.5 : ctx.measureText(`[${m.label}]`).width;
        ctx.strokeStyle = '#007AFF';
        ctx.lineWidth = 2;
        ctx.strokeRect(m.x - width/2 - 5, m.y - fs/2 - 5, width + 10, fs + 10);
        
        // Resize handle (bottom right)
        ctx.fillStyle = '#007AFF';
        ctx.fillRect(m.x + width/2 + 2, m.y + fs/2 + 2, 8, 8);
      }
    });
  };

  const getCanvasCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const handleMouseDown = (e) => {
    const { x, y } = getCanvasCoords(e);
    
    // Check handles first
    const selectedM = markers.find(m => m.id === selectedMarker);
    if (selectedM) {
      const fs = selectedM.fontSize || 24;
      const width = selectedM.type === 'signature' ? fs * 1.5 : 200; // Simplified width for drag
      const handleX = selectedM.x + width/2 + 5;
      const handleY = selectedM.y + fs/2 + 5;
      
      if (Math.abs(x - handleX) < 15 && Math.abs(y - handleY) < 15) {
        setIsResizing(true);
        return;
      }
    }

    // Check markers
    const found = markers.find(m => {
      const fs = m.fontSize || 24;
      const width = m.type === 'signature' ? fs * 1.5 : 200;
      return x > m.x - width/2 && x < m.x + width/2 && y > m.y - fs/2 && y < m.y + fs/2;
    });

    if (found) {
      setSelectedMarker(found.id);
      setIsDragging(true);
      setDragOffset({ x: x - found.x, y: y - found.y });
    } else {
      setSelectedMarker(null);
    }
  };

  const handleMouseMove = (e) => {
    if (!isDragging && !isResizing) return;
    const { x, y } = getCanvasCoords(e);

    if (isDragging) {
      updateMarker(selectedMarker, { 
        x: x - dragOffset.x, 
        y: y - dragOffset.y 
      });
    } else if (isResizing) {
      const m = markers.find(m => m.id === selectedMarker);
      const newSize = Math.max(10, Math.abs(y - m.y) * 2);
      updateMarker(selectedMarker, { fontSize: Math.round(newSize) });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsResizing(false);
  };

  const currentMarker = markers.find(m => m.id === selectedMarker);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Sidebar Controls */}
      <div className="lg:col-span-1 space-y-6">
        <div className="cg-glass p-6 rounded-3xl border border-white/10">
          <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
            <ImageIcon size={20} className="text-blue-400" />
            <span>Template</span>
          </h3>
          {!template ? (
            <div className="space-y-4">
              <label className="flex flex-col items-center justify-center p-8 border-2 border-dashed border-white/20 rounded-2xl cursor-pointer hover:border-blue-500/50 hover:bg-blue-500/5 transition-all">
                <Upload size={32} className="text-gray-500 mb-2" />
                <span className="text-sm font-medium text-gray-400 text-center">Upload Template</span>
                <input type="file" className="hidden" onChange={handleImageUpload} accept="image/*" />
              </label>
              
              <div className="pt-4 border-t border-white/5">
                <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest mb-3">Or Select from Gallery</p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'modern', name: 'Modern Gold', path: '/src/assets/certificate-templates/modern.png' },
                    { id: 'classic', name: 'Classic Scroll', path: '/src/assets/certificate-templates/classic.png' },
                    { id: 'tech', name: 'Tech Glow', path: '/src/assets/certificate-templates/tech.png' }
                  ].map(t => (
                    <button 
                      key={t.id}
                      onClick={() => setTemplate(t.path)}
                      className="group relative aspect-video rounded-lg overflow-hidden border border-white/10 hover:border-blue-500/50 transition-all bg-black/50"
                    >
                      <img src={t.path} alt={t.name} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition-opacity" />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                        <span className="text-[10px] font-bold text-white uppercase">{t.name}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="aspect-video rounded-xl overflow-hidden border border-white/10 relative group">
                <img src={template} alt="Template Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                   <button 
                    onClick={() => setTemplate(null)}
                    className="px-4 py-2 bg-red-500 text-white text-[10px] font-bold rounded-lg shadow-lg"
                  >
                    CHANGE TEMPLATE
                  </button>
                </div>
              </div>
              <p className="text-[10px] text-gray-500 italic">Tip: To add new templates permanently, save them to <code className="text-blue-400/80">assets/certificate-templates/</code></p>
            </div>
          )}
        </div>

        <div className="cg-glass p-6 rounded-3xl border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold flex items-center space-x-2">
              <Type size={20} className="text-emerald-400" />
              <span>Markers</span>
            </h3>
            <div className="flex space-x-2">
              <button 
                onClick={() => addMarker('text')}
                disabled={!template}
                title="Add Text Field"
                className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/30 disabled:opacity-50 transition-colors"
              >
                <Plus size={16} />
              </button>
              <button 
                onClick={() => addMarker('signature')}
                disabled={!template}
                title="Add Signature"
                className="p-2 bg-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 disabled:opacity-50 transition-colors"
              >
                <ImageIcon size={16} />
              </button>
            </div>
          </div>
          
          <div className="space-y-2">
            {markers.map(m => (
              <button
                key={m.id}
                onClick={() => setSelectedMarker(m.id)}
                className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${
                  selectedMarker === m.id 
                    ? 'bg-emerald-600/20 border-emerald-500/50 text-white' 
                    : 'bg-white/5 border-transparent text-gray-400 hover:border-white/10'
                }`}
              >
                <span className="text-sm font-medium">{m.label}</span>
                <div className="flex items-center space-x-2">
                  <span className="text-[10px] opacity-50">{Math.round(m.x)}, {Math.round(m.y)}</span>
                </div>
              </button>
            ))}
            {markers.length === 0 && (
              <p className="text-xs text-gray-500 text-center py-4 italic">No markers added yet</p>
            )}
          </div>
        </div>

        {selectedMarker && currentMarker && (
          <div className="cg-glass p-6 rounded-3xl border border-blue-500/30 bg-blue-500/5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-blue-400">Marker Properties</h3>
              <button onClick={() => deleteMarker(selectedMarker)} className="text-red-400 hover:text-red-300">
                <Trash2 size={16} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-[10px] text-gray-400 uppercase font-bold mb-1 block">Label</label>
                <input 
                  type="text" 
                  value={currentMarker.label} 
                  onChange={(e) => updateMarker(selectedMarker, { label: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-gray-400 uppercase font-bold mb-1 block">X Position</label>
                  <input 
                    type="number" 
                    value={Math.round(currentMarker.x)} 
                    onChange={(e) => updateMarker(selectedMarker, { x: Number(e.target.value) })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 uppercase font-bold mb-1 block">Y Position</label>
                  <input 
                    type="number" 
                    value={Math.round(currentMarker.y)} 
                    onChange={(e) => updateMarker(selectedMarker, { y: Number(e.target.value) })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] text-gray-400 uppercase font-bold mb-1 block">Size</label>
                  <input 
                    type="number" 
                    value={currentMarker.fontSize} 
                    onChange={(e) => updateMarker(selectedMarker, { fontSize: Number(e.target.value) })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 uppercase font-bold mb-1 block">Font</label>
                  <select 
                    value={currentMarker.fontFamily} 
                    onChange={(e) => updateMarker(selectedMarker, { fontFamily: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-500"
                    style={{ fontFamily: currentMarker.fontFamily }}
                  >
                    {fonts.map(f => (
                      <option 
                        key={f} 
                        value={f} 
                        style={{ fontFamily: f }} 
                        className="bg-gray-900"
                      >
                        {f}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-gray-400 uppercase font-bold mb-1 block">Color</label>
                  <input 
                    type="color" 
                    value={currentMarker.color} 
                    onChange={(e) => updateMarker(selectedMarker, { color: e.target.value })}
                    className="w-full h-9 bg-white/5 border border-white/10 rounded-lg outline-none cursor-pointer"
                  />
                </div>
              </div>
              
              <button 
                onClick={() => {
                  setMarkers(markers.filter(m => m.id !== selectedMarker));
                  setSelectedMarker(null);
                }}
                className="w-full py-2 bg-red-500/10 text-red-400 text-xs font-bold rounded-lg hover:bg-red-500/20 transition-all border border-red-500/20"
              >
                Delete Marker
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Main Canvas Editor */}
      <div className="lg:col-span-3">
        <div className="cg-card rounded-3xl overflow-hidden relative min-h-[600px] flex items-center justify-center cg-bg-checkered">
          {template ? (
            <div className="max-w-full overflow-auto p-8 flex items-center justify-center h-full w-full">
              <canvas 
                ref={canvasRef} 
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                className="shadow-2xl max-w-full h-auto cursor-crosshair bg-white transition-shadow duration-300"
                style={{ maxHeight: '80vh' }}
              />
            </div>
          ) : (
            <div className="text-center p-12">
              <div className="w-20 h-20 bg-white/5 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-white/10">
                <LayoutIcon size={40} className="text-gray-600" />
              </div>
              <h3 className="text-2xl font-bold mb-2">No Template Selected</h3>
              <p className="text-gray-500 max-w-xs mx-auto mb-8">
                Upload your certificate background to start adding text markers.
              </p>
              <label className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl cursor-pointer transition-all">
                Select Template
                <input type="file" className="hidden" onChange={handleImageUpload} accept="image/*" />
              </label>
            </div>
          )}
          
          {/* Legend Overlay */}
          <div className="absolute top-6 left-6 flex items-center space-x-4 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/10">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 rounded-full bg-blue-500" />
              <span className="text-[10px] font-bold uppercase text-gray-300">Designer Mode</span>
            </div>
            {template && (
              <div className="flex items-center space-x-2 border-l border-white/20 pl-4">
                <span className="text-[10px] font-bold uppercase text-gray-300">
                  {canvasRef.current?.width} x {canvasRef.current?.height}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CertificateEditor;
