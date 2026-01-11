
import React, { useState, useRef } from 'react';
import { Scenario, EditorType, Language, TRANSLATIONS } from '../types';
import { Download, Play, Pause, Music, Video, Image as ImageIcon } from 'lucide-react';

interface ScenarioViewerProps {
  scenario: Scenario;
  fileUrl?: string;
  lang: Language;
}

const ScenarioViewer: React.FC<ScenarioViewerProps> = ({ scenario, fileUrl, lang }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playingFragmentId, setPlayingFragmentId] = useState<number | null>(null);
  const [endTime, setEndTime] = useState<number | null>(null);
  const t = TRANSLATIONS[lang];

  const downloadFile = (content: string, filename: string, type: string) => {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExportTXT = () => {
    let content = `=== AI SCENARIO (#YuraRulev) ===\n`;
    content += `Target: ${scenario.targetDuration} | Type: ${scenario.editorType}\n\n`;
    scenario.fragments.forEach(f => {
      content += `[${f.startTime} - ${f.endTime}] (${f.duration})\n${f.text}\nReason: ${f.reason}\n\n`;
    });
    downloadFile(content, 'scenario.txt', 'text/plain');
  };

  const handleExportSRT = () => {
    let content = '';
    scenario.fragments.forEach((f, i) => {
      content += `${i + 1}\n`;
      content += `${f.startTime.replace('.', ',')},000 --> ${f.endTime.replace('.', ',')},000\n`;
      content += `${f.text}\n\n`;
    });
    downloadFile(content, 'subs.srt', 'text/plain');
  };

  const parseTime = (time: string) => {
    const parts = time.split(':');
    return parseInt(parts[0]) * 60 + parseInt(parts[1]);
  };
  
  const originalSec = parseTime(scenario.originalDuration || "10:00");
  const targetSec = parseTime(scenario.targetDuration);
  const reduction = Math.round((1 - targetSec / originalSec) * 100);
  const safeReduction = reduction < 0 ? 0 : reduction; 

  const handleTimeUpdate = () => {
    if (videoRef.current && endTime !== null) {
      if (videoRef.current.currentTime >= endTime) {
        videoRef.current.pause();
        setPlayingFragmentId(null);
        setEndTime(null);
      }
    }
  };

  const playFragment = (id: number, start: string, end: string) => {
    if (videoRef.current) {
      if (playingFragmentId === id) {
        videoRef.current.pause();
        setPlayingFragmentId(null);
        setEndTime(null);
      } else {
        const startSec = parseTime(start);
        const endSec = parseTime(end);
        
        videoRef.current.currentTime = startSec;
        setEndTime(endSec);
        setPlayingFragmentId(id);
        videoRef.current.play();
      }
    }
  };

  const getModeLabel = (type: EditorType) => {
    switch (type) {
      case EditorType.DOCUMENTARY: return t.type_doc;
      case EditorType.ARTISTIC: return t.type_art;
      case EditorType.ADVERTISING: return t.type_ads;
      default: return type;
    }
  };
  
  return (
    <div className="space-y-12 animate-fade-in pb-24 md:pb-0">
      
      {/* Header Info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b-4 border-black dark:border-white pb-8 gap-8">
        <div className="space-y-6 max-w-2xl">
           <div className="flex flex-wrap items-center gap-4">
             <span className="text-sm font-bold uppercase tracking-[0.2em] bg-black text-white dark:bg-white dark:text-black px-4 py-2 border-2 border-black dark:border-white">
                {getModeLabel(scenario.editorType)}
             </span>
             <span className="text-sm font-bold uppercase tracking-[0.2em] text-black dark:text-white border-2 border-black dark:border-white px-4 py-2">
                {t.res_reduction}: {safeReduction}%
             </span>
           </div>
           <h2 className="text-2xl md:text-4xl font-bold text-black dark:text-white leading-tight uppercase">{scenario.summary}</h2>
        </div>
        
        <div className="flex gap-4 w-full md:w-auto">
             <button onClick={handleExportTXT} className="flex-1 md:flex-none px-8 py-4 border-2 border-black dark:border-white text-xs font-bold uppercase hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors flex items-center justify-center gap-3">
                <Download className="w-5 h-5" /> TXT
             </button>
             <button onClick={handleExportSRT} className="flex-1 md:flex-none px-8 py-4 border-2 border-black dark:border-white text-xs font-bold uppercase hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors flex items-center justify-center gap-3">
                <Download className="w-5 h-5" /> SRT
             </button>
        </div>
      </div>

      {/* High Contrast Timeline */}
      <div className="border-2 border-black dark:border-white p-2">
        <div className="flex justify-between mb-2 text-[10px] font-bold text-black dark:text-white uppercase tracking-widest">
           <span>00:00</span>
           <span>{scenario.targetDuration}</span>
        </div>
        <div className="w-full h-12 flex bg-neutral-100 dark:bg-neutral-900 border border-black dark:border-white">
           {scenario.fragments.map((frag) => {
             const flexGrow = frag.text.length; 
             const isPlaying = playingFragmentId === frag.id;
             return (
               <div 
                  key={frag.id} 
                  onClick={() => playFragment(frag.id, frag.startTime, frag.endTime)}
                  className={`h-full cursor-pointer transition-none ${
                    isPlaying ? 'bg-black dark:bg-white' : 'bg-neutral-400 hover:bg-neutral-600 dark:bg-neutral-800 dark:hover:bg-neutral-600'
                  } border-r border-white dark:border-black`}
                  style={{ flex: flexGrow }}
               />
             )
           })}
        </div>
      </div>

      {/* Enhancements */}
      {scenario.enhancements && scenario.enhancements.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-8 border-b-2 border-black dark:border-white">
           {scenario.enhancements.map((enh, i) => (
             <div key={i} className="group cursor-default border-2 border-black dark:border-white p-6 hover:bg-neutral-100 dark:hover:bg-neutral-900 transition-colors">
                <div className="flex items-center gap-3 mb-4">
                   <div className="px-3 py-1 bg-black text-white dark:bg-white dark:text-black border border-black dark:border-white">
                      <span className="text-xs font-bold uppercase tracking-widest">{enh.type}</span>
                   </div>
                   <span className="text-xs font-mono text-black dark:text-white">{enh.position}</span>
                </div>
                <p className="text-sm text-black dark:text-white leading-relaxed font-medium">{enh.description}</p>
             </div>
           ))}
        </div>
      )}

      {/* Cut List */}
      <div>
        <h3 className="font-bold text-lg text-black dark:text-white uppercase tracking-[0.2em] mb-8 border-b-4 border-black dark:border-white pb-2 inline-block">
          {t.res_cut_list}
        </h3>
        
        <div className="space-y-4">
          {scenario.fragments.map((frag, idx) => {
            const isPlaying = playingFragmentId === frag.id;
            return (
              <div 
                key={frag.id} 
                className={`border-2 transition-none ${
                    isPlaying 
                        ? 'border-black bg-black dark:border-white dark:bg-white' 
                        : 'border-black bg-white hover:bg-neutral-100 dark:border-white dark:bg-black dark:hover:bg-neutral-900'
                } p-6 md:p-8`}
              >
                 <div className="flex flex-col md:flex-row gap-8">
                    {/* Controls */}
                    <div className="w-full md:w-40 flex-shrink-0 flex md:flex-col justify-between items-center md:items-start">
                       <span className={`text-lg font-bold mb-4 ${isPlaying ? 'text-white dark:text-black' : 'text-neutral-500 dark:text-neutral-500'}`}>#{String(idx + 1).padStart(2, '0')}</span>
                       <div className="flex items-center gap-6">
                          <button 
                             onClick={() => playFragment(frag.id, frag.startTime, frag.endTime)}
                             className={`p-4 border-2 transition-colors ${
                                isPlaying 
                                  ? 'bg-white text-black border-white dark:bg-black dark:text-white dark:border-black' 
                                  : 'border-black text-black hover:bg-black hover:text-white dark:border-white dark:text-white dark:hover:bg-white dark:hover:text-black'
                             }`}
                          >
                             {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                          </button>
                          <div className="flex flex-col">
                             <span className={`text-lg font-bold font-mono ${isPlaying ? 'text-white dark:text-black' : 'text-black dark:text-white'}`}>{frag.startTime}</span>
                             <span className={`text-sm font-mono ${isPlaying ? 'text-neutral-300 dark:text-neutral-700' : 'text-neutral-600 dark:text-neutral-400'}`}>{frag.duration}</span>
                          </div>
                       </div>
                    </div>

                    {/* Content */}
                    <div className="flex-grow pt-2">
                       <p className={`text-xl md:text-2xl font-bold leading-relaxed ${isPlaying ? 'text-white dark:text-black' : 'text-black dark:text-white'}`}>
                          "{frag.text}"
                       </p>
                    </div>

                    {/* Reasoning */}
                    <div className={`w-full md:w-72 flex-shrink-0 border-t md:border-t-0 md:border-l pt-6 md:pt-0 md:pl-8 ${isPlaying ? 'border-white dark:border-black' : 'border-black dark:border-white'}`}>
                       <span className={`text-xs font-bold uppercase mb-3 block tracking-widest ${isPlaying ? 'text-neutral-300 dark:text-neutral-700' : 'text-neutral-600 dark:text-neutral-400'}`}>{t.tbl_reason}</span>
                       <p className={`text-sm leading-relaxed font-medium ${isPlaying ? 'text-white dark:text-black' : 'text-neutral-800 dark:text-neutral-300'}`}>
                          {frag.reason}
                       </p>
                    </div>
                 </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating Preview Player */}
      {fileUrl && playingFragmentId !== null && (
        <div className="fixed bottom-0 left-0 right-0 md:right-8 md:left-auto md:w-[500px] z-50 border-t-4 border-l-4 border-r-4 border-black dark:border-white bg-white dark:bg-black">
             <video 
               ref={videoRef}
               src={fileUrl}
               className="w-full h-auto bg-black"
               controls={false}
               onTimeUpdate={handleTimeUpdate}
             />
             <div className="bg-black text-white dark:bg-white dark:text-black text-sm font-bold uppercase tracking-widest text-center py-3 flex justify-between px-6">
                <span>PREVIEW MODE</span>
                <span className="animate-pulse text-red-600">● LIVE</span>
             </div>
        </div>
      )}
      
      {fileUrl && playingFragmentId === null && (
         <video ref={videoRef} src={fileUrl} className="hidden" />
      )}

    </div>
  );
};

export default ScenarioViewer;
