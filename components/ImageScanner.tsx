"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, X, FileImage, ArrowRight, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { validateImageFile, formatFileSize } from "@/lib/validators";
import { scanImage, getAxiosErrorMessage } from "@/lib/apiClient";
import { ScanAnimation } from "./ScanAnimation";
import type { ScanResult, ScanStatus } from "@/types/scan";

interface ImageScannerProps {
  onResult: (result: ScanResult) => void;
}

export function ImageScanner({ onResult }: ImageScannerProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<ScanStatus>("idle");

  const isScanning = status === "scanning";

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const dropped = acceptedFiles[0];
    if (!dropped) return;

    const { valid, error } = validateImageFile(dropped);
    if (!valid) {
      toast.error(error || "Invalid file");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(dropped);

    setFile(dropped);
    setStatus("idle");
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp", ".gif"] },
    maxFiles: 1,
    disabled: isScanning,
    onDropRejected: (fileRejections) => {
      const err = fileRejections[0]?.errors[0];
      if (err?.code === "file-too-large") {
        toast.error("File too large. Maximum size is 10 MB.");
      } else if (err?.code === "file-invalid-type") {
        toast.error("Unsupported file type. Please upload JPG, PNG, WebP, or GIF.");
      } else {
        toast.error("File rejected. Please try again.");
      }
    },
  });

  const handleClear = () => {
    setFile(null);
    setPreview(null);
    setStatus("idle");
  };

  const runScanOnFile = async (targetFile: File) => {
    setStatus("scanning");
    try {
      const result = await scanImage(targetFile);
      onResult(result);
      setStatus("complete");
      toast.success("Image forensics scan complete");
    } catch (err) {
      const msg = getAxiosErrorMessage(err);
      setStatus("error");
      toast.error(msg);
    }
  };

  const handleScan = async () => {
    if (!file) return;
    await runScanOnFile(file);
  };

  const handleLoadSampleImage = async () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 640;
      canvas.height = 360;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#FFF1F2";
        ctx.fillRect(0, 0, 640, 360);
        ctx.fillStyle = "#BE123C";
        ctx.fillRect(0, 0, 640, 72);
        ctx.fillStyle = "#FFFFFF";
        ctx.font = "bold 24px sans-serif";
        ctx.fillText("URGENT: BANK KYC SUSPENDED", 28, 45);
        ctx.fillStyle = "#0F172A";
        ctx.font = "bold 20px sans-serif";
        ctx.fillText("Congratulations! Claim Rs. 4,999 Cashback Reward", 28, 130);
        ctx.font = "16px monospace";
        ctx.fillStyle = "#475569";
        ctx.fillText("Scan QR immediately or your SBI account will freeze.", 28, 175);
        ctx.fillText("Link: https://sbi-kyc-winner-verify.xyz", 28, 215);
      }

      const dataUrl = canvas.toDataURL("image/png");
      const blob = await (await fetch(dataUrl)).blob();
      const sampleFile = new File([blob], "fake_kyc_winner_scam.png", { type: "image/png" });

      setPreview(dataUrl);
      setFile(sampleFile);
      toast.success("Sample phishing screenshot loaded");
      await runScanOnFile(sampleFile);
    } catch {
      toast.error("Could not generate sample test image.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs font-bold text-[#475569] dark:text-[#94A3B8] uppercase tracking-wider">
          Target Image or Screenshot
        </label>
        <button
          type="button"
          onClick={handleLoadSampleImage}
          disabled={isScanning}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#F8FAFC] dark:bg-white/[0.04] border border-[#E2E8F0] dark:border-white/[0.08] hover:border-[#4F46E5] text-xs font-semibold text-[#4F46E5] dark:text-indigo-300 transition-colors disabled:opacity-50"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#B45309] dark:text-amber-400" />
          <span>Load &amp; Test Sample Screenshot</span>
        </button>
      </div>

      {!file ? (
        <div
          {...getRootProps()}
          className={`relative rounded-xl border-2 border-dashed transition-all duration-150 cursor-pointer ${
            isDragActive
              ? "dropzone-active"
              : "border-[#CBD5E1] dark:border-white/[0.14] bg-[#F8FAFC] dark:bg-white/[0.02] hover:border-[#4F46E5] hover:bg-[#EEF2FF]/40 dark:hover:bg-[#4F46E5]/10"
          }`}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center justify-center py-10 px-6 text-center">
            <motion.div
              animate={isDragActive ? { scale: 1.08 } : { scale: 1 }}
              className="w-11 h-11 rounded-xl bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#E2E8F0] dark:border-white/[0.08] shadow-sm flex items-center justify-center mb-3"
            >
              <Upload
                className={`w-5 h-5 transition-colors ${
                  isDragActive ? "text-[#4F46E5]" : "text-[#64748B] dark:text-[#94A3B8]"
                }`}
              />
            </motion.div>
            {isDragActive ? (
              <p className="text-sm font-semibold text-[#4F46E5]">Drop image to analyze...</p>
            ) : (
              <>
                <p className="text-sm font-semibold text-[#0F172A] dark:text-[#F8FAFC] mb-1">
                  Drag &amp; drop an image, or{" "}
                  <span className="text-[#4F46E5] dark:text-indigo-400 underline underline-offset-2">
                    browse files
                  </span>
                </p>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                  JPG, PNG, WebP, GIF — maximum 10 MB
                </p>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative rounded-xl overflow-hidden border border-[#E2E8F0] dark:border-white/[0.08] bg-[#F8FAFC] dark:bg-white/[0.02]">
            <div className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview!}
                alt="Preview"
                className="w-full max-h-64 object-contain bg-slate-100 dark:bg-[#0B0F19]"
              />

              <AnimatePresence>
                {isScanning && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0"
                  >
                    <div className="absolute inset-0 bg-white/75 dark:bg-[#0B0F19]/75 backdrop-blur-xs" />
                    <div className="scan-line" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="px-3 py-1.5 rounded-lg bg-[#FFFFFF] dark:bg-[#131A2A] border border-[#E2E8F0] dark:border-white/[0.08] text-[#4F46E5] dark:text-indigo-300 text-xs font-mono font-bold shadow-sm">
                        ANALYZING MEDIA...
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {!isScanning && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/95 dark:bg-[#131A2A]/95 border border-[#E2E8F0] dark:border-white/[0.08] flex items-center justify-center text-[#475569] dark:text-[#94A3B8] hover:text-[#0F172A] dark:hover:text-white shadow-sm transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3 p-3 border-t border-[#E2E8F0] dark:border-white/[0.08] bg-[#FFFFFF] dark:bg-[#131A2A]">
              <FileImage className="w-4 h-4 text-[#4F46E5] dark:text-indigo-400 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold text-[#0F172A] dark:text-[#F8FAFC] truncate">
                  {file.name}
                </p>
                <p className="text-xs text-[#64748B] dark:text-[#94A3B8] font-mono">
                  {formatFileSize(file.size)}
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleScan}
            disabled={isScanning}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm"
          >
            {isScanning ? (
              <>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full"
                />
                <span>Analyzing Image...</span>
              </>
            ) : (
              <>
                <span>Run Deepfake &amp; OCR Analysis</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>
      )}

      {isScanning && !file && <ScanAnimation type="pulse" />}

      <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
        Evaluates synthetic GAN artifacts, deepfake manipulation, and embedded OCR phishing text.
      </p>
    </div>
  );
}
