import { useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { certificateAPI } from '../services/api';
import { Upload, FileSpreadsheet, X, CheckCircle, AlertCircle, ArrowLeft, Download } from 'lucide-react';
import toast from 'react-hot-toast';

const UploadPage = () => {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [result, setResult] = useState(null);
  const fileInputRef = useRef();

  const handleFile = (selectedFile) => {
    if (!selectedFile) return;
    const ext = selectedFile.name.split('.').pop().toLowerCase();
    if (!['xlsx', 'xls'].includes(ext)) {
      toast.error('Only Excel files (.xlsx, .xls) are allowed');
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error('File size must be under 10MB');
      return;
    }
    setFile(selectedFile);
    setResult(null);
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }, []);

  const onDragOver = (e) => { e.preventDefault(); setDragging(true); };
  const onDragLeave = () => setDragging(false);

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const { data } = await certificateAPI.upload(formData);
      setResult(data);
      if (data.data.inserted > 0) toast.success(`${data.data.inserted} certificate(s) uploaded!`);
      else toast.error('No new certificates were inserted');
    } catch (err) {
      const msg = err.response?.data?.message || 'Upload failed';
      toast.error(msg);
      setResult(err.response?.data || { success: false, message: msg });
    } finally {
      setUploading(false);
    }
  };

  const handleDownloadTemplate = () => {
    // Create a sample CSV that users can open in Excel
    const content = `CertificateID,StudentName,Domain,StartDate,EndDate\nCERT001,Rahul Sharma,Web Development,01-01-2025,01-03-2025\nCERT002,Priya Patel,Data Science,15-02-2025,15-04-2025`;
    const blob = new Blob([content], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'certificate_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="min-h-screen pt-16">
      <div className="max-w-2xl mx-auto px-6 py-10">
        {/* Back */}
        <Link to="/admin/dashboard"
          className="flex items-center gap-2 text-white/40 hover:text-white transition-colors font-body text-sm mb-8">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        {/* Header */}
        <div className="mb-8">
          <span className="section-label mb-2 block">Bulk Import</span>
          <h1 className="font-display text-3xl font-bold mb-2">Upload Certificates</h1>
          <p className="text-white/40 font-body text-sm leading-relaxed">
            Upload an Excel file (.xlsx) with certificate data. Duplicate IDs are automatically skipped.
          </p>
        </div>

        {/* Expected format */}
        <div className="glass-card p-5 mb-6 border-gold-500/10">
          <div className="flex items-center justify-between mb-3">
            <p className="section-label text-xs">Expected Column Format</p>
            <button onClick={handleDownloadTemplate}
              className="flex items-center gap-1.5 text-gold-400 hover:text-gold-300 transition-colors text-xs font-mono">
              <Download size={12} />
              Download Template
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono">
              <thead>
                <tr>
                  {['CertificateID', 'StudentName', 'Domain', 'StartDate', 'EndDate'].map((h) => (
                    <th key={h} className="text-left text-gold-400/70 pb-2 pr-4 whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {['CERT001', 'Rahul Sharma', 'Web Development', '01-01-2025', '01-03-2025'].map((v, i) => (
                    <td key={i} className="text-white/40 pr-4 whitespace-nowrap">{v}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-white/20 text-xs mt-3">Dates can be in DD-MM-YYYY or Excel date format.</p>
        </div>

        {/* Drop zone */}
        <div
          onDrop={onDrop} onDragOver={onDragOver} onDragLeave={onDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className={`relative rounded-2xl border-2 border-dashed p-12 text-center cursor-pointer transition-all duration-200
            ${dragging
              ? 'border-gold-400/60 bg-gold-500/5 scale-[1.01]'
              : file
                ? 'border-emerald-500/40 bg-emerald-500/3'
                : 'border-white/10 hover:border-white/20 hover:bg-white/2'
            }`}>
          <input ref={fileInputRef} type="file" accept=".xlsx,.xls" className="hidden"
            onChange={(e) => handleFile(e.target.files[0])} />

          {file ? (
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                <FileSpreadsheet size={24} className="text-emerald-400" />
              </div>
              <div>
                <p className="text-white font-medium font-body">{file.name}</p>
                <p className="text-white/40 text-sm mt-1">
                  {(file.size / 1024).toFixed(1)} KB · Click to change
                </p>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setFile(null); setResult(null); }}
                className="flex items-center gap-1 text-white/30 hover:text-red-400 transition-colors text-sm">
                <X size={14} /> Remove
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all
                ${dragging ? 'bg-gold-500/20 border border-gold-400/40' : 'bg-white/5 border border-white/10'}`}>
                <Upload size={24} className={dragging ? 'text-gold-400' : 'text-white/30'} />
              </div>
              <div>
                <p className="text-white/70 font-body font-medium">
                  {dragging ? 'Drop your file here' : 'Drag & drop your Excel file'}
                </p>
                <p className="text-white/30 text-sm mt-1">or click to browse</p>
              </div>
              <p className="text-white/20 font-mono text-xs">.xlsx or .xls · max 10MB</p>
            </div>
          )}
        </div>

        {/* Upload button */}
        <button
          onClick={handleUpload} disabled={!file || uploading}
          className="btn-primary w-full flex items-center justify-center gap-2 mt-5 py-4">
          {uploading ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-navy-900/30 border-t-navy-900 animate-spin" />
              Uploading & Processing…
            </>
          ) : (
            <>
              <Upload size={18} />
              {file ? `Upload "${file.name}"` : 'Select a File First'}
            </>
          )}
        </button>

        {/* Result */}
        {result && (
          <div className={`mt-6 rounded-2xl border p-6 space-y-4 animate-fade-up
            ${result.success ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-red-500/20 bg-red-500/5'}`}>
            <div className="flex items-center gap-3">
              {result.success
                ? <CheckCircle size={20} className="text-emerald-400 shrink-0" />
                : <AlertCircle size={20} className="text-red-400 shrink-0" />}
              <div>
                <p className={`font-medium font-body ${result.success ? 'text-emerald-400' : 'text-red-400'}`}>
                  {result.message}
                </p>
                {result.data && (
                  <p className="text-white/40 text-sm mt-0.5 font-mono">
                    {result.data.inserted} inserted · {result.data.skipped} skipped
                  </p>
                )}
              </div>
            </div>

            {/* Parse errors */}
            {result.parseErrors?.length > 0 && (
              <div>
                <p className="section-label text-xs mb-2">Parse Warnings</p>
                <ul className="space-y-1">
                  {result.parseErrors.map((e, i) => (
                    <li key={i} className="text-yellow-400/70 text-xs font-mono">{e}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Insert errors (duplicates etc.) */}
            {result.insertErrors?.length > 0 && (
              <div>
                <p className="section-label text-xs mb-2">Skipped Records</p>
                <ul className="space-y-1 max-h-40 overflow-y-auto">
                  {result.insertErrors.map((e, i) => (
                    <li key={i} className="text-red-400/70 text-xs font-mono">{e}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
};

export default UploadPage;
