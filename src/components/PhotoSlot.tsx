import React, { useRef } from 'react';
import { Upload, X, Home, User } from 'lucide-react';

interface PhotoSlotProps {
  label: string;
  helperText?: string;
  value: string;
  onChange: (dataUrl: string) => void;
  disabled?: boolean;
  variant: 'student' | 'house-ext' | 'house-int';
  required?: boolean;
  statusMessage?: string;
}

export const PhotoSlot: React.FC<PhotoSlotProps> = ({
  label,
  helperText,
  value,
  onChange,
  disabled = false,
  variant,
  required = false,
  statusMessage,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const aspectClass =
    variant === 'student' ? 'w-32 h-40' : 'w-full aspect-[4/3] max-h-60';

  return (
    <div className="flex flex-col gap-2">
      <div className="text-sm font-medium text-[#0F172A]">
        {required && <span className="text-[#DC2626] mr-1">*</span>}
        {label}
      </div>
      <div
        className={`relative ${aspectClass} rounded-lg border border-dashed border-slate-300 bg-slate-50 overflow-hidden flex items-center justify-center`}
      >
        {value ? (
          <>
            <img
              src={value}
              alt={label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            {!disabled && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="absolute top-2 right-2 w-7 h-7 rounded-md bg-slate-900/75 text-white flex items-center justify-center hover:bg-slate-900 transition-colors cursor-pointer"
                title="ลบรูปภาพ"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-center px-3 text-slate-500">
            {variant === 'student' ? (
              <User className="w-8 h-8 mb-1.5 text-slate-400" strokeWidth={1.5} />
            ) : (
              <Home className="w-8 h-8 mb-1.5 text-slate-400" strokeWidth={1.5} />
            )}
            <span className="text-xs leading-snug">
              {helperText || (variant === 'student' ? 'รูปถ่ายนักเรียน' : 'ยังไม่มีรูปภาพ')}
            </span>
          </div>
        )}
      </div>

      {!disabled && (
        <>
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleFileChange}
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1E3A5F] bg-white border border-slate-300 rounded-md hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer w-fit"
          >
            <Upload className="w-3.5 h-3.5" />
            {value ? 'เปลี่ยนรูปภาพ' : 'อัปโหลดรูปภาพ'}
          </button>
        </>
      )}
      {statusMessage && (
        <div className="text-xs font-medium text-[#15803D]">{statusMessage}</div>
      )}
    </div>
  );
};
