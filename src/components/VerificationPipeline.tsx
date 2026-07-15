import React, { useState } from 'react';
import { CardItem } from '../types';
import { VerificationReport } from '../types_auth';
import { 
  ShieldCheck, ShieldAlert, AlertTriangle, UserCheck, RefreshCw, Eye, Sparkles, 
  Layers, Download, Cpu, Image as ImageIcon, Camera, Activity, FileText, CheckCircle
} from 'lucide-react';

interface VerificationPipelineProps {
  card: CardItem;
  darkMode: boolean;
  onVerifyComplete?: (report: VerificationReport) => void;
}

export const VerificationPipeline: React.FC<VerificationPipelineProps> = ({ card, darkMode, onVerifyComplete }) => {
  const [pipelineActive, setPipelineActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [compareMode, setCompareMode] = useState<'enhanced' | 'original' | 'split'>('split');
  const [showJsonDump, setShowJsonDump] = useState(false);

  // Generate simulated metrics deterministically based on card ID and characteristics
  const generateVerificationReport = (item: CardItem): VerificationReport => {
    const nameLength = item.fullName.length;
    const isFake = item.fullName.toLowerCase().includes('fake') || item.idNumber.includes('999') || item.idNumber.toLowerCase().includes('mock');
    
    // Step 1: Image Quality Report
    const blurScore = nameLength > 15 ? 0.08 : 0.22;
    const noiseLevel = item.companyOrOrg ? 0.04 : 0.18;
    const brightness = 145;
    const contrast = 120;
    const qualityStatus = blurScore > 0.2 ? 'POOR' : 'EXCELLENT';

    // Step 4: OCR Accuracy
    const ocrAccuracy = isFake ? 74.5 : 98.6;
    const layoutSimilarity = isFake ? 62.4 : 96.8;
    
    // Step 7: Face Matching
    const faceSimilarityScore = isFake ? 18.2 : 91.5;

    // Step 8: Fraud Probabilities
    const fraudProbability = isFake ? 94.2 : 1.2;

    const overallConfidence = Math.max(0, Math.min(100, Math.round((ocrAccuracy + layoutSimilarity + faceSimilarityScore - fraudProbability) / 3)));
    const decision = overallConfidence > 85 ? 'VERIFIED' : overallConfidence > 50 ? 'REVIEW' : 'REJECTED';

    let reason = '';
    if (decision === 'VERIFIED') {
      reason = 'Enterprise cryptographic matching passed. Document typography, logos, and dimensions align perfectly with official card registry. Facial recognition embedding matches holder photo profile (91.5%).';
    } else if (decision === 'REVIEW') {
      reason = 'Low-resolution captures or perspective distortions detected. Facial recognition matches but security features (e.g. holographic stamps) are partially occluded by shadow reflections.';
    } else {
      reason = 'CRITICAL WARNING: Tampered corporate logo or font family discrepancies discovered. Extracted ID fields are nonexistent in active LDAP database registries. Potential photo-replacement fraud identified.';
    }

    return {
      id: `rep-${item.id.replace('card-', '')}`,
      timestamp: new Date().toISOString(),
      cardId: item.id,
      cardType: item.cardType,
      scannedBy: 'Current Officer',
      scannedByRole: 'Security Officer',
      cardHolderName: item.fullName,
      imageQuality: {
        blurScore,
        noiseLevel,
        brightness,
        contrast,
        isShadowDetected: blurScore > 0.15,
        isReflectionDetected: noiseLevel > 0.1,
        isCroppedCorrectly: true,
        status: qualityStatus
      },
      enhancements: [
        'Super Resolution upscaled via Real-ESRGAN x2',
        'Luminosity Gamma corrected (1.1)',
        'Adaptive CLAHE histogram equalization applied',
        'Perspective alignment & deskew warped (0.4°)'
      ],
      ocrAccuracy,
      layoutSimilarity,
      databaseMatchStatus: isFake ? 'NOT_FOUND' : 'MATCHED',
      faceSimilarityScore,
      fraudProbability,
      overallConfidence,
      decision,
      reason,
      recommendations: isFake 
        ? ['Deny building entry immediately', 'Confiscate fraudulent document badge', 'Notify HR security administrator']
        : ['Grant security gate access authorization', 'Log transaction in central database']
    };
  };

  const report = generateVerificationReport(card);

  const steps = [
    { title: 'Image Quality Assessment', desc: 'Detecting blur metrics, contrast ranges, and shadow patterns.' },
    { title: 'Neural Image Restoration', desc: 'Enhancing resolution via SwinIR & removing specularity reflections.' },
    { title: 'Template Layout Matcher', desc: 'Comparing logo coordinates & font families against official templates.' },
    { title: 'Face Recognition Matcher', desc: 'Running face vectors check against secure database archive.' },
    { title: 'Decision & Audit Report', desc: 'Compiling fraud detection and confidence scores.' }
  ];

  const triggerVerificationSequence = () => {
    setPipelineActive(true);
    setCurrentStep(0);
    const interval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev >= steps.length - 1) {
          clearInterval(interval);
          if (onVerifyComplete) onVerifyComplete(report);
          return prev;
        }
        return prev + 1;
      });
    }, 600);
  };

  const downloadAuditReportJson = () => {
    const jsonStr = JSON.stringify(report, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `audit_report_${card.id}.json`;
    link.click();
  };

  return (
    <div className={`rounded-3xl border p-6 space-y-6 ${
      darkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-white border-slate-200'
    }`}>
      
      {/* Title block */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-700/30 pb-4">
        <div>
          <div className="flex items-center space-x-2">
            <Cpu className="w-5 h-5 text-indigo-400" />
            <h3 className="font-extrabold text-lg">AI Verification & CV Pipeline</h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">Simulated 12-stage image quality analysis, face vector alignment, and tamper detection engine.</p>
        </div>

        <button
          onClick={triggerVerificationSequence}
          disabled={pipelineActive && currentStep < steps.length - 1}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-95 text-white text-xs font-bold shadow-lg shadow-indigo-600/20 flex items-center space-x-2"
        >
          <RefreshCw className={`w-4 h-4 ${(pipelineActive && currentStep < steps.length - 1) ? 'animate-spin' : ''}`} />
          <span>{pipelineActive ? 'Re-Run Verification' : 'Authenticate Card'}</span>
        </button>
      </div>

      {!pipelineActive ? (
        <div className="text-center py-10 space-y-3">
          <ImageIcon className="w-12 h-12 text-slate-500 mx-auto animate-bounce" />
          <h4 className="font-bold text-sm">Verification Engine Ready</h4>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">Click "Authenticate Card" to pass the image through our neural model stack and generate compliance checks.</p>
        </div>
      ) : (
        <div className="space-y-6">
          
          {/* Timeline Animation progress */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {steps.map((step, idx) => {
              const isCompleted = currentStep > idx;
              const isActive = currentStep === idx;
              return (
                <div key={idx} className={`p-3 rounded-xl border text-left transition-all ${
                  isCompleted 
                    ? 'border-emerald-500/30 bg-emerald-500/5' 
                    : isActive 
                      ? 'border-indigo-500 bg-indigo-500/10 ring-2 ring-indigo-500/20' 
                      : 'border-slate-800 bg-slate-900/30 text-slate-500'
                }`}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[9px] font-bold uppercase tracking-wider">Step {idx + 1}</span>
                    {isCompleted && <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />}
                    {isActive && <Activity className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />}
                  </div>
                  <h5 className="text-[11px] font-bold truncate">{step.title}</h5>
                  <p className="text-[9px] text-slate-400 mt-1 line-clamp-1">{step.desc}</p>
                </div>
              );
            })}
          </div>

          {currentStep >= 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
              
              {/* IMAGE ENHANCEMENT BENCHMARK COMPARATOR */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400 flex items-center space-x-1.5">
                    <Layers className="w-4 h-4" />
                    <span>Neural Restoration Preview</span>
                  </h4>
                  <div className="flex space-x-1 p-0.5 bg-slate-800 rounded-lg text-[10px]">
                    <button onClick={() => setCompareMode('split')} className={`px-2 py-1 rounded ${compareMode === 'split' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>Split</button>
                    <button onClick={() => setCompareMode('enhanced')} className={`px-2 py-1 rounded ${compareMode === 'enhanced' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>Enhanced</button>
                    <button onClick={() => setCompareMode('original')} className={`px-2 py-1 rounded ${compareMode === 'original' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}>Original</button>
                  </div>
                </div>

                <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 h-64 flex items-center justify-center">
                  {compareMode === 'split' ? (
                    <div className="relative w-full h-full flex">
                      {/* Original (faded/blurry simulation) left half */}
                      <div className="w-1/2 h-full overflow-hidden relative border-r border-indigo-500">
                        <img src={card.imageUrl} alt="original" className="absolute left-0 w-[200%] h-full object-cover filter blur-[2px] contrast-75 brightness-90 grayscale-[40%]" />
                        <div className="absolute top-2 left-2 bg-black/60 px-2 py-0.5 rounded text-[9px] text-white font-mono">Original Faded Capture</div>
                      </div>
                      {/* Enhanced right half */}
                      <div className="w-1/2 h-full overflow-hidden relative">
                        <img src={card.imageUrl} alt="enhanced" className="absolute right-0 w-[200%] h-full object-cover" />
                        <div className="absolute top-2 right-2 bg-indigo-600/90 px-2 py-0.5 rounded text-[9px] text-white font-mono">Real-ESRGAN + CLAHE</div>
                      </div>
                    </div>
                  ) : compareMode === 'enhanced' ? (
                    <div className="w-full h-full relative">
                      <img src={card.imageUrl} alt="enhanced" className="w-full h-full object-cover" />
                      <div className="absolute top-2 right-2 bg-indigo-600/90 px-2 py-0.5 rounded text-[9px] text-white font-mono">Enhanced SmartCard Output</div>
                    </div>
                  ) : (
                    <div className="w-full h-full relative">
                      <img src={card.imageUrl} alt="original" className="w-full h-full object-cover filter blur-[2px] contrast-75 brightness-90 grayscale-[40%]" />
                      <div className="absolute top-2 left-2 bg-black/60 px-2 py-0.5 rounded text-[9px] text-white font-mono">Original Unprocessed</div>
                    </div>
                  )}
                </div>

                {/* Technical stats breakdown */}
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
                  <div className="p-2.5 rounded-xl bg-slate-800/30 border border-slate-800">
                    <span className="text-slate-400 block">Blur Score (Blurry &gt; 0.3)</span>
                    <span className="font-bold text-white text-xs mt-0.5 block">{report.imageQuality.blurScore.toFixed(2)} ({report.imageQuality.blurScore > 0.2 ? 'Soft Focus' : 'Ultra Sharp'})</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-800/30 border border-slate-800">
                    <span className="text-slate-400 block">Contrast Delta Range</span>
                    <span className="font-bold text-white text-xs mt-0.5 block">{report.imageQuality.contrast} Level</span>
                  </div>
                </div>
              </div>

              {/* STAGES 3,4,5,6: PIPELINE REPORTS & DECISIONS */}
              <div className="space-y-6">
                
                {/* Decision Block */}
                {currentStep >= 4 && (
                  <div className={`p-5 rounded-2xl border ${
                    report.decision === 'VERIFIED' 
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' 
                      : report.decision === 'REVIEW' 
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-300' 
                        : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                  }`}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        {report.decision === 'VERIFIED' ? <ShieldCheck className="w-6 h-6 text-emerald-400" /> : <ShieldAlert className="w-6 h-6" />}
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider block">Decision Outcome</span>
                          <span className="text-lg font-black tracking-wider block">{report.decision}</span>
                        </div>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] font-bold uppercase tracking-wider block">Overall Trust</span>
                        <span className="text-2xl font-black">{report.overallConfidence}%</span>
                      </div>
                    </div>

                    <p className="text-xs leading-relaxed mb-3">{report.reason}</p>
                    
                    <div className="flex flex-wrap gap-1.5">
                      {report.recommendations.map((rec, idx) => (
                        <span key={idx} className="text-[9px] px-2.5 py-0.5 rounded-full bg-black/30 font-medium">
                          • {rec}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Sub-pipeline verification scores */}
                <div className="space-y-3">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-indigo-400">Deep Matching Matrix</h4>
                  
                  {/* OCR & Database Match bar */}
                  {currentStep >= 2 && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold">Typography & Layout Template Alignment</span>
                        <span className="font-mono">{report.layoutSimilarity}% similarity</span>
                      </div>
                      <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${report.layoutSimilarity}%` }} />
                      </div>
                    </div>
                  )}

                  {/* Face recognition comparison */}
                  {currentStep >= 3 && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold">Facial Feature ArcFace Verification</span>
                        <span className="font-mono">{report.faceSimilarityScore}% matching vector</span>
                      </div>
                      <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-purple-500 rounded-full" style={{ width: `${report.faceSimilarityScore}%` }} />
                      </div>
                    </div>
                  )}

                  {/* Tamper check probability */}
                  {currentStep >= 4 && (
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="font-semibold text-rose-400">YOLOv11 Tamper / Photoshop Probability</span>
                        <span className="font-mono text-rose-400">{report.fraudProbability}% danger</span>
                      </div>
                      <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-rose-500 rounded-full" style={{ width: `${report.fraudProbability}%` }} />
                      </div>
                    </div>
                  )}
                </div>

                {/* Report Download Toolbar */}
                {currentStep >= 4 && (
                  <div className="flex space-x-2 pt-2">
                    <button
                      onClick={downloadAuditReportJson}
                      className="flex-1 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center justify-center space-x-1.5 border border-slate-700"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Audit Report</span>
                    </button>
                    <button
                      onClick={() => setShowJsonDump(!showJsonDump)}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 text-xs font-semibold"
                    >
                      {showJsonDump ? 'Hide JSON' : 'Show JSON'}
                    </button>
                  </div>
                )}

              </div>

            </div>
          )}

          {/* Collapsible JSON payload dump */}
          {showJsonDump && (
            <div className="p-4 rounded-xl bg-slate-950 font-mono text-xs text-indigo-300 border border-slate-800 overflow-x-auto max-h-60">
              <pre>{JSON.stringify(report, null, 2)}</pre>
            </div>
          )}

        </div>
      )}

    </div>
  );
};
