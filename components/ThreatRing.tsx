"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";

interface ThreatRingProps {
  score: number; // 0–100
  size?: number;
  strokeWidth?: number;
  color: string;
  label?: string;
}

export function ThreatRing({
  score,
  size = 120,
  strokeWidth = 9,
  color,
  label,
}: ThreatRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const motionScore = useMotionValue(0);
  const springScore = useSpring(motionScore, { stiffness: 80, damping: 20 });
  const displayScoreRef = useRef<SVGTextElement>(null);

  useEffect(() => {
    motionScore.set(score);
  }, [score, motionScore]);

  useEffect(() => {
    const unsubscribe = springScore.on("change", (v) => {
      if (displayScoreRef.current) {
        displayScoreRef.current.textContent = Math.round(v).toString();
      }
    });
    return unsubscribe;
  }, [springScore]);

  const dashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          style={{ transform: "rotate(-90deg)" }}
        >
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--border)"
            strokeWidth={strokeWidth}
          />
          {/* Progress */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: dashoffset }}
            transition={{ duration: 1.0, ease: "easeOut" }}
          />
        </svg>

        {/* Score text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="absolute inset-0">
            <text
              ref={displayScoreRef}
              x="50%"
              y="46%"
              textAnchor="middle"
              dominantBaseline="middle"
              fill={color}
              fontSize={size * 0.24}
              fontWeight="800"
              fontFamily="var(--font-jetbrains), JetBrains Mono, monospace"
            >
              {score}
            </text>
            <text
              x="50%"
              y="67%"
              textAnchor="middle"
              dominantBaseline="middle"
              fill="var(--text-muted)"
              fontSize={size * 0.1}
              fontWeight="600"
              fontFamily="var(--font-jetbrains), JetBrains Mono, monospace"
            >
              / 100
            </text>
          </svg>
        </div>
      </div>
      {label && (
        <span className="text-xs text-[#475569] dark:text-[#94A3B8] font-semibold">{label}</span>
      )}
    </div>
  );
}
