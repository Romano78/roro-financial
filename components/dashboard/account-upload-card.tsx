'use client';

import { useState } from 'react';
import { Upload, FileText, CheckCircle } from 'lucide-react';

interface AccountUploadCardProps {
  accountName: string;
  accountId: string;
  currency: string;
  fileType: 'csv' | 'pdf';
  lastUpload?: string;
  onFileSelect: (file: File, accountId: string) => void;
}

export function AccountUploadCard({
  accountName,
  accountId,
  currency,
  fileType,
  lastUpload,
  onFileSelect,
}: AccountUploadCardProps) {
  const [dragActive, setDragActive] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateAndSelectFile = (file: File) => {
    setFileError(null);
    const extension = file.name.split('.').pop()?.toLowerCase();
    
    if (extension !== fileType) {
      setFileError(`Please upload a ${fileType.toUpperCase()} file. You selected a ${extension?.toUpperCase()} file.`);
      return;
    }
    
    onFileSelect(file, accountId);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSelectFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSelectFile(e.target.files[0]);
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-950 rounded-lg border p-6 hover:border-indigo-300 transition-colors">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-semibold text-lg">{accountName}</h3>
          <p className="text-sm text-zinc-500">{currency}</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-zinc-500">
          <FileText className="w-4 h-4" />
          <span>{fileType.toUpperCase()}</span>
        </div>
      </div>

      {/* File Type Error */}
      {fileError && (
        <div className="mb-4 p-3 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-600 dark:text-red-400 text-sm">{fileError}</p>
        </div>
      )}

      {/* Upload Zone */}
      <div
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={`border-2 border-dashed rounded-lg p-8 text-center transition-all ${
          dragActive
            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-950'
            : 'border-zinc-300 dark:border-zinc-700'
        }`}
      >
        <div className="flex flex-col items-center">
          <div className="w-12 h-12 bg-indigo-100 dark:bg-indigo-950 rounded-full flex items-center justify-center mb-3">
            <Upload className="w-6 h-6 text-indigo-600" />
          </div>
          <p className="text-sm font-medium mb-1">
            Drop {fileType.toUpperCase()} here
          </p>
          <p className="text-xs text-zinc-500 mb-3">or</p>
          <label className="cursor-pointer">
            <input
              type="file"
              accept={`.${fileType}`}
              onChange={handleFileChange}
              className="hidden"
            />
            <span className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors inline-block">
              Browse Files
            </span>
          </label>
        </div>
      </div>

      {/* Last Upload Info */}
      {lastUpload && (
        <div className="mt-4 flex items-center gap-2 text-xs text-zinc-500">
          <CheckCircle className="w-4 h-4 text-green-600" />
          <span>Last upload: {lastUpload}</span>
        </div>
      )}
    </div>
  );
}
