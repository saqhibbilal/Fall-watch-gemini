/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Upload, Video, AlertCircle, CheckCircle2, XCircle, Loader2, Play, RefreshCcw, ShieldCheck, Scan, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from './lib/utils';
import { analyzeVideoForFall, type FallAnalysis } from './lib/gemini';

export default function App() {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<FallAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  const validateAndSetFile = (file: File) => {
    setError(null);
    setResult(null);

    if (!file.type.startsWith('video/')) {
      setError('Please upload a valid video file (MP4, MOV, etc.).');
      return;
    }

    const video = document.createElement('video');
    video.preload = 'metadata';
    video.onloadedmetadata = () => {
      window.URL.revokeObjectURL(video.src);
      if (video.duration > 31) {
        setError('Video must be 30 seconds or shorter.');
        setVideoFile(null);
        setVideoPreview(null);
      } else {
        setVideoFile(file);
        setVideoPreview(URL.createObjectURL(file));
      }
    };
    video.src = URL.createObjectURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      validateAndSetFile(file);
    }
  };

  const handleAnalyze = async () => {
    if (!videoFile) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(videoFile);
      reader.onload = async () => {
        try {
          const base64 = (reader.result as string).split(',')[1];
          const analysis = await analyzeVideoForFall(base64, videoFile.type);
          setResult(analysis);
          setIsAnalyzing(false);
        } catch (err: any) {
          console.error(err);
          setError(err.message || 'An error occurred during analysis. Please try again.');
          setIsAnalyzing(false);
        }
      };
      reader.onerror = () => {
        setError('Failed to read video file.');
        setIsAnalyzing(false);
      };
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An error occurred during analysis. Please try again.');
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setVideoFile(null);
    setVideoPreview(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-white text-[#1F2933] font-sans selection:bg-slate-200">
      <div className="max-w-6xl mx-auto px-6 py-12 md:py-16">
        {/* Header */}
        <header className="mb-12 flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-14 h-14 rounded-full border-2 border-[#1F2933] flex items-center justify-center mb-6"
          >
            <ShieldCheck size={28} strokeWidth={1.5} />
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold tracking-tighter uppercase mb-2"
          >
            Fall-Watch
          </motion.h1>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: 40 }}
            className="h-1 bg-[#1F2933] mb-4"
          />
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-slate-500 text-base max-w-lg font-medium"
          >
            Advanced vision intelligence for accidental fall detection.
          </motion.p>
        </header>

        <main className="space-y-8">
          {/* Initial Upload State */}
          {!videoPreview && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="group cursor-pointer max-w-2xl mx-auto"
            >
              <div className="border-2 border-[#1F2933] rounded-none p-20 flex flex-col items-center justify-center transition-all duration-300 hover:bg-[#1F2933] hover:text-white">
                <Upload className="mb-6 group-hover:scale-110 transition-transform duration-300" size={48} strokeWidth={1.5} />
                <h3 className="text-2xl font-bold uppercase tracking-widest mb-2">Initialize Upload</h3>
                <p className="text-sm uppercase tracking-widest opacity-60">MP4 / MOV / AVI (Max 30s)</p>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="video/*"
                  className="hidden"
                />
              </div>
            </motion.div>
          )}

          {/* Side-by-Side Layout */}
          {videoPreview && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              {/* Left Column: Video Preview */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <div className="relative border-2 border-[#1F2933] bg-black aspect-video overflow-hidden group">
                  <video
                    src={videoPreview}
                    className={cn(
                      "w-full h-full object-contain transition-all duration-700",
                      isAnalyzing ? "scale-105 blur-sm opacity-50" : "opacity-100"
                    )}
                    controls={!isAnalyzing}
                  />
                  
                  {/* Scanning Loader Overlay */}
                  <AnimatePresence>
                    {isAnalyzing && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#1F2933]/20"
                      >
                        <motion.div
                          initial={{ top: '0%' }}
                          animate={{ top: '100%' }}
                          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                          className="absolute left-0 right-0 h-1 bg-white shadow-[0_0_20px_rgba(255,255,255,0.8)] z-20"
                        />
                        <div className="relative flex flex-col items-center gap-4">
                          <Scan className="text-white animate-pulse" size={48} strokeWidth={1} />
                          <h3 className="text-white text-sm font-bold uppercase tracking-[0.3em]">Analyzing</h3>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {!isAnalyzing && !result && (
                    <button
                      onClick={reset}
                      className="absolute top-4 right-4 p-2 bg-white text-[#1F2933] border border-[#1F2933] hover:bg-[#1F2933] hover:text-white transition-all z-20"
                    >
                      <RefreshCcw size={18} />
                    </button>
                  )}
                </div>
                
                <div className="flex justify-center">
                  {!result && (
                    <button
                      onClick={handleAnalyze}
                      disabled={isAnalyzing}
                      className={cn(
                        "w-full py-4 font-bold uppercase tracking-[0.2em] transition-all duration-300 flex items-center justify-center gap-4 border-2",
                        isAnalyzing 
                          ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed" 
                          : "bg-[#1F2933] text-white border-[#1F2933] hover:bg-white hover:text-[#1F2933]"
                      )}
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="animate-spin" size={20} />
                          Processing...
                        </>
                      ) : (
                        <>
                          <Play size={20} fill="currentColor" />
                          Run Diagnostics
                        </>
                      )}
                    </button>
                  )}
                  {result && (
                    <button
                      onClick={reset}
                      className="w-full py-4 font-bold uppercase tracking-[0.2em] text-[#1F2933] bg-white border-2 border-[#1F2933] hover:bg-[#1F2933] hover:text-white transition-all flex items-center justify-center gap-3"
                    >
                      <RefreshCcw size={20} />
                      New Session
                    </button>
                  )}
                </div>
              </motion.div>

              {/* Right Column: Report / Results */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="h-full"
              >
                <AnimatePresence mode="wait">
                  {result ? (
                    <motion.div
                      key="result"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="border-2 border-[#1F2933] p-8 bg-white h-full flex flex-col"
                    >
                      <div className="space-y-8 flex-grow">
                        <div className="flex items-center justify-between border-b-2 border-[#1F2933] pb-6">
                          <div className="space-y-2">
                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">Status</h4>
                            <div className="flex items-center gap-3">
                              <div className={cn(
                                "w-10 h-10 flex items-center justify-center border-2",
                                result.fallDetected ? "border-red-600 text-red-600" : "border-emerald-600 text-emerald-600"
                              )}>
                                {result.fallDetected ? <XCircle size={24} /> : <CheckCircle2 size={24} />}
                              </div>
                              <p className={cn(
                                "text-xl font-bold uppercase tracking-tighter",
                                result.fallDetected ? "text-red-600" : "text-emerald-600"
                              )}>
                                {result.fallDetected ? "Fall Detected" : "Clear"}
                              </p>
                            </div>
                          </div>
                          
                          <div className="text-right space-y-2">
                            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">Confidence</h4>
                            <span className="text-3xl font-bold tracking-tighter">{result.confidence}%</span>
                          </div>
                        </div>

                        <div className="space-y-4">
                          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] flex items-center gap-2">
                            <FileText size={14} />
                            Analysis Report
                          </h4>
                          <p className="text-lg text-[#1F2933] leading-relaxed font-medium italic">
                            "{result.explanation}"
                          </p>
                        </div>
                      </div>

                      <div className="mt-8 pt-6 border-t border-slate-100">
                        <div className="w-full h-1.5 bg-slate-100 rounded-none overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${result.confidence}%` }}
                            transition={{ duration: 1.5, ease: "circOut" }}
                            className={cn(
                              "h-full",
                              result.confidence > 80 ? "bg-emerald-500" : result.confidence > 50 ? "bg-amber-500" : "bg-red-500"
                            )}
                          />
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="placeholder"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="border-2 border-dashed border-slate-200 p-12 h-full flex flex-col items-center justify-center text-center text-slate-400"
                    >
                      <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center mb-6">
                        <Scan size={32} strokeWidth={1} />
                      </div>
                      <h3 className="text-lg font-bold uppercase tracking-widest mb-2">Awaiting Analysis</h3>
                      <p className="text-sm max-w-[200px]">Run diagnostics to generate the intelligence report.</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            </div>
          )}

          {/* Error Message */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                className="flex items-center gap-4 p-6 bg-white border-2 border-red-600 text-red-600 max-w-2xl mx-auto"
              >
                <AlertCircle size={24} />
                <p className="font-bold uppercase tracking-wider">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="mt-24 pt-8 border-t border-slate-100 text-center">
          <p className="text-slate-400 text-xs font-bold uppercase tracking-[0.3em]">
            Mohammed Bilal
          </p>
        </footer>
      </div>
    </div>
  );
}
