import React, { useState } from 'react';
import { PLANNING_SECTIONS, PlanningDocSection } from '../data/planningDocs';
import { FileText, Workflow, Cpu, FolderTree, Database, Layout, MapPin, CheckCircle, Copy, Check } from 'lucide-react';

interface PlanningPortalProps {
  darkMode: boolean;
}

export const PlanningPortal: React.FC<PlanningPortalProps> = ({ darkMode }) => {
  const [selectedSectionId, setSelectedSectionId] = useState<string>('prd');
  const [copied, setCopied] = useState(false);

  const currentSection = PLANNING_SECTIONS.find(s => s.id === selectedSectionId) || PLANNING_SECTIONS[0];

  const getIcon = (name: string) => {
    switch (name) {
      case 'FileText': return <FileText className="w-4 h-4" />;
      case 'Workflow': return <Workflow className="w-4 h-4" />;
      case 'Cpu': return <Cpu className="w-4 h-4" />;
      case 'FolderTree': return <FolderTree className="w-4 h-4" />;
      case 'Database': return <Database className="w-4 h-4" />;
      case 'Layout': return <Layout className="w-4 h-4" />;
      case 'MapPin': return <MapPin className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(currentSection.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`min-h-[calc(100vh-4rem)] ${darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header Banner */}
        <div className={`mb-8 p-6 sm:p-8 rounded-3xl border relative overflow-hidden backdrop-blur-xl ${
          darkMode ? 'bg-gradient-to-r from-indigo-950/50 via-purple-950/40 to-slate-900 border-indigo-500/20' : 'bg-gradient-to-r from-indigo-50 via-purple-50 to-white border-indigo-200'
        }`}>
          <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="max-w-3xl">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-4 border border-indigo-500/20">
              <CheckCircle className="w-3.5 h-3.5 text-indigo-400" />
              <span>Phase 1 Deliverables • Ready for Review</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-3">
              SmartCard AI Architecture & Engineering Portal
            </h1>
            <p className={`text-sm sm:text-base leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Review the complete product requirement specifications, user workflows, MVVM architecture, Room & Firestore database schemas, and development roadmap before code implementation.
            </p>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Sidebar Navigation */}
          <div className="lg:col-span-4 space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-3 mb-3">
              Planning Deliverables (1 - 7)
            </h3>
            {PLANNING_SECTIONS.map((section) => {
              const isActive = section.id === selectedSectionId;
              return (
                <button
                  key={section.id}
                  onClick={() => setSelectedSectionId(section.id)}
                  className={`w-full text-left p-4 rounded-2xl transition-all flex items-start space-x-3.5 border ${
                    isActive
                      ? darkMode
                        ? 'bg-indigo-600/20 border-indigo-500/50 text-white shadow-lg shadow-indigo-600/10'
                        : 'bg-indigo-50 border-indigo-300 text-indigo-950 shadow-md shadow-indigo-500/5'
                      : darkMode
                        ? 'bg-slate-900/60 border-slate-800/80 text-slate-300 hover:bg-slate-900 hover:border-slate-700'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className={`p-2 rounded-xl mt-0.5 ${
                    isActive 
                      ? 'bg-indigo-600 text-white' 
                      : darkMode ? 'bg-slate-800 text-slate-400' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {getIcon(section.iconName)}
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm leading-snug">{section.title}</h4>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-1">{section.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Content Pane */}
          <div className="lg:col-span-8">
            <div className={`rounded-3xl border p-6 sm:p-8 relative ${
              darkMode ? 'bg-slate-900/80 border-slate-800 text-slate-200' : 'bg-white border-slate-200 text-slate-800 shadow-xl shadow-slate-200/50'
            }`}>
              
              {/* Toolbar */}
              <div className="flex items-center justify-between pb-6 mb-6 border-b border-slate-700/50">
                <div>
                  <h2 className="text-xl sm:text-2xl font-bold">{currentSection.title}</h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-1">{currentSection.subtitle}</p>
                </div>
                <button
                  onClick={copyToClipboard}
                  className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all border ${
                    darkMode
                      ? 'bg-slate-800 hover:bg-slate-700 border-slate-700 text-slate-200'
                      : 'bg-slate-100 hover:bg-slate-200 border-slate-300 text-slate-700'
                  }`}
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Copied' : 'Copy Spec'}</span>
                </button>
              </div>

              {/* Formatted Markdown Body */}
              <div className="prose prose-invert max-w-none text-sm sm:text-base leading-relaxed space-y-4">
                {currentSection.content.split('\n\n').map((paragraph, idx) => {
                  if (paragraph.startsWith('# ')) {
                    return <h1 key={idx} className="text-2xl font-bold text-indigo-400 mt-6 mb-2">{paragraph.replace('# ', '')}</h1>;
                  }
                  if (paragraph.startsWith('## ')) {
                    return <h2 key={idx} className="text-lg font-semibold text-purple-400 mt-5 mb-2">{paragraph.replace('## ', '')}</h2>;
                  }
                  if (paragraph.startsWith('```')) {
                    return (
                      <div key={idx} className="p-4 rounded-xl bg-slate-950 font-mono text-xs text-indigo-300 overflow-x-auto border border-slate-800">
                        <pre>{paragraph.replace(/```[a-z]*/g, '').trim()}</pre>
                      </div>
                    );
                  }
                  if (paragraph.startsWith('- ')) {
                    return (
                      <ul key={idx} className="list-disc pl-5 space-y-1.5 text-slate-300">
                        {paragraph.split('\n').map((item, i) => (
                          <li key={i}>{item.replace(/^- /, '')}</li>
                        ))}
                      </ul>
                    );
                  }
                  return <p key={idx} className="text-slate-300">{paragraph}</p>;
                })}
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
