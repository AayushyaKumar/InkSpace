"use client";

import React, { useState } from "react";
import { useCanvasStore } from "@/store/canvasStore";
import { FontFamily } from "@/lib/types";
import {
    Palette,
    PaintBucket,
    Minus,
    Plus,
    Bold,
    Italic,
    AlignLeft,
    AlignCenter,
    AlignRight,
    ChevronDown,
    ChevronUp,
    Settings2,
} from "lucide-react";

const PRESET_COLORS = [
    "#f5f5f5", "#ef4444", "#f97316", "#eab308", "#22c55e",
    "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899", "#f43f5e",
    "#14b8a6", "#a855f7", "#6366f1", "#64748b", "#1e293b",
];

const STICKY_COLORS = [
    "#fef08a", "#bbf7d0", "#bfdbfe", "#fecaca", "#e9d5ff",
    "#fed7aa", "#ccfbf1", "#fce7f3",
];

const FONT_FAMILIES: { value: FontFamily; label: string }[] = [
    { value: "Inter", label: "Inter" },
    { value: "Comic Sans MS", label: "Comic Sans" },
    { value: "Courier New", label: "Monospace" },
    { value: "Georgia", label: "Georgia" },
    { value: "Virgil", label: "Handwriting" },
];

export default function StylePanel() {
    const [isOpen, setIsOpen] = useState(true);
    const {
        selectedTool,
        strokeColor,
        fillColor,
        strokeWidth,
        opacity,
        fontSize,
        fontFamily,
        fontWeight,
        fontStyle,
        textAlign,
        stickyColor,
        setStrokeColor,
        setFillColor,
        setStrokeWidth,
        setOpacity,
        setFontSize,
        setFontFamily,
        setFontWeight,
        setFontStyle,
        setTextAlign,
        setStickyColor,
    } = useCanvasStore();

    const showTextOptions = selectedTool === "text" || selectedTool === "sticky";
    const showStickyColors = selectedTool === "sticky";

    return (
        <div className="absolute left-4 top-20 z-40 w-64">
            <div className="bg-[#1a1a2e]/90 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl shadow-black/40 overflow-hidden">
                {/* Header */}
                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors"
                >
                    <div className="flex items-center gap-2 text-white/80">
                        <Settings2 size={16} />
                        <span className="text-sm font-medium">Style</span>
                    </div>
                    {isOpen ? (
                        <ChevronUp size={14} className="text-white/40" />
                    ) : (
                        <ChevronDown size={14} className="text-white/40" />
                    )}
                </button>

                {isOpen && (
                    <div className="px-4 pb-4 space-y-5">
                        {/* Stroke Color */}
                        <div>
                            <label className="flex items-center gap-2 text-xs text-white/50 mb-2">
                                <Palette size={12} />
                                Stroke Color
                            </label>
                            <div className="grid grid-cols-8 gap-1.5">
                                {PRESET_COLORS.map((color) => (
                                    <button
                                        key={color}
                                        onClick={() => setStrokeColor(color)}
                                        className={`w-6 h-6 rounded-lg transition-all duration-200 hover:scale-110 ${strokeColor === color
                                                ? "ring-2 ring-indigo-400 ring-offset-2 ring-offset-[#1a1a2e]"
                                                : ""
                                            }`}
                                        style={{ backgroundColor: color }}
                                    />
                                ))}
                            </div>
                            <input
                                type="color"
                                value={strokeColor}
                                onChange={(e) => setStrokeColor(e.target.value)}
                                className="mt-2 w-full h-8 rounded-lg cursor-pointer bg-transparent"
                            />
                        </div>

                        {/* Fill Color */}
                        <div>
                            <label className="flex items-center gap-2 text-xs text-white/50 mb-2">
                                <PaintBucket size={12} />
                                Fill Color
                            </label>
                            <div className="flex items-center gap-2 flex-wrap">
                                <button
                                    onClick={() => setFillColor("transparent")}
                                    className={`w-6 h-6 rounded-lg border border-white/20 transition-all duration-200 relative overflow-hidden ${fillColor === "transparent"
                                            ? "ring-2 ring-indigo-400 ring-offset-2 ring-offset-[#1a1a2e]"
                                            : ""
                                        }`}
                                >
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="w-full h-0.5 bg-red-500 rotate-45" />
                                    </div>
                                </button>
                                {PRESET_COLORS.slice(0, 7).map((color) => (
                                    <button
                                        key={`fill-${color}`}
                                        onClick={() => setFillColor(color)}
                                        className={`w-6 h-6 rounded-lg transition-all duration-200 hover:scale-110 opacity-70 ${fillColor === color
                                                ? "ring-2 ring-indigo-400 ring-offset-2 ring-offset-[#1a1a2e] opacity-100"
                                                : ""
                                            }`}
                                        style={{ backgroundColor: color }}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Stroke Width */}
                        <div>
                            <label className="flex items-center gap-2 text-xs text-white/50 mb-2">
                                <Minus size={12} />
                                Stroke Width
                            </label>
                            <div className="flex items-center gap-3">
                                <input
                                    type="range"
                                    min={1}
                                    max={20}
                                    value={strokeWidth}
                                    onChange={(e) => setStrokeWidth(Number(e.target.value))}
                                    className="flex-1 h-1.5 bg-white/10 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-indigo-400 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer"
                                />
                                <span className="text-xs text-white/60 w-6 text-right">{strokeWidth}</span>
                            </div>
                        </div>

                        {/* Opacity */}
                        <div>
                            <label className="text-xs text-white/50 mb-2 block">Opacity</label>
                            <div className="flex items-center gap-3">
                                <input
                                    type="range"
                                    min={0}
                                    max={100}
                                    value={Math.round(opacity * 100)}
                                    onChange={(e) => setOpacity(Number(e.target.value) / 100)}
                                    className="flex-1 h-1.5 bg-white/10 rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:bg-indigo-400 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer"
                                />
                                <span className="text-xs text-white/60 w-8 text-right">
                                    {Math.round(opacity * 100)}%
                                </span>
                            </div>
                        </div>

                        {/* Sticky Colors */}
                        {showStickyColors && (
                            <div>
                                <label className="text-xs text-white/50 mb-2 block">Sticky Color</label>
                                <div className="grid grid-cols-8 gap-1.5">
                                    {STICKY_COLORS.map((color) => (
                                        <button
                                            key={`sticky-${color}`}
                                            onClick={() => setStickyColor(color)}
                                            className={`w-6 h-6 rounded-lg transition-all duration-200 hover:scale-110 ${stickyColor === color
                                                    ? "ring-2 ring-indigo-400 ring-offset-2 ring-offset-[#1a1a2e]"
                                                    : ""
                                                }`}
                                            style={{ backgroundColor: color }}
                                        />
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Text Options */}
                        {showTextOptions && (
                            <>
                                {/* Font Size */}
                                <div>
                                    <label className="text-xs text-white/50 mb-2 block">Font Size</label>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setFontSize(Math.max(8, fontSize - 2))}
                                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 transition-colors"
                                        >
                                            <Minus size={14} />
                                        </button>
                                        <input
                                            type="number"
                                            value={fontSize}
                                            onChange={(e) => setFontSize(Math.max(8, Number(e.target.value)))}
                                            className="w-16 bg-white/5 border border-white/10 rounded-lg px-2 py-1.5 text-center text-sm text-white/80 outline-none focus:border-indigo-500/50"
                                        />
                                        <button
                                            onClick={() => setFontSize(Math.min(128, fontSize + 2))}
                                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 transition-colors"
                                        >
                                            <Plus size={14} />
                                        </button>
                                    </div>
                                </div>

                                {/* Font Family */}
                                <div>
                                    <label className="text-xs text-white/50 mb-2 block">Font Family</label>
                                    <div className="grid grid-cols-1 gap-1">
                                        {FONT_FAMILIES.map((f) => (
                                            <button
                                                key={f.value}
                                                onClick={() => setFontFamily(f.value)}
                                                className={`text-left px-3 py-1.5 rounded-lg text-sm transition-all duration-200 ${fontFamily === f.value
                                                        ? "bg-indigo-500/20 text-indigo-400"
                                                        : "text-white/50 hover:bg-white/5 hover:text-white/80"
                                                    }`}
                                                style={{ fontFamily: f.value }}
                                            >
                                                {f.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Font Style */}
                                <div>
                                    <label className="text-xs text-white/50 mb-2 block">Font Style</label>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setFontWeight(fontWeight === "bold" ? "normal" : "bold")}
                                            className={`p-2 rounded-lg transition-all duration-200 ${fontWeight === "bold"
                                                    ? "bg-indigo-500/20 text-indigo-400"
                                                    : "text-white/50 hover:bg-white/5"
                                                }`}
                                        >
                                            <Bold size={16} />
                                        </button>
                                        <button
                                            onClick={() => setFontStyle(fontStyle === "italic" ? "normal" : "italic")}
                                            className={`p-2 rounded-lg transition-all duration-200 ${fontStyle === "italic"
                                                    ? "bg-indigo-500/20 text-indigo-400"
                                                    : "text-white/50 hover:bg-white/5"
                                                }`}
                                        >
                                            <Italic size={16} />
                                        </button>
                                        <div className="w-px h-6 bg-white/10" />
                                        <button
                                            onClick={() => setTextAlign("left")}
                                            className={`p-2 rounded-lg transition-all duration-200 ${textAlign === "left"
                                                    ? "bg-indigo-500/20 text-indigo-400"
                                                    : "text-white/50 hover:bg-white/5"
                                                }`}
                                        >
                                            <AlignLeft size={16} />
                                        </button>
                                        <button
                                            onClick={() => setTextAlign("center")}
                                            className={`p-2 rounded-lg transition-all duration-200 ${textAlign === "center"
                                                    ? "bg-indigo-500/20 text-indigo-400"
                                                    : "text-white/50 hover:bg-white/5"
                                                }`}
                                        >
                                            <AlignCenter size={16} />
                                        </button>
                                        <button
                                            onClick={() => setTextAlign("right")}
                                            className={`p-2 rounded-lg transition-all duration-200 ${textAlign === "right"
                                                    ? "bg-indigo-500/20 text-indigo-400"
                                                    : "text-white/50 hover:bg-white/5"
                                                }`}
                                        >
                                            <AlignRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
