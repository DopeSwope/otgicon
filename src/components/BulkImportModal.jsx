import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, UploadCloud, FileText, Download, AlertTriangle, FileSpreadsheet, Image as Images } from 'lucide-react';
import { parseBulkFile } from '@/lib/FileParser';
import BulkImportPreview from './BulkImportPreview';
import MediaFileUploadModal from './MediaFileUploadModal';
import { useBulkImport } from '@/hooks/useBulkImport';
import { MAX_FILE_SIZE_MB, formatFileSize, isFileSizeValid, getFileSizeErrorMessage } from '@/lib/uploadConfig';

export default function BulkImportModal({ isOpen, onClose, onSuccess }) {
  const [activeTab, setActiveTab] = useState('media'); // 'media' | 'csv'
  
  // CSV State
  const [csvStep, setCsvStep] = useState('upload'); // 'upload' | 'preview'
  const [parsedItems, setParsedItems] = useState([]);
  const [csvError, setCsvError] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const { isImporting, bulkImport } = useBulkImport();

  // CSV Methods
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processCsvFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processCsvFile(e.target.files[0]);
    }
  };

  const processCsvFile = async (file) => {
    setCsvError(null);

    if (!isFileSizeValid(file)) {
      setCsvError(getFileSizeErrorMessage(file.size));
      return;
    }

    if (!file.name.endsWith('.csv') && !file.name.endsWith('.json')) {
      setCsvError('Please upload a .csv or .json file.');
      return;
    }
    
    try {
      const data = await parseBulkFile(file);
      setParsedItems(data);
      setCsvStep('preview');
    } catch (err) {
      setCsvError(err.message);
    }
  };

  const downloadTemplate = (type) => {
    let content = '';
    let mimeType = '';
    let filename = '';

    if (type === 'csv') {
      content = `title,description,image_url,video_url,tags,is_published\n"Project 1","A great motion design piece","https://example.com/img1.jpg","","motion, 3d",true\n"Project 2","Brand identity concept","","https://example.com/vid.mp4","branding",false`;
      mimeType = 'text/csv';
      filename = 'portfolio_template.csv';
    } else {
      content = JSON.stringify([
        { title: "Project 1", description: "A great piece", image_url: "https://example.com/img1.jpg", video_url: "", tags: ["motion", "3d"], is_published: true },
        { title: "Project 2", description: "Brand concept", image_url: "", video_url: "https://example.com/vid.mp4", tags: ["branding"], is_published: false }
      ], null, 2);
      mimeType = 'application/json';
      filename = 'portfolio_template.json';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCsvImport = async (selectedItems) => {
    if (selectedItems.length === 0) return;
    const result = await bulkImport(selectedItems);
    
    if (result.success) {
      onSuccess(result.count);
      handleClose();
    } else {
      setCsvError(`Import failed: ${result.error}`);
    }
  };

  const handleMediaSuccess = (count) => {
    onSuccess(count);
    handleClose();
  };

  const handleClose = () => {
    setCsvStep('upload');
    setParsedItems([]);
    setCsvError(null);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-card w-full max-w-5xl rounded-xl shadow-2xl border border-border overflow-hidden flex flex-col max-h-[95vh]"
        >
          {/* Header & Tabs */}
          <div className="border-b border-border bg-secondary/20">
            <div className="p-6 pb-0 flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Bulk Add Portfolio Items</h2>
                <p className="text-sm text-muted-foreground mt-1 mb-4">Choose how you want to import your projects.</p>
              </div>
              <button onClick={handleClose} className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-full transition-colors">
                <X size={24} />
              </button>
            </div>
            
            <div className="flex px-6 gap-6 border-b border-transparent">
              <button 
                onClick={() => setActiveTab('media')}
                className={`py-3 font-medium text-sm border-b-2 flex items-center gap-2 transition-colors ${activeTab === 'media' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
              >
                <Images size={16} /> Upload Media Files
              </button>
              <button 
                onClick={() => setActiveTab('csv')}
                className={`py-3 font-medium text-sm border-b-2 flex items-center gap-2 transition-colors ${activeTab === 'csv' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
              >
                <FileSpreadsheet size={16} /> Import CSV/JSON Data
              </button>
            </div>
          </div>

          <div className="p-6 flex-1 overflow-hidden min-h-[450px]">
            {activeTab === 'media' ? (
              <MediaFileUploadModal onSuccess={handleMediaSuccess} />
            ) : (
              <div className="h-full flex flex-col">
                {csvError && (
                  <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-start gap-3 text-destructive">
                    <AlertTriangle className="shrink-0 mt-0.5" size={18} />
                    <p className="text-sm font-medium">{csvError}</p>
                  </div>
                )}

                {csvStep === 'upload' ? (
                  <div className="space-y-8">
                    <div 
                      className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors cursor-pointer flex flex-col items-center justify-center min-h-[300px] ${dragActive ? 'border-primary bg-primary/5' : 'border-border bg-input/20 hover:bg-input/50'}`}
                      onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <input ref={fileInputRef} type="file" className="hidden" accept=".csv, .json" onChange={handleChange} />
                      
                      <div className="w-16 h-16 bg-background rounded-full shadow-sm flex items-center justify-center mb-4 text-primary">
                        <FileSpreadsheet size={32} />
                      </div>
                      <h3 className="text-xl font-bold mb-2">Upload Data File</h3>
                      <p className="text-muted-foreground mb-2">Supports .csv and .json files with project data</p>
                      <p className="text-xs text-muted-foreground mb-6">Maximum file size: {MAX_FILE_SIZE_MB} MB</p>
                      
                      <button className="bg-primary text-primary-foreground px-6 py-2 rounded-lg font-medium hover:bg-primary/90 transition-colors pointer-events-none">
                        Select File
                      </button>
                    </div>

                    <div className="bg-secondary/30 rounded-lg p-6 border border-border">
                      <h4 className="font-bold mb-3 flex items-center gap-2">
                        <FileText size={18} className="text-primary" /> Need a template?
                      </h4>
                      <p className="text-sm text-muted-foreground mb-4">
                        Download a sample file to see the expected structure. Required columns: title, description, image_url or video_url.
                      </p>
                      <div className="flex gap-3">
                        <button onClick={() => downloadTemplate('csv')} className="text-sm px-4 py-2 bg-background border border-border rounded-md hover:bg-muted transition-colors flex items-center gap-2">
                          <Download size={14} /> CSV Template
                        </button>
                        <button onClick={() => downloadTemplate('json')} className="text-sm px-4 py-2 bg-background border border-border rounded-md hover:bg-muted transition-colors flex items-center gap-2">
                          <Download size={14} /> JSON Template
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <BulkImportPreview 
                    items={parsedItems} 
                    onImport={handleCsvImport}
                    onCancel={() => setCsvStep('upload')}
                    isImporting={isImporting}
                  />
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}