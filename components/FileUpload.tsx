
import React, { useCallback, useState } from 'react';
import { Upload, FileVideo, Music, AlertCircle } from 'lucide-react';
import { VideoFile, Language, TRANSLATIONS } from '../types';

interface FileUploadProps {
  onFileSelect: (file: VideoFile, rawFile: File) => void;
  lang: Language;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, lang }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const t = TRANSLATIONS[lang];

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const validateAndProcessFile = (file: File) => {
    setError(null);
    if (!file.type.startsWith('video/') && !file.type.startsWith('audio/')) {
       // Allow but warn if needed
    }
    
    // 50MB limit handled upstream or via helper
    const SIZE_LIMIT_MB = 50;
    if (file.size > SIZE_LIMIT_MB * 1024 * 1024) {
      setError(`${t.err_file_size} ${SIZE_LIMIT_MB} MB.`);
      return;
    }

    const videoFile: VideoFile = {
      name: file.name,
      size: file.size,
      type: file.type,
      url: URL.createObjectURL(file)
    };
    onFileSelect(videoFile, file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndProcessFile(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndProcessFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full mx-auto animate-fade-in">
      
      {/* Drop Zone - High Contrast */}
      <div
        className={`relative border-4 p-8 md:p-20 text-center transition-none ${
          isDragging
            ? 'border-black bg-black text-white dark:border-white dark:bg-white dark:text-black'
            : 'border-black bg-white text-black hover:bg-neutral-100 dark:border-white dark:bg-black dark:text-white dark:hover:bg-neutral-900'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          type="file"
          id="file-upload"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          onChange={handleChange}
          accept="video/*,audio/*"
        />
        
        <div className="flex flex-col items-center justify-center space-y-8 pointer-events-none">
          <div className={`border-2 p-6 rounded-full transition-transform duration-300 ${isDragging ? 'border-white text-white dark:border-black dark:text-black scale-110' : 'border-black text-black dark:border-white dark:text-white scale-100'}`}>
            <Upload className="w-10 h-10 md:w-16 md:h-16" strokeWidth={1.5} />
          </div>
          <div className="space-y-4">
            <h3 className="text-xl md:text-3xl font-bold uppercase tracking-widest">
              {isDragging ? t.release_drop : t.drag_drop}
            </h3>
            <p className={`text-sm font-mono font-bold ${isDragging ? 'text-neutral-300 dark:text-neutral-600' : 'text-neutral-600 dark:text-neutral-400'}`}>
              {t.support_text}
            </p>
          </div>
          <span className={`px-10 py-4 border-2 text-sm font-bold uppercase tracking-[0.2em] ${isDragging ? 'border-white text-white dark:border-black dark:text-black' : 'border-black text-black dark:border-white dark:text-white'}`}>
            {t.btn_select_file}
          </span>
        </div>
      </div>

      {error && (
        <div className="mt-6 flex items-center justify-center gap-4 text-black dark:text-white bg-white dark:bg-black p-6 border-2 border-red-600 shadow-[4px_4px_0px_#dc2626]">
          <AlertCircle className="w-6 h-6 text-red-600" />
          <span className="text-base font-mono uppercase font-bold text-red-500">{error}</span>
        </div>
      )}

      {/* Feature grid */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 border-2 border-black dark:border-white bg-white dark:bg-black">
          <FileVideo className="w-10 h-10 text-black dark:text-white mb-6" strokeWidth={1.5} />
          <p className="text-lg font-bold text-black dark:text-white uppercase tracking-widest mb-3">{t.feat_video_opt}</p>
          <p className="text-sm text-neutral-600 dark:text-neutral-300 font-mono">{t.feat_video_opt_desc}</p>
        </div>
        <div className="p-8 border-2 border-black dark:border-white bg-white dark:bg-black">
          <Music className="w-10 h-10 text-black dark:text-white mb-6" strokeWidth={1.5} />
          <p className="text-lg font-bold text-black dark:text-white uppercase tracking-widest mb-3">{t.feat_audio_support}</p>
          <p className="text-sm text-neutral-600 dark:text-neutral-300 font-mono">{t.feat_audio_support_desc}</p>
        </div>
      </div>
    </div>
  );
};

export default FileUpload;
