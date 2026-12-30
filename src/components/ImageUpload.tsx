import React, { useState, useRef } from 'react';
import { Upload, X, Loader2, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface ImageUploadProps {
  value: string[];
  onChange: (urls: string[]) => void;
  onRemove: (url: string) => void;
  maxImages?: number;
  label?: string;
}

export const ImageUpload: React.FC<ImageUploadProps> = ({
  value = [],
  onChange,
  onRemove,
  maxImages = 5,
  label = "Upload Images"
}) => {
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  const onUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
    const maxBytes = 5 * 1024 * 1024;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!allowedTypes.has(file.type)) {
        toast.error("Only JPEG, PNG, and WebP images are accepted.");
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
      if (file.size > maxBytes) {
        toast.error("Each image must be 5 MB or smaller.");
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
    }

    if (!cloudName || !uploadPreset) {
      toast.error("Cloudinary configuration missing. Please check environment variables.");
      return;
    }

    setLoading(true);
    const uploadedUrls: string[] = [...value];

    try {
      for (let i = 0; i < files.length; i++) {
        if (uploadedUrls.length >= maxImages) break;

        const file = files[i];
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', uploadPreset);

        const response = await fetch(
          `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
          {
            method: 'POST',
            body: formData,
          }
        );

        if (!response.ok) throw new Error('Upload failed');

        const data = await response.json();
        uploadedUrls.push(data.secure_url);
      }

      onChange(uploadedUrls);
      toast.success("Images uploaded successfully");
    } catch {
      toast.error("Failed to upload images");
    } finally {
      setLoading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-4 w-full">
      <div className="flex items-center justify-between">
        <label className="text-[10px] uppercase tracking-widest opacity-40 font-bold">{label}</label>
        <span className="text-[9px] opacity-40">{(value || []).length} / {maxImages}</span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {(value || []).map((url) => (
          <div key={url} className="relative aspect-square border border-brand-line overflow-hidden group">
            <img 
              src={url} 
              alt="Uploaded" 
              className="object-cover w-full h-full transition-transform group-hover:scale-105" 
            />
            <button
              onClick={() => onRemove(url)}
              className="absolute top-2 right-2 p-1 bg-white border border-brand-line text-brand-ink hover:bg-red-50 hover:text-red-500 transition-colors"
              type="button"
            >
              <X size={14} />
            </button>
          </div>
        ))}

        {(value || []).length < maxImages && (
          <button
            type="button"
            disabled={loading}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "aspect-square border-2 border-dashed border-brand-line flex flex-col items-center justify-center gap-2 hover:border-brand-gold hover:bg-brand-gold/5 transition-all text-brand-ink/40 hover:text-brand-gold",
              loading && "opacity-50 cursor-not-allowed"
            )}
          >
            {loading ? (
              <Loader2 className="animate-spin" size={24} />
            ) : (
              <>
                <Upload size={24} />
                <span className="text-[9px] uppercase tracking-widest font-bold">Browse</span>
              </>
            )}
          </button>
        )}
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={onUpload}
        accept="image/*"
        multiple
        className="hidden"
      />

      {(value || []).length === 0 && !loading && (
        <div className="border border-brand-line bg-black/[0.01] p-8 flex flex-col items-center justify-center text-center space-y-2">
          <ImageIcon size={32} className="opacity-10" />
          <p className="text-[10px] uppercase tracking-widest opacity-30">No assets uploaded yet</p>
        </div>
      )}
    </div>
  );
};
