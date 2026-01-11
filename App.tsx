
import React, { useState, useEffect } from 'react';
import { AppState, EditorType, Scenario, VideoFile, Language, TRANSLATIONS } from './types';
import FileUpload from './components/FileUpload';
import ConfigurationStep from './components/ConfigurationStep';
import ScenarioViewer from './components/ScenarioViewer';
import PresentationModal from './components/PresentationModal';
import { generateTranscript, generateScenario } from './services/geminiService';
import { ChevronDown, Sun, Moon, Info, Camera } from 'lucide-react';

// High Contrast Steps Navigation
const Steps = ({ 
  current, 
  onStepClick, 
  availableSteps,
  isProcessing,
  lang
}: { 
  current: string, 
  onStepClick: (step: AppState['step']) => void,
  availableSteps: string[],
  isProcessing: boolean,
  lang: Language
}) => {
  const t = TRANSLATIONS[lang];
  const steps = [
    { id: 'upload', label: t.step_upload },
    { id: 'config', label: t.step_config },
    { id: 'processing', label: t.step_processing },
    { id: 'result', label: t.step_result }
  ];
  
  return (
    <div className="flex items-center gap-0 border-2 border-black dark:border-white overflow-hidden bg-white dark:bg-black">
      {steps.map((step, idx) => {
        const isAvailable = availableSteps.includes(step.id);
        const isActive = step.id === current;
        const isClickable = isAvailable && !isProcessing && step.id !== 'processing';

        return (
          <div key={step.id} className="flex-1 flex">
             <button 
                onClick={() => isClickable && onStepClick(step.id as AppState['step'])}
                disabled={!isClickable}
                className={`flex-1 relative px-4 md:px-8 py-4 text-center transition-none ${
                  isActive 
                    ? 'bg-black text-white dark:bg-white dark:text-black' 
                    : 'bg-white text-neutral-500 hover:text-black hover:bg-neutral-100 dark:bg-black dark:text-neutral-400 dark:hover:text-white dark:hover:bg-neutral-900'
                } ${isClickable ? 'cursor-pointer' : 'cursor-default opacity-50'}`}
              >
                <span className="text-[10px] md:text-xs font-bold tracking-[0.2em] uppercase">
                  {step.label}
                </span>
             </button>
             {idx < steps.length - 1 && (
               <div className="w-0.5 bg-black dark:bg-white" />
             )}
          </div>
        );
      })}
    </div>
  );
};

export default function App() {
  const [state, setState] = useState<AppState>({
    step: 'upload',
    file: null,
    transcription: null,
    config: {
      type: EditorType.DOCUMENTARY,
      targetDuration: '02:00'
    },
    scenario: null,
    language: 'en',
    theme: 'dark'
  });
  
  const [rawFile, setRawFile] = useState<File | null>(null);
  const [loadingMsg, setLoadingMsg] = useState('');
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [showPresentation, setShowPresentation] = useState(false);

  // Apply theme class to html
  useEffect(() => {
    if (state.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [state.theme]);

  const toggleTheme = () => {
    setState(prev => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark'
    }));
  };

  const changeLanguage = (lang: Language) => {
    setState(prev => ({ ...prev, language: lang }));
    setIsLangMenuOpen(false);
  };

  const handleFileSelect = (file: VideoFile, fileObject: File) => {
    setRawFile(fileObject);
    setState(prev => ({ 
      ...prev, 
      file, 
      step: 'config',
      scenario: null,
      transcription: null 
    }));
  };

  const handleGlobalScreenshot = async () => {
    // @ts-ignore
    if (!window.html2canvas) {
        console.error("html2canvas not loaded");
        return;
    }

    try {
        // @ts-ignore
        const canvas = await window.html2canvas(document.body, {
            scale: 3, 
            backgroundColor: null, // Let html2canvas capture the actual browser background
            useCORS: true,
            logging: false,
            ignoreElements: (element: Element) => {
               // Ignore the screenshot button itself to avoid capturing it in hover state
               return element.classList.contains('screenshot-btn');
            }
        });

        const image = canvas.toDataURL("image/jpeg", 1.0);
        const link = document.createElement('a');
        link.download = `str-editor-full-${Date.now()}.jpg`;
        link.href = image;
        link.click();
    } catch (err) {
        console.error("Screenshot failed", err);
    }
  };

  const handleConfigSubmit = async (config: { type: EditorType; targetDuration: string }) => {
    setState(prev => ({ ...prev, config, step: 'processing' }));
    
    try {
      const t = TRANSLATIONS[state.language];

      if (!rawFile) {
        if (state.transcription) {
           setLoadingMsg(t.loading_new_version);
           const scenario = await generateScenario(state.transcription, config.type, config.targetDuration, state.language);
           setState(prev => ({ ...prev, scenario, step: 'result' }));
           return;
        }
        throw new Error("File not found");
      }

      let transcript = state.transcription;

      if (!transcript) {
        setLoadingMsg(t.loading_transcribing);
        transcript = await generateTranscript(rawFile);
      }
      
      setLoadingMsg(t.loading_analyzing);
      const scenario = await generateScenario(transcript, config.type, config.targetDuration, state.language);
      
      setState(prev => ({
        ...prev,
        transcription: transcript,
        scenario,
        step: 'result'
      }));
    } catch (error) {
      console.error(error);
      const errMsg = error instanceof Error ? error.message : 'Unknown Error';
      alert(`Error: ${errMsg}`);
      setState(prev => ({ ...prev, step: 'config' }));
    }
  };

  const getAvailableSteps = () => {
    const steps = ['upload'];
    if (state.file) steps.push('config');
    if (state.scenario) steps.push('result');
    return steps;
  };

  const handleStepClick = (step: AppState['step']) => {
    setState(prev => ({ ...prev, step }));
  };

  const languages: { code: Language; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'ru', label: 'Русский' },
    { code: 'uk', label: 'Українська' },
    { code: 'fr', label: 'Français' },
    { code: 'de', label: 'Deutsch' },
    { code: 'es', label: 'Español' },
    { code: 'it', label: 'Italiano' },
    { code: 'pt', label: 'Português' },
  ];

  const t = TRANSLATIONS[state.language];

  return (
    <div className="min-h-screen bg-white text-black dark:bg-black dark:text-white font-sans selection:bg-black selection:text-white dark:selection:bg-white dark:selection:text-black flex flex-col transition-colors duration-200">
      
      {showPresentation && (
        <PresentationModal onClose={() => setShowPresentation(false)} lang={state.language} theme={state.theme} />
      )}

      {/* High Contrast Header */}
      <header className="h-20 border-b-2 border-black dark:border-white flex items-center justify-between px-6 md:px-12 bg-white dark:bg-black sticky top-0 z-50 transition-colors duration-200">
        <div 
          className="cursor-pointer flex items-center gap-4 group"
          onClick={() => handleStepClick('upload')}
        >
          <span className="text-2xl md:text-3xl font-syncopate font-bold text-black dark:text-white uppercase tracking-wider group-hover:text-neutral-500 transition-colors">
            _str Editor
          </span>
        </div>

        <div className="flex gap-4 items-center">
            {/* Global Screenshot Button */}
            <button
                onClick={handleGlobalScreenshot}
                className="screenshot-btn p-2 border-2 border-black dark:border-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
                title="Скриншот экрана"
            >
                <Camera className="w-5 h-5" />
            </button>

            {/* Info Button */}
            <button
                onClick={() => setShowPresentation(true)}
                className="p-2 border-2 border-black dark:border-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
                title="О проекте"
            >
                <Info className="w-5 h-5" />
            </button>

            {/* Theme Toggle */}
            <button
                onClick={toggleTheme}
                className="p-2 border-2 border-black dark:border-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
                title={t.btn_toggle_theme}
            >
                {state.theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Language Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-black dark:text-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black px-4 py-2 border-2 border-black dark:border-white transition-all bg-white dark:bg-black"
              >
                {state.language}
                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isLangMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isLangMenuOpen && (
                <div className="absolute top-full right-0 mt-0 w-40 bg-white dark:bg-black border-2 border-black dark:border-white z-50 shadow-[4px_4px_0px_rgba(0,0,0,1)] dark:shadow-[4px_4px_0px_rgba(255,255,255,1)]">
                  {languages.map((lang) => (
                    <button
                      key={lang.code}
                      onClick={() => changeLanguage(lang.code)}
                      className={`w-full text-left px-6 py-3 text-xs font-bold uppercase tracking-widest transition-none hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black border-b border-black dark:border-white last:border-0 ${
                        state.language === lang.code ? 'bg-black text-white dark:bg-white dark:text-black' : 'text-black dark:text-white'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow w-full max-w-6xl mx-auto px-4 md:px-6 py-8 md:py-16">
         
         {/* Navigation Bar */}
         <div className="mb-12 md:mb-16 flex justify-center">
             <Steps 
               current={state.step} 
               onStepClick={handleStepClick}
               availableSteps={getAvailableSteps()}
               isProcessing={state.step === 'processing'}
               lang={state.language}
             />
         </div>

         {state.step === 'upload' && (
           <div className="animate-fade-in text-center max-w-4xl mx-auto">
               <h1 className="text-4xl md:text-6xl font-bold text-black dark:text-white mb-6 tracking-tight uppercase">
                  {t.upload_title}
               </h1>
               <p className="text-black dark:text-white max-w-2xl mx-auto mb-12 font-medium text-lg border-l-4 border-black dark:border-white pl-6 text-left">
                 {t.upload_desc}
               </p>
               <FileUpload onFileSelect={handleFileSelect} lang={state.language} />
           </div>
         )}

         {state.step === 'config' && (
           <div className="animate-fade-in">
             <div className="text-center mb-12 md:mb-16">
               <h1 className="text-3xl md:text-5xl font-bold text-black dark:text-white mb-4 uppercase">{t.config_title}</h1>
               <p className="text-black dark:text-white text-lg font-medium">{t.config_desc}</p>
             </div>
             <ConfigurationStep 
               onSubmit={handleConfigSubmit} 
               originalDurationEstimate={rawFile ? t.original : "10:00"} 
               lang={state.language}
             />
           </div>
         )}

         {state.step === 'processing' && (
            <div className="flex flex-col items-center justify-center py-24 animate-fade-in">
               <div className="w-24 h-24 border-8 border-black dark:border-white border-t-transparent rounded-full animate-spin mb-12"></div>
               <h2 className="text-3xl font-bold text-black dark:text-white mb-4 tracking-widest uppercase">{t.loading_ai_work}</h2>
               <p className="text-base text-black dark:text-white font-mono uppercase tracking-widest border border-black dark:border-white px-4 py-2">{loadingMsg}</p>
            </div>
         )}

         {state.step === 'result' && state.scenario && (
           <div className="animate-fade-in">
             <ScenarioViewer scenario={state.scenario} fileUrl={state.file?.url} lang={state.language} />
           </div>
         )}

         <div className="mt-20 text-center border-t-2 border-black dark:border-white pt-10">
            <span className="text-xs text-black dark:text-white font-bold uppercase tracking-[0.3em]">
               <span className="font-syncopate">_str Editor</span> by{' '}
               <a 
                 href="https://www.youtube.com/playlist?list=PLZQu_GKDYOH-VDcY5sFU1u4sYkr3pkiBI" 
                 target="_blank" 
                 rel="noopener noreferrer"
                 className="underline hover:opacity-70 transition-opacity font-sans normal-case"
               >
                 #YuraRulev
               </a>
            </span>
         </div>
      </main>
    </div>
  );
}
