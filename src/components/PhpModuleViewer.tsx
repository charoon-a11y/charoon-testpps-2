import React, { useState } from 'react';
import JSZip from 'jszip';
import { Copy, Check, Download, FileCode, Archive } from 'lucide-react';
import { PHP_MODULE_FILES, PhpModuleFile } from '../data/phpModuleFiles';

export const PhpModuleViewer: React.FC = () => {
  const [selectedPath, setSelectedPath] = useState<string>(PHP_MODULE_FILES[0].path);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [zipBusy, setZipBusy] = useState(false);

  const activeFile: PhpModuleFile =
    PHP_MODULE_FILES.find((f) => f.path === selectedPath) || PHP_MODULE_FILES[0];

  const handleCopy = async (file: PhpModuleFile) => {
    try {
      await navigator.clipboard.writeText(file.content);
      setCopiedPath(file.path);
      setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDownloadSingle = (file: PhpModuleFile) => {
    const blob = new Blob([file.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadZip = async () => {
    setZipBusy(true);
    try {
      const zip = new JSZip();
      for (const file of PHP_MODULE_FILES) {
        zip.file(file.path, file.content);
      }
      // Include .htaccess security file for uploads/
      zip.file(
        'Homevisit/uploads/.htaccess',
        "php_flag engine off\nRemoveHandler .php .phtml .php5\nOptions -ExecCGI -Indexes\n"
      );
      const blob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Homevisit_PHP_Module.zip';
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setZipBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-semibold text-[#0F172A] tracking-tight text-balance">
            ชุดไฟล์โมดูล PHP / MySQL (โฟลเดอร์ Homevisit)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            เชื่อมต่อกับไฟล์ <span className="font-mono text-xs text-[#0F172A]">smss_connect.php</span> และ <span className="font-mono text-xs text-[#0F172A]">$_SESSION</span> จากโปรแกรมเดิม พร้อมคำสั่ง SQL เพิ่มคอลัมน์ใน <span className="font-mono text-xs text-[#0F172A]">student_main</span>
          </p>
        </div>
        <button
          type="button"
          onClick={handleDownloadZip}
          disabled={zipBusy}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#1E3A5F] hover:bg-[#162C49] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
        >
          <Archive className="w-4 h-4" />
          {zipBusy ? 'กำลังสร้างไฟล์ ZIP...' : 'ดาวน์โหลดทั้งหมด (.zip)'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-600">
            โครงสร้างไฟล์ทั้งหมด ({PHP_MODULE_FILES.length} ไฟล์)
          </div>
          <div className="divide-y divide-slate-100">
            {PHP_MODULE_FILES.map((file) => {
              const isActive = file.path === activeFile.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setSelectedPath(file.path)}
                  className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[#EEF2F6] text-[#1E3A5F]'
                      : 'bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-2 font-mono text-xs font-medium">
                    <FileCode className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{file.path}</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {file.title}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-lg overflow-hidden min-w-0">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="font-mono text-xs font-medium text-[#0F172A] truncate">
                {activeFile.path}
              </div>
              <div className="text-xs text-slate-600 mt-0.5">
                {activeFile.description}
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => handleCopy(activeFile)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedPath === activeFile.path ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#15803D]" />
                    คัดลอกแล้ว
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    คัดลอกโค้ด
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleDownloadSingle(activeFile)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1E3A5F] bg-white border border-slate-300 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                ดาวน์โหลด
              </button>
            </div>
          </div>
          <pre className="p-4 text-xs font-mono leading-relaxed text-slate-800 bg-[#FAFBFD] overflow-x-auto max-h-[620px] whitespace-pre">
            {activeFile.content}
          </pre>
        </div>
      </div>
    </div>
  );
};
