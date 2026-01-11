
import React, { useState } from 'react';
import { EditorType, Language, TRANSLATIONS } from '../types';
import { FileText, Sparkles, Clock, ArrowRight, Zap, ChevronUp, ChevronDown } from 'lucide-react';

interface ConfigurationStepProps {
  onSubmit: (config: { type: EditorType; targetDuration: string }) => void;
  originalDurationEstimate: string;
  lang: Language;
}

const ConfigurationStep: React.FC<ConfigurationStepProps> = ({ onSubmit, originalDurationEstimate, lang }) => {
  const [selectedType, setSelectedType] = useState<EditorType>(EditorType.DOCUMENTARY);
  const [minutes, setMinutes] = useState('00');
  const [seconds, setSeconds] = useState('30');
  const t = TRANSLATIONS[lang];

  const handleSubmit = () => {
    onSubmit({
      type: selectedType,
      targetDuration: `${minutes}:${seconds}`
    });
  };

  const handleSetPreset = (m: string, s: string) => {
    setMinutes(m);
    setSeconds(s);
  };

  const adjustTime = (type: 'min' | 'sec', direction: 1 | -1) => {
    if (type === 'min') {
      let val = parseInt(minutes, 10);
      if (isNaN(val)) val = 0;
      val += direction;
      if (val < 0) val = 0;
      if (val > 99) val = 99;
      setMinutes(val.toString().padStart(2, '0'));
    } else {
      let val = parseInt(seconds, 10);
      if (isNaN(val)) val = 0;
      val += direction;
      if (val < 0) val = 59;
      if (val > 59) val = 0;
      setSeconds(val.toString().padStart(2, '0'));
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-16 animate-fade-in">
      
      {/* Editor Type Selection */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border-2 border-black dark:border-white">
        {[
          { type: EditorType.DOCUMENTARY, icon: FileText, label: t.type_doc, desc: t.type_doc_desc },
          { type: EditorType.ARTISTIC, icon: Sparkles, label: t.type_art, desc: t.type_art_desc },
          { type: EditorType.ADVERTISING, icon: Zap, label: t.type_ads, desc: t.type_ads_desc }
        ].map((item, idx) => (
          <button
            key={item.type}
            onClick={() => {
              setSelectedType(item.type);
              if (item.type === EditorType.ADVERTISING) {
                setMinutes('00');
                setSeconds('30');
              }
            }}
            className={`group relative p-8 text-left transition-none border-b md:border-b-0 md:border-r border-black dark:border-white last:border-0 hover:bg-neutral-100 dark:hover:bg-neutral-900
              ${selectedType === item.type 
                ? 'bg-black text-white dark:bg-white dark:text-black z-10' 
                : 'bg-white text-black dark:bg-black dark:text-white'}
            `}
          >
            <div className={`mb-6 ${selectedType === item.type ? 'text-white dark:text-black' : 'text-black dark:text-white'}`}>
              <item.icon className="w-10 h-10" strokeWidth={1.5} />
            </div>
            
            <h3 className={`text-base font-bold uppercase tracking-[0.2em] mb-4 ${
                 selectedType === item.type ? 'text-white dark:text-black' : 'text-black dark:text-white'
            }`}>{item.label}</h3>
            
            <p className={`text-xs leading-relaxed font-mono font-bold ${
                selectedType === item.type ? 'text-neutral-300 dark:text-neutral-700' : 'text-neutral-600 dark:text-neutral-400'
            }`}>
              {item.desc}
            </p>
          </button>
        ))}
      </div>

      {/* Duration Section */}
      <div className="flex flex-col items-center gap-10 border-y-2 border-black dark:border-white py-16">
        <div className="text-center space-y-4">
            <h3 className="text-sm font-bold text-black dark:text-white uppercase tracking-[0.2em]">
            {t.target_duration}
            </h3>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 uppercase tracking-widest font-mono border border-black dark:border-white px-3 py-1 inline-block">
            {t.original}: {originalDurationEstimate}
            </p>
        </div>
          
        <div className="flex items-center gap-4 md:gap-8">
             {/* Minutes Input */}
             <div className="flex flex-col items-center">
                <button 
                  onClick={() => adjustTime('min', 1)}
                  className="mb-2 p-1 text-black hover:bg-black hover:text-white dark:text-white dark:hover:bg-white dark:hover:text-black border border-transparent hover:border-black dark:hover:border-white transition-colors"
                >
                  <ChevronUp className="w-8 h-8 md:w-10 md:h-10" />
                </button>
                
                <div className="bg-black dark:bg-white border-4 border-black dark:border-white px-2 py-1">
                  <input 
                    type="text"
                    inputMode="numeric"
                    value={minutes}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      if (!isNaN(val)) {
                         setMinutes(Math.min(99, Math.max(0, val)).toString().padStart(2, '0'));
                      }
                    }}
                    onBlur={() => setMinutes(minutes.padStart(2, '0'))}
                    className="w-24 md:w-40 text-center text-6xl md:text-9xl font-bold bg-black text-white dark:bg-white dark:text-black outline-none font-mono selection:bg-white selection:text-black dark:selection:bg-black dark:selection:text-white"
                  />
                </div>

                <button 
                  onClick={() => adjustTime('min', -1)}
                  className="mt-2 p-1 text-black hover:bg-black hover:text-white dark:text-white dark:hover:bg-white dark:hover:text-black border border-transparent hover:border-black dark:hover:border-white transition-colors"
                >
                  <ChevronDown className="w-8 h-8 md:w-10 md:h-10" />
                </button>
                <div className="text-xs font-bold text-black dark:text-white uppercase mt-2 tracking-[0.2em]">{t.min}</div>
             </div>

             {/* Separator */}
             <span className="text-6xl md:text-8xl font-light text-black dark:text-white pb-12">:</span>

             {/* Seconds Input */}
             <div className="flex flex-col items-center">
                <button 
                  onClick={() => adjustTime('sec', 1)}
                  className="mb-2 p-1 text-black hover:bg-black hover:text-white dark:text-white dark:hover:bg-white dark:hover:text-black border border-transparent hover:border-black dark:hover:border-white transition-colors"
                >
                  <ChevronUp className="w-8 h-8 md:w-10 md:h-10" />
                </button>

                <div className="bg-black dark:bg-white border-4 border-black dark:border-white px-2 py-1">
                  <input 
                    type="text" 
                    inputMode="numeric"
                    value={seconds}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      if (!isNaN(val)) {
                         setSeconds(Math.min(59, Math.max(0, val)).toString().padStart(2, '0'));
                      }
                    }}
                    onBlur={() => setSeconds(seconds.padStart(2, '0'))}
                    className="w-24 md:w-40 text-center text-6xl md:text-9xl font-bold bg-black text-white dark:bg-white dark:text-black outline-none font-mono selection:bg-white selection:text-black dark:selection:bg-black dark:selection:text-white"
                  />
                </div>

                <button 
                  onClick={() => adjustTime('sec', -1)}
                  className="mt-2 p-1 text-black hover:bg-black hover:text-white dark:text-white dark:hover:bg-white dark:hover:text-black border border-transparent hover:border-black dark:hover:border-white transition-colors"
                >
                  <ChevronDown className="w-8 h-8 md:w-10 md:h-10" />
                </button>
                <div className="text-xs font-bold text-black dark:text-white uppercase mt-2 tracking-[0.2em]">{t.sec}</div>
             </div>
        </div>

        <div className="flex flex-wrap justify-center gap-4">
            {[{m:'00', s:'15', l: t.preset_story}, {m:'00', s:'30', l: t.preset_tv}, {m:'01', s:'00', l: t.preset_reels}, {m:'05', s:'00', l: t.preset_yt}].map(preset => (
              <button 
                key={preset.l}
                onClick={() => handleSetPreset(preset.m, preset.s)} 
                className="px-6 py-3 text-xs font-bold uppercase tracking-widest text-black dark:text-white border-2 border-black dark:border-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
              >
                {preset.l}
              </button>
            ))}
        </div>
      </div>

      <div className="flex justify-center">
        <button 
          onClick={handleSubmit}
          className="group flex items-center gap-6 text-white bg-black dark:text-black dark:bg-white border-2 border-black dark:border-white px-12 py-6 hover:bg-neutral-800 dark:hover:bg-neutral-200 transition-all shadow-[8px_8px_0px_#888] dark:shadow-[8px_8px_0px_#333]"
        >
          <span className="text-base font-bold uppercase tracking-[0.2em]">{t.btn_create}</span>
          <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
        </button>
      </div>

    </div>
  );
};

export default ConfigurationStep;
