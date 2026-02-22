"use client";

import React from "react";
import { useCanvasStore } from "@/store/canvasStore";
import { Tool } from "@/lib/types";
import {
    MousePointer2,
    Pencil,
    Minus,
    MoveRight,
    Square,
    Circle,
    Diamond,
    Type,
    StickyNote,
    Eraser,
    Hand,
    Undo2,
    Redo2,
    Trash2,
} from "lucide-react";

const tools: { tool: Tool; icon: React.ReactNode; label: string }[] = [
    { tool: "select", icon: <MousePointer2 size={18} />, label: "Select (V)" },
    { tool: "freehand", icon: <Pencil size={18} />, label: "Freehand (P)" },
    { tool: "line", icon: <Minus size={18} />, label: "Line (L)" },
    { tool: "arrow", icon: <MoveRight size={18} />, label: "Arrow (A)" },
    { tool: "rectangle", icon: <Square size={18} />, label: "Rectangle (R)" },
    { tool: "ellipse", icon: <Circle size={18} />, label: "Ellipse (O)" },
    { tool: "diamond", icon: <Diamond size={18} />, label: "Diamond (D)" },
    { tool: "text", icon: <Type size={18} />, label: "Text (T)" },
    { tool: "sticky", icon: <StickyNote size={18} />, label: "Sticky Note (S)" },
    { tool: "eraser", icon: <Eraser size={18} />, label: "Eraser (E)" },
    { tool: "pan", icon: <Hand size={18} />, label: "Pan (H)" },
];

export default function Toolbar() {
    const { selectedTool, setTool, undo, redo, clearCanvas } = useCanvasStore();

    React.useEffect(() => {
        const handleKeyPress = (e: KeyboardEvent) => {
            if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return;
            const map: Record<string, Tool> = {
                v: "select",
                p: "freehand",
                l: "line",
                a: "arrow",
                r: "rectangle",
                o: "ellipse",
                d: "diamond",
                t: "text",
                s: "sticky",
                e: "eraser",
                h: "pan",
            };
            if (map[e.key.toLowerCase()]) {
                setTool(map[e.key.toLowerCase()]);
            }
        };
        window.addEventListener("keydown", handleKeyPress);
        return () => window.removeEventListener("keydown", handleKeyPress);
    }, [setTool]);

    return (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 bg-[#1a1a2e]/90 backdrop-blur-xl border border-white/10 rounded-2xl px-2 py-1.5 shadow-2xl shadow-black/40">
            {/* Tool buttons */}
            {tools.map(({ tool, icon, label }) => (
                <button
                    key={tool}
                    onClick={() => setTool(tool)}
                    title={label}
                    className={`
            relative p-2.5 rounded-xl transition-all duration-200 group
            ${selectedTool === tool
                            ? "bg-indigo-500/20 text-indigo-400 shadow-lg shadow-indigo-500/10"
                            : "text-white/50 hover:text-white/80 hover:bg-white/5"
                        }
          `}
                >
                    {icon}
                    {selectedTool === tool && (
                        <div className="absolute inset-x-0 -bottom-0.5 h-0.5 bg-indigo-400 rounded-full" />
                    )}
                    <span className="absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] bg-black/80 text-white/70 px-2 py-0.5 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                        {label}
                    </span>
                </button>
            ))}

            {/* Divider */}
            <div className="w-px h-8 bg-white/10 mx-1" />

            {/* Actions */}
            <button
                onClick={undo}
                title="Undo (Ctrl+Z)"
                className="p-2.5 rounded-xl text-white/50 hover:text-white/80 hover:bg-white/5 transition-all duration-200"
            >
                <Undo2 size={18} />
            </button>
            <button
                onClick={redo}
                title="Redo (Ctrl+Shift+Z)"
                className="p-2.5 rounded-xl text-white/50 hover:text-white/80 hover:bg-white/5 transition-all duration-200"
            >
                <Redo2 size={18} />
            </button>
            <button
                onClick={clearCanvas}
                title="Clear Canvas"
                className="p-2.5 rounded-xl text-white/50 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200"
            >
                <Trash2 size={18} />
            </button>
        </div>
    );
}
