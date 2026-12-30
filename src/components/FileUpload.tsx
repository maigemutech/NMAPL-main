import React, { useState, useRef } from 'react';
import { Upload, X, Loader2, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  value: string;
  onChange: (url: string) => void;
  onRemove: () => void;
  label?: string;
  accept?: string;
}

export const FileUpload: React.FC<FileUploadProps> = ({
  value,
  onChange,
  onRemove,
  label = "Upload File",
  accept = ".pdf,.doc,.docx"
}) => {
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowedTypes = new Set([
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ]);
    const maxBytes = 10 * 1024 * 1024;
    if (!allowedTypes.has(file.type)) {
      toast.error("Only PDF, DOC, and DOCX files are accepted.");
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }
    if (file.size > maxBytes) {
      toast.error("The file must be 10 MB or smaller.");
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    if (!cloudName || !uploadPreset) {
      toast.error("Cloudinary configuration missing. Please check environment variables.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', uploadPreset);

      // Using 'auto' resource type for non-image files
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (!response.ok) throw new Error('Upload failed');

      const data = await response.json();
      onChange(data.secure_url);
      toast.success("File uploaded successfully");
    } catch {
      toast.error("Failed to upload file");
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4 w-full">
      <div className="flex items-center justify-between">
        <label className="text-[10px] uppercase tracking-widest opacity-40 font-bold">{label}</label>
      </div>

      {value ? (
        <div className="border border-brand-line p-4 flex items-center justify-between bg-white">
          <div className="flex items-center gap-3 overflow-hidden">
            <FileText size={20} className="text-brand-gold shrink-0" />
            <span className="text-[10px] uppercase tracking-widest font-bold truncate opacity-60">
              {value.split('/').pop()}
            </span>
          </div>
          <button
            onClick={onRemove}
            className="p-2 text-red-400 hover:text-red-600 transition-colors"
            type="button"
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={loading}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "w-full h-12 border-2 border-dashed border-brand-line flex items-center justify-center gap-2 hover:border-brand-gold hover:bg-brand-gold/5 transition-all text-brand-ink/40 hover:text-brand-gold",
            loading && "opacity-50 cursor-not-allowed"
          )}
        >
          {loading ? (
            <Loader2 className="animate-spin" size={20} />
          ) : (
            <>
              <Upload size={20} />
              <span className="text-[9px] uppercase tracking-widest font-bold">Upload Brochure (PDF)</span>
            </>
          )}
        </button>
      )}

      <input
        type="file"
        ref={fileInputRef}
        onChange={onUpload}
        accept={accept}
        className="hidden"
      />
    </div>
  );
};
