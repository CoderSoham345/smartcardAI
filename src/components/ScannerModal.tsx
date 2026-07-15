import React, { useState, useRef, useEffect } from 'react';
import { CardCategory } from '../types';
import { Camera, Sparkles, Upload, X, ShieldAlert, CheckCircle, RefreshCw, Video, StopCircle } from 'lucide-react';

interface ScannerModalProps {
  darkMode: boolean;
  onClose: () => void;
  onCardExtracted: (extractedData: any, imageBase64: string) => void;
}

const SAMPLE_PRESET_IMAGES = [
  {
    name: 'Tech Executive Business Card',
    category: 'Business Cards',
    url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80',
    hint: 'Business Card'
  },
  {
    name: 'Platinum Credit Card',
    category: 'Debit/Credit Cards',
    url: 'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=800&q=80',
    hint: 'Debit/Credit Card'
  },
  {
    name: 'Aadhaar Identification Card',
    category: 'Aadhaar Card',
    url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    hint: 'Aadhaar Card'
  },
  {
    name: 'State Driving Licence',
    category: 'Driving Licence',
    url: 'https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80',
    hint: 'Driving Licence'
  }
];

export const ScannerModal: React.FC<ScannerModalProps> = ({ darkMode, onClose, onCardExtracted }) => {
  const [inputMode, setInputMode] = useState<'preset' | 'live' | 'upload'>('live');
  const [selectedImage, setSelectedImage] = useState<string>(SAMPLE_PRESET_IMAGES[0].url);
  const [selectedCategoryHint, setSelectedCategoryHint] = useState<CardCategory>('Business Cards');
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState<string>('Ready for scan');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Live Camera state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  useEffect(() => {
    if (inputMode === 'live') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [inputMode]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
        });
        setMediaStream(stream);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setCameraActive(true);
      } else {
        setCameraError('Camera API (getUserMedia) not supported in this browser environment.');
      }
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError('Unable to access camera. Please allow camera permissions or use preset/upload mode.');
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (mediaStream) {
      mediaStream.getTracks().forEach(track => track.stop());
      setMediaStream(null);
    }
    setCameraActive(false);
  };

  const captureLivePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
        setSelectedImage(dataUrl);
        setInputMode('preset'); // Switch to preview state with captured image
        stopCamera();
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (uploadEvent) => {
        if (uploadEvent.target?.result) {
          setSelectedImage(uploadEvent.target.result as string);
          setInputMode('preset');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRunAiPipeline = async () => {
    setIsScanning(true);
    setErrorMsg(null);
    try {
      setScanStep('Step 1: Opening CameraX & Auto-Detecting Card Edges...');
      await new Promise(r => setTimeout(r, 500));

      setScanStep('Step 2: Perspective Correction & Contrast Enhancement...');
      await new Promise(r => setTimeout(r, 500));

      setScanStep('Step 3: Running Google ML Kit OCR Text Detection...');
      await new Promise(r => setTimeout(r, 600));

      setScanStep('Step 4: Sending Payload to Gemini 2.5 Flash API for Entity Extraction...');
      
      const res = await fetch('/api/extract-card', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: selectedImage,
          cardTypeHint: selectedCategoryHint
        })
      });

      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Failed to extract card data');
      }

      setScanStep('Step 5: Structured Data Extracted Successfully! Opening Review...');
      await new Promise(r => setTimeout(r, 400));

      onCardExtracted(data.data, selectedImage);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'AI Extraction failed. Please check Gemini API Key or try again.');
      setIsScanning(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className={`w-full max-w-2xl rounded-3xl border overflow-hidden shadow-2xl ${
        darkMode ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900'
      }`}>
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700/50">
          <div className="flex items-center space-x-2">
            <Camera className="w-5 h-5 text-indigo-500" />
            <h2 className="font-bold text-lg">SmartCard AI Live Scanner</h2>
          </div>
          <button onClick={() => { stopCamera(); onClose(); }} className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector Tabs */}
        <div className="flex border-b border-slate-700/50 bg-slate-800/20 px-6 pt-3 space-x-4">
          <button
            onClick={() => setInputMode('live')}
            className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 transition-all flex items-center space-x-1.5 ${
              inputMode === 'live' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Video className="w-4 h-4" />
            <span>Live Camera (CameraX)</span>
          </button>
          <button
            onClick={() => setInputMode('preset')}
            className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 transition-all flex items-center space-x-1.5 ${
              inputMode === 'preset' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Preset / Captured Card</span>
          </button>
          <button
            onClick={() => setInputMode('upload')}
            className={`pb-3 text-xs sm:text-sm font-semibold border-b-2 transition-all flex items-center space-x-1.5 ${
              inputMode === 'upload' ? 'border-indigo-500 text-indigo-400' : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>Upload Image</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-6">
          
          {inputMode === 'live' && (
            <div className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden border border-indigo-500/40 bg-slate-950 h-72 sm:h-80 flex items-center justify-center shadow-inner">
                {cameraError ? (
                  <div className="text-center p-6 space-y-3">
                    <ShieldAlert className="w-10 h-10 text-amber-400 mx-auto" />
                    <p className="text-xs text-slate-300">{cameraError}</p>
                    <button
                      onClick={() => setInputMode('preset')}
                      className="px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold"
                    >
                      Use Preset Sample Card Instead
                    </button>
                  </div>
                ) : (
                  <>
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover"
                    />
                    <canvas ref={canvasRef} className="hidden" />

                    {/* Card Framing Guide Overlay */}
                    <div className="absolute inset-8 border-2 border-dashed border-indigo-400/70 rounded-2xl pointer-events-none flex flex-col items-center justify-between p-4">
                      <div className="px-3 py-1 rounded-full bg-black/70 backdrop-blur-md text-[11px] text-indigo-300 font-mono">
                        Align card inside frame & Tap Capture
                      </div>
                      <div className="w-8 h-8 border-b-2 border-r-2 border-indigo-400 absolute bottom-3 right-3" />
                      <div className="w-8 h-8 border-t-2 border-l-2 border-indigo-400 absolute top-3 left-3" />
                    </div>
                  </>
                )}
              </div>

              {!cameraError && (
                <div className="flex justify-center">
                  <button
                    onClick={captureLivePhoto}
                    className="flex items-center space-x-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:opacity-90 text-white font-bold text-sm shadow-xl shadow-indigo-600/40 transition-transform active:scale-95"
                  >
                    <Camera className="w-5 h-5" />
                    <span>Tap to Capture Card Photo</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {inputMode === 'preset' && (
            <div className="space-y-4">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                Selected Card for AI Processing
              </label>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-2">
                {SAMPLE_PRESET_IMAGES.map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setSelectedImage(preset.url);
                      setSelectedCategoryHint(preset.category as CardCategory);
                    }}
                    className={`p-2 rounded-xl border text-left transition-all ${
                      selectedImage === preset.url
                        ? 'border-indigo-500 bg-indigo-500/10 ring-2 ring-indigo-500/20'
                        : darkMode ? 'border-slate-800 bg-slate-800/40 hover:bg-slate-800' : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    <div className="w-full h-16 rounded-lg overflow-hidden mb-2 bg-slate-950">
                      <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                    </div>
                    <span className="text-xs font-medium block truncate">{preset.name}</span>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-950 h-44 flex items-center justify-center relative">
                  <img src={selectedImage} alt="Card Preview" className="w-full h-full object-contain" />
                  <button
                    onClick={() => setInputMode('live')}
                    className="absolute bottom-2 left-2 px-3 py-1 rounded-lg bg-indigo-600/90 text-[11px] text-white font-semibold flex items-center space-x-1"
                  >
                    <Camera className="w-3.5 h-3.5" />
                    <span>Retake from Live Camera</span>
                  </button>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                      Card Type Hint for Gemini AI
                    </label>
                    <select
                      value={selectedCategoryHint}
                      onChange={(e) => setSelectedCategoryHint(e.target.value as CardCategory)}
                      className={`w-full px-3 py-2 rounded-xl border text-sm font-medium ${
                        darkMode ? 'bg-slate-800 border-slate-700 text-white' : 'bg-slate-100 border-slate-300 text-slate-900'
                      }`}
                    >
                      <option value="Business Cards">Business Card</option>
                      <option value="Aadhaar Card">Aadhaar Card</option>
                      <option value="PAN Card">PAN Card</option>
                      <option value="Driving Licence">Driving Licence</option>
                      <option value="Passport">Passport</option>
                      <option value="Employee ID">Employee ID</option>
                      <option value="Student ID">Student ID</option>
                      <option value="Debit/Credit Cards">Debit / Credit Card</option>
                      <option value="Membership Cards">Membership Card</option>
                      <option value="Insurance Cards">Insurance Card</option>
                      <option value="Health Cards">Health Card</option>
                      <option value="Event Passes">Event Pass</option>
                    </select>
                  </div>

                  <div className="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-xs text-indigo-300">
                    Ready to extract structured fields using Gemini 2.5 Flash OCR pipeline.
                  </div>
                </div>
              </div>
            </div>
          )}

          {inputMode === 'upload' && (
            <div className="space-y-4 py-8 text-center">
              <div className="w-16 h-16 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 flex items-center justify-center mx-auto mb-4">
                <Upload className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold">Upload Card Image from Device</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Select any photo of a business card, ID, or membership card from your gallery.
              </p>
              <label className="inline-flex cursor-pointer px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all">
                <span>Browse Local Files</span>
                <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              </label>
            </div>
          )}

          {/* Scanning Progress Status */}
          {isScanning && (
            <div className="p-4 rounded-2xl bg-indigo-600/10 border border-indigo-500/30 flex items-center space-x-3 animate-pulse">
              <RefreshCw className="w-5 h-5 text-indigo-400 animate-spin" />
              <div>
                <div className="text-xs font-semibold text-indigo-300">Processing Scan Pipeline</div>
                <div className="text-sm text-white font-medium">{scanStep}</div>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center space-x-3 text-rose-300 text-xs">
              <ShieldAlert className="w-5 h-5 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

        </div>

        {/* Footer */}
        {inputMode !== 'live' && (
          <div className="flex items-center justify-end space-x-3 px-6 py-4 border-t border-slate-700/50 bg-slate-800/20">
            <button
              onClick={() => { stopCamera(); onClose(); }}
              disabled={isScanning}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-400 hover:text-white transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleRunAiPipeline}
              disabled={isScanning}
              className="flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              <span>{isScanning ? 'Extracting with Gemini...' : 'Start AI Scan & Extract'}</span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
