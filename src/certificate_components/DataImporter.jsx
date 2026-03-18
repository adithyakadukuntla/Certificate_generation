import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import { 
  FileSpreadsheet, 
  Upload, 
  Check, 
  Download, 
  Settings2, 
  Loader2,
  AlertCircle
} from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

function DataImporter({ excelData, setExcelData, markers, template }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [mapping, setMapping] = useState({});
  const [filenameField, setFilenameField] = useState('');
  const [error, setError] = useState(null);

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const bstr = evt.target.result;
          const wb = XLSX.read(bstr, { type: 'binary' });
          const wsname = wb.SheetNames[0];
          const ws = wb.Sheets[wsname];
          const data = XLSX.utils.sheet_to_json(ws);
          setExcelData(data);
          setError(null);
          
          // Auto-mapping suggestion
          const columns = Object.keys(data[0] || {});
          const initialMapping = {};
          markers.forEach(m => {
            const match = columns.find(col => col.toLowerCase().includes(m.label.toLowerCase()));
            if (match) initialMapping[m.id] = match;
          });
          setMapping(initialMapping);
          setFilenameField(columns[0] || '');
        } catch (err) {
          setError("Failed to parse Excel file. Please ensure it's a valid .xlsx or .csv.");
        }
      };
      reader.readAsBinaryString(file);
    }
  };

  const generateCertificates = async () => {
    if (!template || !excelData || markers.length === 0) return;
    setIsProcessing(true);
    
    const zip = new JSZip();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    const img = new Image();
    img.src = template;
    
    await new Promise((resolve) => {
      img.onload = resolve;
    });
    
    canvas.width = img.width;
    canvas.height = img.height;
    
    for (let i = 0; i < excelData.length; i++) {
      const row = excelData[i];
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      
      for (const m of markers) {
        if (m.type === 'signature') {
          const sigId = mapping[m.id]; // column mapping or static sigId? 
          // User said "show the options to the signatures to select in the data source"
          // This implies a dropdown of available signatures in the mapping UI.
          if (sigId) {
            const sigImg = new Image();
            sigImg.src = `/src/assets/signatures/${sigId}.png`;
            await new Promise(res => { sigImg.onload = res; });
            const width = m.fontSize * 1.5;
            ctx.drawImage(sigImg, m.x - width/2, m.y - m.fontSize/2, width, m.fontSize);
          }
        } else {
          const column = mapping[m.id];
          const text = column ? String(row[column] || '') : `[${m.label}]`;
          ctx.font = `${m.fontWeight} ${m.fontSize}px ${m.fontFamily}`;
          ctx.fillStyle = m.color;
          ctx.textAlign = m.textAlign;
          ctx.textBaseline = 'middle';
          ctx.fillText(text, m.x, m.y);
        }
      }
      
      const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
      const filename = row[filenameField] || `certificate_${i+1}`;
      zip.file(`${filename}.png`, blob);
    }
    
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, "certificates_batch.zip");
    setIsProcessing(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold mb-2">Data & Export</h2>
          <p className="text-gray-400">Map your Excel columns to the template markers and generate certificates.</p>
        </div>
        {excelData && (
          <button 
            onClick={generateCertificates}
            disabled={isProcessing || Object.keys(mapping).length === 0}
            className="flex items-center space-x-2 px-8 py-4 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-2xl transition-all shadow-xl shadow-emerald-500/20"
          >
            {isProcessing ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                <span>Processing Bulk...</span>
              </>
            ) : (
              <>
                <Download size={20} />
                <span>Download ZIP Archive</span>
              </>
            )}
          </button>
        )}
      </div>

      {!excelData ? (
        <div className="cg-card p-12 rounded-[40px] flex flex-col items-center justify-center text-center border-dashed">
          <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-6">
            <FileSpreadsheet size={48} className="text-blue-400" />
          </div>
          <h3 className="text-2xl font-bold mb-2">No Spreadsheet Loaded</h3>
          <p className="text-gray-500 max-w-sm mb-8">
            Upload your Excel or CSV file containing names, dates, and other data for the certificates.
          </p>
          <label className="px-8 py-3 bg-white text-black font-bold rounded-xl cursor-pointer hover:bg-gray-200 transition-all">
            Upload Spreadsheet
            <input type="file" className="hidden" onChange={handleFileUpload} accept=".xlsx, .xls, .csv" />
          </label>
          {error && (
            <div className="mt-6 flex items-center space-x-2 text-red-400 bg-red-500/10 px-4 py-2 rounded-lg">
              <AlertCircle size={16} />
              <span className="text-sm">{error}</span>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Mapping Controls */}
          <div className="lg:col-span-1 space-y-6">
            <div className="cg-glass p-6 rounded-3xl border border-white/10">
              <h3 className="text-lg font-bold mb-6 flex items-center space-x-2">
                <Settings2 size={20} className="text-blue-400" />
                <span>Field Mapping</span>
              </h3>
              <div className="space-y-6">
                {markers.map(m => (
                  <div key={m.id} className="space-y-2">
                    <label className="text-[10px] text-gray-400 uppercase font-black tracking-widest">{m.label}</label>
                    {m.type === 'signature' ? (
                      <select 
                        value={mapping[m.id] || ''} 
                        onChange={(e) => setMapping({ ...mapping, [m.id]: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500"
                      >
                        <option value="" className="bg-gray-900">Select Faculty Signature</option>
                        {['veeruSir'].map(sig => (
                          <option key={sig} value={sig} className="bg-gray-900">{sig.split('_').join(' ').toUpperCase()}</option>
                        ))}
                      </select>
                    ) : (
                      <select 
                        value={mapping[m.id] || ''} 
                        onChange={(e) => setMapping({ ...mapping, [m.id]: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500"
                      >
                        <option value="" className="bg-gray-900">Select Excel Column</option>
                        {Object.keys(excelData[0] || {}).map(col => (
                          <option key={col} value={col} className="bg-gray-900">{col}</option>
                        ))}
                      </select>
                    )}
                  </div>
                ))}
                {markers.length === 0 && (
                  <p className="text-sm text-yellow-400 bg-yellow-400/10 p-4 rounded-xl">
                    Warning: Go to Editor and add markers first.
                  </p>
                )}
              </div>
            </div>
            
            <div className="cg-glass p-6 rounded-3xl border border-white/10">
              <h3 className="text-lg font-bold mb-4 flex items-center space-x-2">
                <Download size={20} className="text-emerald-400" />
                <span>Export Settings</span>
              </h3>
              <div className="space-y-2">
                <label className="text-[10px] text-gray-400 uppercase font-black tracking-widest">Filename Field</label>
                <select 
                  value={filenameField} 
                  onChange={(e) => setFilenameField(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  {Object.keys(excelData[0] || {}).map(col => (
                    <option key={col} value={col} className="bg-gray-900">{col}</option>
                  ))}
                </select>
                <p className="text-[10px] text-gray-500 italic">Select the column to use as the generated image name.</p>
              </div>
            </div>
            
            <button 
              onClick={() => setExcelData(null)}
              className="w-full py-4 text-xs font-bold text-gray-500 hover:text-white transition-colors border border-white/5 rounded-xl hover:bg-white/5"
            >
              Reset Data Source
            </button>
          </div>

          {/* Data Preview */}
          <div className="lg:col-span-2">
            <div className="cg-glass rounded-3xl overflow-hidden border border-white/10">
              <div className="p-6 border-b border-white/10 bg-white/5">
                <h3 className="font-bold flex items-center space-x-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Spreadsheet Preview ({excelData.length} records)</span>
                </h3>
              </div>
              <div className="overflow-x-auto max-h-[500px]">
                <table className="w-full text-left text-sm">
                  <thead className="bg-white/5 text-gray-400 sticky top-0">
                    <tr>
                      {Object.keys(excelData[0] || {}).map(col => (
                        <th key={col} className="px-6 py-4 font-semibold uppercase tracking-wider text-[10px]">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {excelData.slice(0, 10).map((row, i) => (
                      <tr key={i} className="hover:bg-white/5 transition-colors">
                        {Object.values(row).map((val, j) => (
                          <td key={j} className="px-6 py-4 text-gray-300">{String(val)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                {excelData.length > 10 && (
                  <div className="p-4 text-center text-xs text-gray-500 bg-white/5">
                    + {excelData.length - 10} more records...
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DataImporter;
