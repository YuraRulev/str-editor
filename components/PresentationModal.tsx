
import React, { useState, useRef } from 'react';
import { X, Cpu, Layers, Zap, Scissors, ChevronRight, ChevronLeft, Camera } from 'lucide-react';
import { Language } from '../types';

interface PresentationModalProps {
  onClose: () => void;
  lang: Language;
  theme: 'light' | 'dark';
}

const PRESENTATION_TRANSLATIONS = {
  en: {
    title: "About Project",
    subtitle: "Intelligent Video Editing Automation System",
    intro: "A tool that turns hours of raw footage viewing into seconds of a ready-made scenario. Created for creators, video editors, and content makers.",
    prob_title: "The Problem",
    prob_list: [
      "Viewing raw footage takes 80% of time.",
      "Hard to objectively choose 'best' moments.",
      "Manual sync of transcript and video is tiring.",
      "Hard to adapt interviews for Reels/TikTok."
    ],
    sol_title: "The Solution",
    sol_list: [
      "Multimodal AI: Gemini 2.5 Flash sees video and hears audio.",
      "Scenario Approach: Define goal (Doc/Art/Ads), AI decides.",
      "Precise Timing: Fit content to strict limits (e.g. 59s)."
    ],
    feat_title: "Key Features",
    feat_backend: "Zero-Backend",
    feat_backend_desc: "All processing happens between browser and Google API. No intermediate servers.",
    feat_modes: "3 Editing Modes",
    feat_modes_desc: "1. Documentary (Facts)\n2. Artistic (Emotions)\n3. Advertising (Dynamic)",
    feat_export: "Smart Export",
    feat_export_desc: "Get Edit Decision List (EDL), SRT subtitles, and TXT plan with timecodes.",
    srt_title: "Workflow: Editing via SRT",
    srt_intro: "In _str Editor, the .srt file is a ready-made editing map. AI keeps only phrases meant for the final video.",
    srt_steps: [
      { t: "Sync", d: "Load video and SRT into editor (Premiere/Resolve). Place SRT on timeline at start." },
      { t: "Cut", d: "Subtitle blocks show useful content. Cut video exactly at block boundaries." },
      { t: "Delete", d: "Delete video parts with no subtitles. This is the fluff AI filtered out." },
      { t: "Final", d: "Merge clips. You get a perfect rough cut in minutes." }
    ],
    compat: "Works in Adobe Premiere, DaVinci Resolve, Final Cut Pro, CapCut",
    design_title: "Design Code",
    design_tags: ["High Contrast Monochrome", "Syncopate + Open Sans", "Industrial Minimalism"],
    btn_screenshot: "Screenshot"
  },
  ru: {
    title: "О Проекте",
    subtitle: "Интеллектуальная система автоматизации видеомонтажа",
    intro: "Инструмент, который превращает часы отсмотра исходников в секунды готового сценария. Создан для креаторов, режиссеров монтажа и контент-мейкеров.",
    prob_title: "Проблема",
    prob_list: [
      "Отсмотр 'сырого' материала занимает 80% времени.",
      "Сложно объективно выбрать лучшие моменты.",
      "Ручная синхронизация утомляет.",
      "Трудно адаптировать интервью под Reels/TikTok."
    ],
    sol_title: "Решение",
    sol_list: [
      "Мультимодальний ИИ: Gemini 2.5 Flash 'смотрит' и 'слушает'.",
      "Сценарний подход: Вы задаете цель, ИИ принимает решения.",
      "Точный хронометраж: Подгонка под жесткие рамки."
    ],
    feat_title: "Ключевые возможности",
    feat_backend: "Zero-Backend",
    feat_backend_desc: "Вся обработка в браузере. Файлы не хранятся на серверах.",
    feat_modes: "3 Режима Монтажа",
    feat_modes_desc: "1. Документальный (Факты)\n2. Художественный (Эмоции)\n3. Рекламный (Динамика)",
    feat_export: "Умный Экспорт",
    feat_export_desc: "Получайте готовый EDL, субтитры (SRT) и монтажный план (TXT).",
    srt_title: "Workflow: Монтаж по SRT",
    srt_intro: "В _str Editor файл субтитров (.srt) — это готовая карта монтажа. ИИ оставляет только нужные фразы.",
    srt_steps: [
      { t: "Синхронизация", d: "Загрузите видео и SRT в монтажку. Положите SRT на таймлайн." },
      { t: "Нарезка", d: "Сделайте разрезы на видеодорожке ровно по границам блоков субтитров." },
      { t: "Удаление", d: "Удалите куски видео без субтитров (Ripple Delete)." },
      { t: "Финал", d: "Сдвиньте клипы. Черновой монтаж готов." }
    ],
    compat: "Работает в Adobe Premiere, DaVinci Resolve, Final Cut Pro, CapCut",
    design_title: "Design Code",
    design_tags: ["High Contrast Monochrome", "Syncopate + Open Sans", "Industrial Minimalism"],
    btn_screenshot: "Скриншот"
  },
  uk: {
    title: "Про Проект",
    subtitle: "Інтелектуальна система автоматизації відеомонтажу",
    intro: "Інструмент, що перетворює години перегляду матеріалу на секунди готового сценарію.",
    prob_title: "Проблема",
    prob_list: [
      "Перегляд 'сирого' матеріалу займає 80% часу.",
      "Важко об'єктивно вибрати кращі моменти.",
      "Ручна синхронізація втомлює.",
      "Важко адаптувати інтерв'ю під Reels/TikTok."
    ],
    sol_title: "Рішення",
    sol_list: [
      "Мультимодальний ШІ: Gemini 2.5 Flash 'дивиться' і 'слухає'.",
      "Сценарний підхід: Ви задаєте ціль, ШІ приймає рішення.",
      "Точний хронометраж: Підгонка під жорсткі рамки."
    ],
    feat_title: "Ключові можливості",
    feat_backend: "Zero-Backend",
    feat_backend_desc: "Вся обробка в браузері. Файли не зберігаються на серверах.",
    feat_modes: "3 Режими Монтажу",
    feat_modes_desc: "1. Документальний (Факти)\n2. Художній (Емоції)\n3. Рекламний (Динаміка)",
    feat_export: "Розумний Експорт",
    feat_export_desc: "Отримуйте готовий EDL, субтитри (SRT) та план (TXT).",
    srt_title: "Workflow: Монтаж по SRT",
    srt_intro: "У _str Editor файл субтитрів (.srt) — це готова карта монтажу.",
    srt_steps: [
      { t: "Синхронізація", d: "Завантажте відео та SRT. Покладіть SRT на таймлайн." },
      { t: "Нарізка", d: "Зробіть розрізи на відео доріжці по межах субтитрів." },
      { t: "Видалення", d: "Видаліть шматки відео без субтитрів (Ripple Delete)." },
      { t: "Фінал", d: "Зсуньте кліпи. Чорновий монтаж готовий." }
    ],
    compat: "Працює в Adobe Premiere, DaVinci Resolve, Final Cut Pro, CapCut",
    design_title: "Design Code",
    design_tags: ["High Contrast Monochrome", "Syncopate + Open Sans", "Industrial Minimalism"],
    btn_screenshot: "Скріншот"
  },
  fr: {
    title: "À propos",
    subtitle: "Système intelligent d'automatisation de montage vidéo",
    intro: "Un outil qui transforme des heures de visionnage en secondes de scénario prêt à l'emploi.",
    prob_title: "Le Problème",
    prob_list: [
      "Le visionnage des rushes prend 80% du temps.",
      "Difficile de choisir objectivement les 'meilleurs' moments.",
      "La synchro manuelle est fatigante.",
      "Difficile d'adapter les interviews pour Reels/TikTok."
    ],
    sol_title: "La Solution",
    sol_list: [
      "IA Multimodale: Gemini 2.5 voit et entend.",
      "Approche Scénario: Vous définissez le but, l'IA décide.",
      "Timing Précis: Adaptation aux limites strictes."
    ],
    feat_title: "Fonctionnalités Clés",
    feat_backend: "Zéro-Backend",
    feat_backend_desc: "Traitement dans le navigateur. Confidentialité maximale.",
    feat_modes: "3 Modes de Montage",
    feat_modes_desc: "1. Documentaire (Faits)\n2. Artistique (Émotions)\n3. Publicité (Dynamique)",
    feat_export: "Export Intelligent",
    feat_export_desc: "Obtenez EDL, sous-titres SRT et plan TXT.",
    srt_title: "Workflow: Montage via SRT",
    srt_intro: "Dans _str Editor, le fichier .srt est une carte de montage. L'IA ne garde que l'essentiel.",
    srt_steps: [
      { t: "Synchro", d: "Chargez vidéo et SRT. Placez le SRT sur la timeline." },
      { t: "Coupe", d: "Coupez la vidéo aux limites des sous-titres." },
      { t: "Suppression", d: "Supprimez les parties sans sous-titres (Ripple Delete)." },
      { t: "Final", d: "Rassemblez les clips. Votre ours est prêt." }
    ],
    compat: "Fonctionne avec Adobe Premiere, DaVinci Resolve, Final Cut Pro",
    design_title: "Design Code",
    design_tags: ["High Contrast Monochrome", "Syncopate + Open Sans", "Industrial Minimalism"],
    btn_screenshot: "Capture"
  },
  de: {
    title: "Über das Projekt",
    subtitle: "Intelligentes Video-Editing-Automatisierungssystem",
    intro: "Ein Werkzeug, das Stunden an Rohmaterial in Sekunden in ein fertiges Szenario verwandelt.",
    prob_title: "Das Problem",
    prob_list: [
      "Sichten von Rohmaterial nimmt 80% der Zeit ein.",
      "Schwierig, objektiv die 'besten' Momente zu wählen.",
      "Manuelle Synchronisation ist ermüdend.",
      "Schwierig, Interviews für Reels/TikTok anzupassen."
    ],
    sol_title: "Die Lösung",
    sol_list: [
      "Multimodale KI: Gemini 2.5 sieht und hört.",
      "Szenario-Ansatz: Sie definieren das Ziel, die KI entscheidet.",
      "Präzises Timing: Einhaltung strikter Zeitvorgaben."
    ],
    feat_title: "Hauptfunktionen",
    feat_backend: "Zero-Backend",
    feat_backend_desc: "Verarbeitung im Browser. Maximale Privatsphäre.",
    feat_modes: "3 Schnitt-Modi",
    feat_modes_desc: "1. Dokumentarisch (Fakten)\n2. Künstlerisch (Emotionen)\n3. Werbung (Dynamik)",
    feat_export: "Smart Export",
    feat_export_desc: "Erhalten Sie EDL, SRT-Untertitel und TXT-Plan.",
    srt_title: "Workflow: Schnitt mit SRT",
    srt_intro: "In _str Editor ist die .srt-Datei eine Schnittkarte.",
    srt_steps: [
      { t: "Sync", d: "Video und SRT laden. SRT auf Timeline platzieren." },
      { t: "Schnitt", d: "Video genau an den Untertitelgrenzen schneiden." },
      { t: "Löschen", d: "Videoteile ohne Untertitel löschen (Ripple Delete)." },
      { t: "Final", d: "Clips zusammenfügen. Der Rohschnitt ist fertig." }
    ],
    compat: "Funktioniert mit Adobe Premiere, DaVinci Resolve, Final Cut Pro",
    design_title: "Design Code",
    design_tags: ["High Contrast Monochrome", "Syncopate + Open Sans", "Industrial Minimalism"],
    btn_screenshot: "Bildschirmfoto"
  },
  es: {
    title: "Sobre el Proyecto",
    subtitle: "Sistema Inteligente de Automatización de Edición de Video",
    intro: "Una herramienta que convierte horas de material en bruto en segundos de un escenario listo.",
    prob_title: "El Problema",
    prob_list: [
      "Revisar material bruto toma el 80% del tiempo.",
      "Difícil elegir objetivamente los 'mejores' momentos.",
      "Sincronización manual es agotadora.",
      "Difícil adaptar entrevistas para Reels/TikTok."
    ],
    sol_title: "La Solución",
    sol_list: [
      "IA Multimodal: Gemini 2.5 ve y escucha.",
      "Enfoque de Escenario: Defines el objetivo, la IA decide.",
      "Tiempo Preciso: Ajuste a límites estrictos."
    ],
    feat_title: "Características Clave",
    feat_backend: "Zero-Backend",
    feat_backend_desc: "Todo el procesamiento en el navegador.",
    feat_modes: "3 Modos de Edición",
    feat_modes_desc: "1. Documental (Hechos)\n2. Artístico (Emociones)\n3. Publicidad (Dinámico)",
    feat_export: "Exportación Inteligente",
    feat_export_desc: "Obtén EDL, subtítulos SRT y plan TXT.",
    srt_title: "Flujo de trabajo: Edición vía SRT",
    srt_intro: "En _str Editor, el archivo .srt es un mapa de edición.",
    srt_steps: [
      { t: "Sincronización", d: "Carga video y SRT. Coloca SRT en la línea de tiempo." },
      { t: "Corte", d: "Corta el video en los límites de los subtítulos." },
      { t: "Eliminación", d: "Elimina partes sin subtítulos (Ripple Delete)." },
      { t: "Final", d: "Une los clips. Tu primer corte está listo." }
    ],
    compat: "Funciona en Adobe Premiere, DaVinci Resolve, Final Cut Pro",
    design_title: "Design Code",
    design_tags: ["High Contrast Monochrome", "Syncopate + Open Sans", "Industrial Minimalism"],
    btn_screenshot: "Captura"
  },
  it: {
    title: "Sul Progetto",
    subtitle: "Sistema Intelligente di Automazione Video Editing",
    intro: "Uno strumento che trasforma ore di girato in secondi di scenario pronto.",
    prob_title: "Il Problema",
    prob_list: [
      "Visionare il girato richiede l'80% del tempo.",
      "Difficile scegliere oggettivamente i momenti 'migliori'.",
      "La sincronizzazione manuale è stancante.",
      "Difficile adattare interviste per Reels/TikTok."
    ],
    sol_title: "La Soluzione",
    sol_list: [
      "IA Multimodal: Gemini 2.5 vede e sente.",
      "Approccio Scenario: Tu definisci l'obiettivo, l'IA decide.",
      "Timing Preciso: Rispetto di limiti rigorosi."
    ],
    feat_title: "Caratteristiche Chiave",
    feat_backend: "Zero-Backend",
    feat_backend_desc: "Tutto il processo nel browser.",
    feat_modes: "3 Modalità di Editing",
    feat_modes_desc: "1. Documentario (Fatti)\n2. Artistico (Emozioni)\n3. Pubblicità (Dinamico)",
    feat_export: "Export Intelligente",
    feat_export_desc: "Ottieni EDL, sottotitoli SRT e piano TXT.",
    srt_title: "Workflow: Editing via SRT",
    srt_intro: "In _str Editor, il file .srt è una mappa di montaggio.",
    srt_steps: [
      { t: "Sync", d: "Carica video e SRT. Metti SRT sulla timeline." },
      { t: "Taglio", d: "Taglia il video ai confini dei sottotitoli." },
      { t: "Eliminazione", d: "Elimina parti senza sottotitoli (Ripple Delete)." },
      { t: "Finale", d: "Unisci le clip. Il tuo rough cut è pronto." }
    ],
    compat: "Funziona con Adobe Premiere, DaVinci Resolve, Final Cut Pro",
    design_title: "Design Code",
    design_tags: ["High Contrast Monochrome", "Syncopate + Open Sans", "Industrial Minimalism"],
    btn_screenshot: "Screenshot"
  },
  pt: {
    title: "Sobre o Projeto",
    subtitle: "Sistema Inteligente de Automação de Edição de Vídeo",
    intro: "Uma ferramenta que transforma horas de filmagem bruta em segundos de cenário pronto.",
    prob_title: "O Problema",
    prob_list: [
      "Revisar filmagem bruta leva 80% do tempo.",
      "Difícil escolher objetivamente os 'melhores' momentos.",
      "Sincronização manual é cansativa.",
      "Difícil adaptar entrevistas para Reels/TikTok."
    ],
    sol_title: "A Solução",
    sol_list: [
      "IA Multimodal: Gemini 2.5 vê e ouve.",
      "Abordagem de Cenário: Você define o objetivo, a IA decide.",
      "Timing Preciso: Ajuste a limites rígidos."
    ],
    feat_title: "Recursos Principais",
    feat_backend: "Zero-Backend",
    feat_backend_desc: "Todo o processamento no navegador.",
    feat_modes: "3 Modos de Edição",
    feat_modes_desc: "1. Documentário (Fatos)\n2. Artístico (Emoções)\n3. Publicidade (Dinâmico)",
    feat_export: "Exportação Inteligente",
    feat_export_desc: "Obtenha EDL, legendas SRT e plano TXT.",
    srt_title: "Workflow: Edição via SRT",
    srt_intro: "No _str Editor, o arquivo .srt é um mapa de edição.",
    srt_steps: [
      { t: "Sincronização", d: "Carregue vídeo e SRT. Coloque SRT na timeline." },
      { t: "Corte", d: "Corte o vídeo nos limites das legendas." },
      { t: "Exclusão", d: "Exclua partes sem legendas (Ripple Delete)." },
      { t: "Final", d: "Junte os clipes. Seu primeiro corte está pronto." }
    ],
    compat: "Funciona no Adobe Premiere, DaVinci Resolve, Final Cut Pro",
    design_title: "Design Code",
    design_tags: ["High Contrast Monochrome", "Syncopate + Open Sans", "Industrial Minimalism"],
    btn_screenshot: "Captura de tela"
  }
};

const PresentationModal: React.FC<PresentationModalProps> = ({ onClose, lang, theme }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const slideRef = useRef<HTMLDivElement>(null);
  const modalContainerRef = useRef<HTMLDivElement>(null); // Ref for the entire modal
  const t = PRESENTATION_TRANSLATIONS[lang] || PRESENTATION_TRANSLATIONS['en'];
  const totalSlides = 5;

  const handleNext = () => {
    setCurrentSlide(prev => (prev < totalSlides - 1 ? prev + 1 : prev));
  };

  const handlePrev = () => {
    setCurrentSlide(prev => (prev > 0 ? prev - 1 : prev));
  };

  const handleScreenshot = async () => {
    if (!modalContainerRef.current) return;
    
    // @ts-ignore
    if (!window.html2canvas) {
        console.error("html2canvas not loaded");
        return;
    }

    try {
        // @ts-ignore
        const canvas = await window.html2canvas(modalContainerRef.current, {
            scale: 3, 
            backgroundColor: null, // Let html2canvas capture the actual browser background (WYSIWYG)
            useCORS: true,
            logging: false,
            ignoreElements: (element: Element) => {
               return element.classList.contains('modal-control-btn');
            }
        });

        const image = canvas.toDataURL("image/jpeg", 1.0);
        const link = document.createElement('a');
        link.download = `str-editor-slide-${currentSlide + 1}.jpg`;
        link.href = image;
        link.click();
    } catch (err) {
        console.error("Screenshot failed", err);
    }
  };

  // Helper to render a specific slide content
  const renderSlideContent = (index: number) => {
    switch (index) {
      case 0:
        return (
            <div className="flex flex-col items-center justify-center text-center space-y-8 w-full max-w-3xl h-full p-8">
               <h1 className="text-4xl md:text-7xl font-syncopate font-bold leading-none text-black dark:text-white mb-8">
                 _STR EDITOR
               </h1>
               <div className="w-32 h-2 bg-black dark:bg-white mx-auto"></div>
               <p className="text-xl md:text-3xl font-mono text-black dark:text-white">
                 {t.subtitle}
               </p>
               <p className="text-lg md:text-xl text-neutral-600 dark:text-neutral-300 pt-8">
                 {t.intro}
               </p>
            </div>
        );
      case 1:
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 w-full h-full items-center">
              <div className="border-4 border-black dark:border-white p-8 flex flex-col justify-center bg-neutral-50 dark:bg-neutral-900 h-full">
                <h3 className="text-3xl font-bold uppercase mb-8 border-l-8 border-black dark:border-white pl-4 text-black dark:text-white">{t.prob_title}</h3>
                <ul className="space-y-6">
                  {t.prob_list.map((item, i) => (
                    <li key={i} className="flex gap-4 items-start text-lg font-medium text-black dark:text-white">
                      <span className="text-red-500 font-bold text-xl">✕</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border-4 border-black dark:border-white p-8 flex flex-col justify-center bg-black text-white dark:bg-white dark:text-black h-full">
                <h3 className="text-3xl font-bold uppercase mb-8 border-l-8 border-white dark:border-black pl-4">{t.sol_title}</h3>
                <ul className="space-y-6">
                  {t.sol_list.map((item, i) => (
                    <li key={i} className="flex gap-4 items-start text-lg font-medium">
                      <span className="text-green-500 font-bold text-xl">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
        );
      case 2:
        return (
             <div className="w-full h-full flex flex-col justify-center items-center p-8">
                <h3 className="text-4xl font-syncopate font-bold text-center mb-16 text-black dark:text-white">{t.feat_title}</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
                    <div className="p-8 border-2 border-black dark:border-white hover:translate-y-[-10px] transition-transform duration-300">
                        <Cpu className="w-16 h-16 mb-6 text-black dark:text-white" />
                        <h4 className="text-xl font-bold uppercase mb-4 text-black dark:text-white">{t.feat_backend}</h4>
                        <p className="text-black dark:text-white opacity-80">{t.feat_backend_desc}</p>
                    </div>
                    <div className="p-8 border-2 border-black dark:border-white hover:translate-y-[-10px] transition-transform duration-300">
                        <Layers className="w-16 h-16 mb-6 text-black dark:text-white" />
                        <h4 className="text-xl font-bold uppercase mb-4 text-black dark:text-white">{t.feat_modes}</h4>
                        <p className="text-black dark:text-white opacity-80 whitespace-pre-line">{t.feat_modes_desc}</p>
                    </div>
                    <div className="p-8 border-2 border-black dark:border-white hover:translate-y-[-10px] transition-transform duration-300">
                        <Zap className="w-16 h-16 mb-6 text-black dark:text-white" />
                        <h4 className="text-xl font-bold uppercase mb-4 text-black dark:text-white">{t.feat_export}</h4>
                        <p className="text-black dark:text-white opacity-80">{t.feat_export_desc}</p>
                    </div>
                </div>
             </div>
        );
      case 3:
        return (
             <div className="w-full h-full flex flex-col justify-center items-center max-w-4xl p-8">
                 <div className="flex items-center gap-6 mb-12 w-full justify-center">
                    <Scissors className="w-12 h-12 text-black dark:text-white" />
                    <div>
                        <h3 className="text-3xl font-bold uppercase text-black dark:text-white">{t.srt_title}</h3>
                        <p className="text-lg text-neutral-500 dark:text-neutral-400 font-mono mt-2">{t.srt_intro}</p>
                    </div>
                 </div>
                 
                 <div className="space-y-6 w-full">
                    {t.srt_steps.map((step: any, i: number) => (
                        <div key={i} className="flex items-start gap-6 p-4 border-b border-neutral-200 dark:border-neutral-800 last:border-0">
                            <span className="flex-shrink-0 w-10 h-10 bg-black text-white dark:bg-white dark:text-black font-bold flex items-center justify-center rounded-full text-lg">
                                {i + 1}
                            </span>
                            <div>
                                <h4 className="text-xl font-bold uppercase mb-1 text-black dark:text-white">{step.t}</h4>
                                <p className="text-lg text-neutral-700 dark:text-neutral-300">{step.d}</p>
                            </div>
                        </div>
                    ))}
                 </div>
             </div>
        );
      case 4:
        return (
             <div className="w-full h-full flex flex-col justify-center items-center text-center p-8">
                 <div className="inline-block p-12 border-8 border-double border-black dark:border-white">
                    <h4 className="text-2xl font-bold uppercase tracking-[0.3em] mb-12 text-black dark:text-white">{t.design_title}</h4>
                    <div className="flex flex-col gap-6 text-xl font-mono text-black dark:text-white">
                        {t.design_tags.map((tag: string, i: number) => (
                             <span key={i} className="border-b-2 border-black dark:border-white pb-2">{tag}</span>
                        ))}
                    </div>
                    <p className="mt-16 text-3xl font-bold text-black dark:text-white">#YuraRulev</p>
                 </div>
             </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-white/90 dark:bg-black/90 backdrop-blur-sm animate-fade-in">
      <div ref={modalContainerRef} className="bg-white dark:bg-black w-full max-w-5xl h-[80vh] flex flex-col border-4 border-black dark:border-white shadow-[16px_16px_0px_rgba(0,0,0,1)] dark:shadow-[16px_16px_0px_rgba(255,255,255,1)] relative">
        
        {/* Header */}
        <div className="flex-shrink-0 bg-white dark:bg-black border-b-4 border-black dark:border-white p-6 flex justify-between items-center z-10">
          <h2 className="text-xl md:text-2xl font-syncopate font-bold text-black dark:text-white uppercase">
            {t.title}
          </h2>
          <div className="flex gap-4">
             <button
                onClick={handleScreenshot}
                className="modal-control-btn p-2 border-2 border-black dark:border-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
                title={t.btn_screenshot}
             >
                <Camera className="w-5 h-5" />
             </button>
             <button 
               onClick={onClose}
               className="modal-control-btn p-2 border-2 border-black dark:border-white hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors"
             >
               <X className="w-6 h-6 md:w-8 md:h-8" />
             </button>
          </div>
        </div>

        {/* Viewport for User */}
        <div ref={slideRef} className="flex-grow overflow-y-auto flex flex-col justify-center items-center text-black dark:text-white bg-white dark:bg-black relative">
            <div className="w-full h-full flex flex-col items-center justify-center animate-fade-in">
               {renderSlideContent(currentSlide)}
            </div>
        </div>

        {/* Footer Navigation */}
        <div className="flex-shrink-0 bg-neutral-100 dark:bg-neutral-900 border-t-4 border-black dark:border-white p-6 flex justify-between items-center">
             <button 
               onClick={handlePrev}
               disabled={currentSlide === 0}
               className={`flex items-center gap-2 font-bold uppercase tracking-widest ${currentSlide === 0 ? 'opacity-30' : 'hover:opacity-70'} text-black dark:text-white`}
             >
                <ChevronLeft /> PREV
             </button>

             <div className="flex gap-2">
                {Array.from({ length: totalSlides }).map((_, i) => (
                    <div 
                      key={i} 
                      onClick={() => setCurrentSlide(i)}
                      className={`w-3 h-3 cursor-pointer ${currentSlide === i ? 'bg-black dark:bg-white' : 'bg-neutral-400 dark:bg-neutral-600'} transition-colors`}
                    />
                ))}
             </div>

             <button 
               onClick={handleNext}
               disabled={currentSlide === totalSlides - 1}
               className={`flex items-center gap-2 font-bold uppercase tracking-widest ${currentSlide === totalSlides - 1 ? 'opacity-30' : 'hover:opacity-70'} text-black dark:text-white`}
             >
                NEXT <ChevronRight />
             </button>
        </div>

      </div>
    </div>
  );
};

export default PresentationModal;
