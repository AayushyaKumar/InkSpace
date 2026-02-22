"use client";

import React, { useRef, useEffect, useCallback, useState } from "react";
import { useCanvasStore } from "@/store/canvasStore";
import { drawElement, getCanvasPoint, getElementAtPosition } from "@/lib/canvasUtils";
import { CanvasElement, Point } from "@/lib/types";

interface TextEditState {
    isEditing: boolean;
    elementId: string | null;
    x: number;
    y: number;
    canvasX: number;
    canvasY: number;
}

export default function Canvas() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [textEdit, setTextEdit] = useState<TextEditState>({
        isEditing: false,
        elementId: null,
        x: 0,
        y: 0,
        canvasX: 0,
        canvasY: 0,
    });
    const textInputRef = useRef<HTMLDivElement>(null);

    const drawingRef = useRef(false);
    const currentElementRef = useRef<CanvasElement | null>(null);
    const startPosRef = useRef<Point>({ x: 0, y: 0 });
    const lastPanPosRef = useRef<Point>({ x: 0, y: 0 });
    const isPanningRef = useRef(false);
    const dragStartRef = useRef<Point | null>(null);

    const {
        elements,
        selectedTool,
        selectedElementIds,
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
        zoom,
        panOffset,
        setZoom,
        setPanOffset,
        setTool,
        addElement,
        updateElement,
        removeElements,
        selectElement,
        deselectAll,
        pushHistory,
        setIsDrawing,
    } = useCanvasStore();

    // Redraw canvas
    const redraw = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const dpr = window.devicePixelRatio || 1;
        canvas.width = canvas.offsetWidth * dpr;
        canvas.height = canvas.offsetHeight * dpr;
        ctx.scale(dpr, dpr);

        ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);

        // Draw grid background
        drawGrid(ctx, canvas.offsetWidth, canvas.offsetHeight, zoom, panOffset);

        ctx.save();
        ctx.scale(zoom, zoom);
        ctx.translate(panOffset.x, panOffset.y);

        elements.forEach((el) => {
            // If editing this element, skip drawing it on canvas (it's shown in the overlay)
            if (textEdit.isEditing && textEdit.elementId === el.id) return;
            const isSelected = selectedElementIds.includes(el.id);
            drawElement(ctx, el, isSelected);
        });

        ctx.restore();
    }, [elements, selectedElementIds, zoom, panOffset, textEdit]);

    useEffect(() => {
        redraw();
    }, [redraw]);

    useEffect(() => {
        const handleResize = () => redraw();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [redraw]);

    // Grid drawing
    function drawGrid(
        ctx: CanvasRenderingContext2D,
        width: number,
        height: number,
        currentZoom: number,
        offset: Point
    ) {
        const gridSize = 30 * currentZoom;
        const offsetX = (offset.x * currentZoom) % gridSize;
        const offsetY = (offset.y * currentZoom) % gridSize;

        ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
        ctx.lineWidth = 0.5;

        for (let x = offsetX; x < width; x += gridSize) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }

        for (let y = offsetY; y < height; y += gridSize) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
    }

    // Commit text from the inline editor
    const commitText = useCallback(
        (text: string) => {
            if (!text.trim()) {
                // If editing an existing element with empty text, remove it
                if (textEdit.elementId) {
                    pushHistory();
                    removeElements([textEdit.elementId]);
                }
                setTextEdit({ isEditing: false, elementId: null, x: 0, y: 0, canvasX: 0, canvasY: 0 });
                return;
            }

            if (textEdit.elementId) {
                // Updating existing element (text or sticky note)
                updateElement(textEdit.elementId, { text });
                // Select the edited element and switch to select tool
                selectElement(textEdit.elementId);
                setTool("select");
            } else {
                // Creating a new text element
                // Measure the text to set proper width/height
                const canvas = canvasRef.current;
                if (!canvas) return;
                const ctx = canvas.getContext("2d");
                const lines = text.split("\n");
                let maxWidth = 10;
                if (ctx) {
                    ctx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`;
                    for (const line of lines) {
                        const measured = ctx.measureText(line);
                        if (measured.width > maxWidth) maxWidth = measured.width;
                    }
                }
                const lineHeight = fontSize * 1.3;
                const totalHeight = lines.length * lineHeight;

                pushHistory();
                const newId = addElement({
                    type: "text",
                    x: textEdit.canvasX,
                    y: textEdit.canvasY,
                    width: maxWidth + 4,
                    height: totalHeight,
                    text,
                    strokeColor,
                    fillColor: "transparent",
                    strokeWidth: 0,
                    opacity,
                    fontSize,
                    fontFamily,
                    fontWeight,
                    fontStyle,
                    textAlign,
                    rotation: 0,
                });
                // Auto-select the newly created text and switch to select tool
                selectElement(newId);
                setTool("select");
            }
            setTextEdit({ isEditing: false, elementId: null, x: 0, y: 0, canvasX: 0, canvasY: 0 });
        },
        [textEdit, strokeColor, opacity, fontSize, fontFamily, fontWeight, fontStyle, textAlign, addElement, updateElement, pushHistory, removeElements, selectElement, setTool]
    );

    // Shared helper: open an existing text/sticky element for inline editing
    const startEditingElement = useCallback(
        (element: CanvasElement) => {
            // Screen position of the element's top-left corner
            const screenX = (element.x + panOffset.x) * zoom;
            const screenY = (element.y + panOffset.y) * zoom;

            setTextEdit({
                isEditing: true,
                elementId: element.id,
                x: screenX,
                y: screenY,
                canvasX: element.x,
                canvasY: element.y,
            });

            // Pre-fill the contentEditable with existing text and place cursor at end
            setTimeout(() => {
                const inputEl = textInputRef.current;
                if (inputEl) {
                    inputEl.innerText = element.text || "";
                    inputEl.focus();
                    const range = document.createRange();
                    const sel = window.getSelection();
                    if (inputEl.childNodes.length > 0) {
                        range.selectNodeContents(inputEl);
                        range.collapse(false);
                    }
                    sel?.removeAllRanges();
                    sel?.addRange(range);
                }
            }, 10);
        },
        [zoom, panOffset]
    );

    const handleMouseDown = useCallback(
        (e: React.MouseEvent<HTMLCanvasElement>) => {
            const canvas = canvasRef.current;
            if (!canvas) return;

            const point = getCanvasPoint(e.clientX, e.clientY, canvas, zoom, panOffset);

            // If currently editing text, commit first
            if (textEdit.isEditing && textInputRef.current) {
                const text = textInputRef.current.innerText || "";
                commitText(text);
                return;
            }

            // Middle mouse button or space + click for panning
            if (e.button === 1 || selectedTool === "pan") {
                isPanningRef.current = true;
                lastPanPosRef.current = { x: e.clientX, y: e.clientY };
                canvas.style.cursor = "grabbing";
                return;
            }

            if (selectedTool === "select") {
                const element = getElementAtPosition(point.x, point.y, elements);
                if (element) {
                    selectElement(element.id);
                    dragStartRef.current = { x: point.x - element.x, y: point.y - element.y };
                } else {
                    deselectAll();
                    dragStartRef.current = null;
                }
                return;
            }

            if (selectedTool === "eraser") {
                const element = getElementAtPosition(point.x, point.y, elements);
                if (element) {
                    pushHistory();
                    removeElements([element.id]);
                }
                return;
            }

            if (selectedTool === "text") {
                // If clicking on an existing text element, re-edit it instead of creating new
                const existingElement = getElementAtPosition(point.x, point.y, elements);
                if (existingElement && (existingElement.type === "text" || existingElement.type === "sticky")) {
                    startEditingElement(existingElement);
                    return;
                }

                // Otherwise, create a new text input at the click position
                const canvasRect = canvas.getBoundingClientRect();
                setTextEdit({
                    isEditing: true,
                    elementId: null,
                    x: e.clientX - canvasRect.left,
                    y: e.clientY - canvasRect.top,
                    canvasX: point.x,
                    canvasY: point.y,
                });
                setTimeout(() => textInputRef.current?.focus(), 10);
                return;
            }

            if (selectedTool === "sticky") {
                pushHistory();
                const id = addElement({
                    type: "sticky",
                    x: point.x,
                    y: point.y,
                    width: 200,
                    height: 200,
                    strokeColor: "#1a1a2e",
                    fillColor: stickyColor,
                    strokeWidth: 0,
                    opacity: 1,
                    fontSize: 16,
                    fontFamily: "Inter",
                    text: "",
                    rotation: 0,
                    stickyColor: stickyColor,
                });
                const canvasRect = canvas.getBoundingClientRect();
                setTextEdit({
                    isEditing: true,
                    elementId: id,
                    x: e.clientX - canvasRect.left,
                    y: e.clientY - canvasRect.top,
                    canvasX: point.x,
                    canvasY: point.y,
                });
                setTimeout(() => textInputRef.current?.focus(), 10);
                return;
            }

            // Start drawing
            drawingRef.current = true;
            setIsDrawing(true);
            startPosRef.current = point;

            const newElement: Omit<CanvasElement, "id"> = {
                type: selectedTool,
                x: point.x,
                y: point.y,
                width: 0,
                height: 0,
                strokeColor,
                fillColor,
                strokeWidth,
                opacity,
                fontSize,
                fontFamily,
                fontWeight,
                fontStyle,
                textAlign,
                rotation: 0,
                points: selectedTool === "freehand" ? [point] : undefined,
            };

            pushHistory();
            const id = addElement(newElement);
            currentElementRef.current = { ...newElement, id };
        },
        [
            selectedTool, elements, zoom, panOffset, strokeColor, fillColor,
            strokeWidth, opacity, fontSize, fontFamily, fontWeight, fontStyle,
            textAlign, stickyColor, addElement, pushHistory, selectElement,
            deselectAll, removeElements, setIsDrawing, textEdit, commitText, startEditingElement,
        ]
    );

    const handleMouseMove = useCallback(
        (e: React.MouseEvent<HTMLCanvasElement>) => {
            const canvas = canvasRef.current;
            if (!canvas) return;

            // Panning
            if (isPanningRef.current) {
                const dx = (e.clientX - lastPanPosRef.current.x) / zoom;
                const dy = (e.clientY - lastPanPosRef.current.y) / zoom;
                setPanOffset({ x: panOffset.x + dx, y: panOffset.y + dy });
                lastPanPosRef.current = { x: e.clientX, y: e.clientY };
                return;
            }

            const point = getCanvasPoint(e.clientX, e.clientY, canvas, zoom, panOffset);

            // Select + drag
            if (selectedTool === "select" && selectedElementIds.length > 0 && dragStartRef.current && e.buttons === 1) {
                const elId = selectedElementIds[0];
                const el = elements.find((e) => e.id === elId);
                if (el) {
                    updateElement(elId, {
                        x: point.x - dragStartRef.current.x,
                        y: point.y - dragStartRef.current.y,
                    });
                }
                return;
            }

            // Eraser while dragging
            if (selectedTool === "eraser" && e.buttons === 1) {
                const element = getElementAtPosition(point.x, point.y, elements);
                if (element) {
                    removeElements([element.id]);
                }
                return;
            }

            if (!drawingRef.current || !currentElementRef.current) return;

            const current = currentElementRef.current;

            if (current.type === "freehand") {
                const newPoints = [...(current.points || []), point];
                updateElement(current.id, { points: newPoints });
                current.points = newPoints;
            } else {
                const width = point.x - startPosRef.current.x;
                const height = point.y - startPosRef.current.y;
                updateElement(current.id, { width, height });
                current.width = width;
                current.height = height;
            }
        },
        [
            zoom, panOffset, selectedTool, selectedElementIds, elements,
            setPanOffset, updateElement, removeElements,
        ]
    );

    const handleMouseUp = useCallback(() => {
        if (isPanningRef.current) {
            isPanningRef.current = false;
            const canvas = canvasRef.current;
            if (canvas) canvas.style.cursor = "";
            return;
        }

        drawingRef.current = false;
        setIsDrawing(false);
        currentElementRef.current = null;
        dragStartRef.current = null;
    }, [setIsDrawing]);

    // Zoom with scroll
    const handleWheel = useCallback(
        (e: React.WheelEvent<HTMLCanvasElement>) => {
            if (e.ctrlKey || e.metaKey) {
                e.preventDefault();
                const delta = e.deltaY > 0 ? -0.1 : 0.1;
                setZoom(zoom + delta);
            } else {
                setPanOffset({
                    x: panOffset.x - e.deltaX / zoom,
                    y: panOffset.y - e.deltaY / zoom,
                });
            }
        },
        [zoom, panOffset, setZoom, setPanOffset]
    );

    // Double-click to re-edit text or sticky elements (works from any tool)
    const handleDoubleClick = useCallback(
        (e: React.MouseEvent<HTMLCanvasElement>) => {
            // If already editing, don't interfere
            if (textEdit.isEditing) return;

            const canvas = canvasRef.current;
            if (!canvas) return;

            const point = getCanvasPoint(e.clientX, e.clientY, canvas, zoom, panOffset);
            const element = getElementAtPosition(point.x, point.y, elements);

            if (element && (element.type === "text" || element.type === "sticky")) {
                startEditingElement(element);
            }
        },
        [zoom, panOffset, elements, textEdit.isEditing, startEditingElement]
    );

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            // Don't handle shortcuts when typing in text editor
            if (textEdit.isEditing) {
                if (e.key === "Escape") {
                    const el = textInputRef.current;
                    const text = el?.innerText || "";
                    if (text.trim()) {
                        commitText(text);
                    } else {
                        // Cancel: remove element if it was a new sticky with no text
                        if (textEdit.elementId) {
                            pushHistory();
                            removeElements([textEdit.elementId]);
                        }
                        setTextEdit({ isEditing: false, elementId: null, x: 0, y: 0, canvasX: 0, canvasY: 0 });
                    }
                }
                return;
            }

            if (e.ctrlKey || e.metaKey) {
                if (e.key === "z") {
                    e.preventDefault();
                    if (e.shiftKey) {
                        useCanvasStore.getState().redo();
                    } else {
                        useCanvasStore.getState().undo();
                    }
                }
            }

            if (e.key === "Delete" || e.key === "Backspace") {
                if (selectedElementIds.length > 0) {
                    pushHistory();
                    removeElements(selectedElementIds);
                    deselectAll();
                }
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [textEdit, selectedElementIds, commitText, pushHistory, removeElements, deselectAll]);

    // Cursor logic
    const getCursor = (): string => {
        switch (selectedTool) {
            case "select": return "default";
            case "pan": return "grab";
            case "eraser": return "crosshair";
            case "text": return "text";
            default: return "crosshair";
        }
    };

    // Determine if this is a sticky note edit (show within sticky bounds) or free text
    const isSticky = textEdit.isEditing && textEdit.elementId !== null;
    const stickyEl = isSticky ? elements.find((el) => el.id === textEdit.elementId) : null;

    return (
        <div ref={containerRef} className="relative w-full h-full overflow-hidden bg-[#0d0d1a]">
            <canvas
                ref={canvasRef}
                className="w-full h-full"
                style={{ cursor: getCursor() }}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onDoubleClick={handleDoubleClick}
                onWheel={handleWheel}
                onContextMenu={(e) => e.preventDefault()}
            />

            {/* Seamless inline text editor — no visible border, just a cursor */}
            {textEdit.isEditing && (
                <div
                    ref={textInputRef}
                    contentEditable
                    suppressContentEditableWarning
                    role="textbox"
                    className="absolute outline-none"
                    style={{
                        left: isSticky ? textEdit.x : textEdit.x,
                        top: isSticky ? textEdit.y : textEdit.y,
                        // For sticky notes, constrain within sticky bounds
                        ...(isSticky && stickyEl
                            ? {
                                width: stickyEl.width * zoom,
                                maxHeight: stickyEl.height * zoom,
                                padding: `${12 * zoom}px`,
                                backgroundColor: stickyEl.stickyColor || "#fef08a",
                                color: "#1a1a2e",
                                fontSize: `${(stickyEl.fontSize || 16) * zoom}px`,
                                fontFamily: stickyEl.fontFamily || "Inter",
                                fontWeight: "normal" as const,
                                fontStyle: "normal" as const,
                                lineHeight: 1.4,
                                borderRadius: "0px",
                                boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
                                overflowY: "auto" as const,
                            }
                            : {
                                // Free text: completely transparent, just a cursor
                                minWidth: "1px",
                                maxWidth: `calc(100vw - ${textEdit.x + 20}px)`,
                                color: strokeColor,
                                fontSize: `${fontSize * zoom}px`,
                                fontFamily,
                                fontWeight,
                                fontStyle,
                                textAlign,
                                lineHeight: 1.3,
                                whiteSpace: "pre-wrap" as const,
                                wordBreak: "break-word" as const,
                                caretColor: strokeColor,
                                background: "transparent",
                                border: "none",
                                padding: "0",
                            }),
                        zIndex: 50,
                    }}
                    onBlur={() => {
                        const text = textInputRef.current?.innerText || "";
                        commitText(text);
                    }}
                    onKeyDown={(e) => {
                        // Enter commits text (Shift+Enter for newline)
                        if (e.key === "Enter" && !e.shiftKey && !isSticky) {
                            e.preventDefault();
                            const text = textInputRef.current?.innerText || "";
                            commitText(text);
                        }
                        // For sticky notes, Enter creates newline normally
                        e.stopPropagation();
                    }}
                    onPaste={(e) => {
                        // Paste as plain text only
                        e.preventDefault();
                        const text = e.clipboardData.getData("text/plain");
                        document.execCommand("insertText", false, text);
                    }}
                />
            )}

            {/* Zoom indicator */}
            <div className="absolute bottom-4 right-4 bg-black/60 backdrop-blur-sm text-white/70 text-xs px-3 py-1.5 rounded-full border border-white/10">
                {Math.round(zoom * 100)}%
            </div>
        </div>
    );
}
