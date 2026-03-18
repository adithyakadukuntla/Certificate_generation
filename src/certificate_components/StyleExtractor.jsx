import React, { useState, useRef } from 'react';
import { Palette, Upload, Search, RefreshCw, Layers, Copy } from 'lucide-react';

function StyleExtractor() {
  const [image, setImage] = useState(null);
  const [palette, setPalette] = useState([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const canvasRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target.result);
        extractColors(event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const extractColors = (imgSource) => {
    setIsExtracting(true);
    const img = new Image();
    img.src = imgSource;
    img.onload = () => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      canvas.width = 100;
      canvas.height = 100;
      ctx.drawImage(img, 0, 0, 100, 100);
      
      const imageData = ctx.getImageData(0, 0, 100, 100).data;
      const colors = {};
      
      for (let i = 0; i < imageData.length; i += 4 * 10) { // Sample every 10th pixel
        const r = imageData[i];
        const g = imageData[i+1];
        const b = imageData[i+2];
        const hex = rgbToHex(r, g, b);
        colors[hex] = (colors[hex] || 0) + 1;
      }
      
      const sortedColors = Object.entries(colors)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(entry => entry[0]);
        
      setPalette(sortedColors);
      setIsExtracting(false);
    };
  };

  const rgbToHex = (r, g, b) => '#' + [r, g, b].map(x => {
    const hex = x.toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  }).join('');

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <div className="max-w-3xl">
        <h2 className="text-3xl font-bold mb-2">Style <span className="cg-text-gradient">Studio</span></h2>
        <p className="text-gray-400">Extract dominant colors and aesthetics from any certificate to replicate premium looks in your own designs.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Source Image */}
        <div className="space-y-6">
          <div className="cg-glass p-8 rounded-[40px] border border-white/10 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-6">
              <Layers className="text-blue-500/20 group-hover:text-blue-500/40 transition-colors" size={120} />
            </div>
            
            <h3 className="text-xl font-bold mb-6">Source Analysis</h3>
            
            {!image ? (
              <label className="flex flex-col items-center justify-center p-12 border-2 border-dashed border-white/10 rounded-3xl cursor-pointer hover:border-blue-500/50 hover:bg-blue-500/5 transition-all">
                <Search size={40} className="text-gray-500 mb-4" />
                <span className="font-bold text-gray-400">Upload Reference Certificate</span>
                <p className="text-xs text-gray-600 mt-2">Styles will be extracted automatically</p>
                <input type="file" className="hidden" onChange={handleImageUpload} accept="image/*" />
              </label>
            ) : (
              <div className="space-y-6 relative z-10">
                <div className="aspect-video rounded-2xl overflow-hidden border border-white/20 shadow-2xl">
                  <img src={image} alt="Reference" className="w-full h-full object-cover" />
                </div>
                <button 
                  onClick={() => setImage(null)}
                  className="px-6 py-2 text-sm font-bold text-red-400 border border-red-400/20 rounded-xl hover:bg-red-400/10 transition-all"
                >
                  Change Reference
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Results */}
        <div className="space-y-6">
          <div className="cg-card p-10 rounded-[40px]">
            <h3 className="text-xl font-bold mb-8 flex items-center space-x-3">
              <Palette className="text-emerald-400" size={24} />
              <span>Extracted Palette</span>
            </h3>

            {isExtracting ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-4">
                <RefreshCw size={32} className="text-blue-500 animate-spin" />
                <p className="text-gray-500 font-medium">Analyzing Pixels...</p>
              </div>
            ) : palette.length > 0 ? (
              <div className="space-y-8">
                <div className="grid grid-cols-3 gap-6">
                  {palette.map((color, i) => (
                    <div key={i} className="group">
                      <div 
                        className="h-24 rounded-2xl shadow-lg border border-white/10 mb-3 cursor-pointer transition-transform hover:scale-105 active:scale-95 flex items-center justify-center overflow-hidden"
                        style={{ backgroundColor: color }}
                        onClick={() => navigator.clipboard.writeText(color)}
                      >
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/40 p-2 rounded-lg">
                          <Copy size={16} className="text-white" />
                        </div>
                      </div>
                      <p className="text-[10px] font-black tracking-widest text-center text-gray-500 uppercase">{color}</p>
                    </div>
                  ))}
                </div>
                
                <div className="p-6 bg-white/5 rounded-2xl border border-white/5">
                  <h4 className="text-sm font-bold mb-3 text-gray-300">Aesthetic Recommendation</h4>
                  <p className="text-xs text-gray-500 leading-relaxed">
                    Based on the analysis, we recommend using <span className="text-white font-bold">{palette[0]}</span> as your primary border color and 
                    <span className="text-white font-bold"> {palette[1]}</span> for accent highlights. Combine with high-contrast serif fonts for a 
                    premium presidential look.
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 opacity-30">
                <p className="text-gray-400 italic">No palette data available</p>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Hidden canvas for extraction */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}

export default StyleExtractor;
