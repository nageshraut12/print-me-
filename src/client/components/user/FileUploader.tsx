import React, { useRef, useState } from 'react';
import { UploadCloud, FileText, Image as ImageIcon, X, AlertCircle, Plus, Layers } from 'lucide-react';

interface FileUploaderProps {
  files: File[];
  onFilesChange: (files: File[]) => void;
  isUploading: boolean;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  files,
  onFilesChange,
  isUploading,
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (newFilesList: FileList | null) => {
    setErrorMsg(null);
    if (!newFilesList || newFilesList.length === 0) return;

    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
    const validFiles: File[] = [];

    for (let i = 0; i < newFilesList.length; i++) {
      const f = newFilesList[i];
      if (!allowed.includes(f.type)) {
        setErrorMsg(`"${f.name}" has an unsupported format. Please select PDF, JPG, or PNG files.`);
        continue;
      }
      if (f.size > 50 * 1024 * 1024) {
        setErrorMsg(`"${f.name}" exceeds 50 MB limit.`);
        continue;
      }
      // Avoid duplicate by name + size
      if (!files.some((existing) => existing.name === f.name && existing.size === f.size)) {
        validFiles.push(f);
      }
    }

    if (validFiles.length > 0) {
      onFilesChange([...files, ...validFiles]);
    }
  };

  const handleRemoveFile = (index: number) => {
    const updated = files.filter((_, idx) => idx !== index);
    onFilesChange(updated);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleFileChange(e.dataTransfer.files);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  };

  const totalBytes = files.reduce((acc, f) => acc + f.size, 0);

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
          Upload Documents (Batch Supported)
        </label>
        {files.length > 0 && (
          <span className="text-xs font-mono text-emerald-400 font-semibold">
            {files.length} {files.length === 1 ? 'file' : 'files'} ({formatFileSize(totalBytes)})
          </span>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept=".pdf,.jpg,.jpeg,.png,.webp"
        onChange={(e) => handleFileChange(e.target.files)}
        className="hidden"
        disabled={isUploading}
      />

      {files.length === 0 ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-3xl p-6 sm:p-8 text-center cursor-pointer transition-all duration-200 relative group ${
            isDragOver
              ? 'border-emerald-400 bg-emerald-950/40 glow-emerald'
              : 'border-slate-700/80 bg-slate-900/60 hover:border-emerald-500/50 hover:bg-slate-900/90'
          }`}
        >
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform">
            <UploadCloud className="w-7 h-7" />
          </div>

          <h3 className="font-bold text-white text-base">
            Select or Drop Multiple Documents
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            PDFs, JPGs, or PNGs — Upload all your files at once
          </p>

          <div className="mt-4 flex items-center justify-center space-x-2 text-[11px] text-emerald-400/90 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>AES-256 encrypted directly in ephemeral memory</span>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {/* File cards list */}
          <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
            {files.map((file, index) => (
              <div
                key={`${file.name}-${index}`}
                className="bg-slate-900/90 border border-slate-800 hover:border-emerald-500/30 rounded-2xl p-3.5 flex items-center justify-between shadow-md transition-colors"
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                    {file.type.includes('pdf') ? (
                      <FileText className="w-5 h-5" />
                    ) : (
                      <ImageIcon className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-white text-xs sm:text-sm truncate">
                      {file.name}
                    </p>
                    <div className="flex items-center space-x-2 text-[11px] text-slate-400 mt-0.5 font-mono">
                      <span>{formatFileSize(file.size)}</span>
                      <span>•</span>
                      <span className="uppercase">{file.type.split('/')[1] || 'FILE'}</span>
                    </div>
                  </div>
                </div>

                {!isUploading && (
                  <button
                    onClick={() => handleRemoveFile(index)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors"
                    title="Remove file"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Add more button */}
          {!isUploading && (
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2.5 rounded-2xl border border-dashed border-slate-700 hover:border-emerald-500/50 bg-slate-900/40 hover:bg-slate-900/80 text-slate-300 hover:text-emerald-400 text-xs font-semibold transition-all flex items-center justify-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add More Documents to Batch</span>
            </button>
          )}
        </div>
      )}

      {errorMsg && (
        <div className="flex items-center space-x-2 text-xs text-red-400 bg-red-950/40 border border-red-500/30 p-3 rounded-xl">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
};
