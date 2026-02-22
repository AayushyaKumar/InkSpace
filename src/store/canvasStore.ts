import { create } from "zustand";
import { CanvasElement, CanvasState, FontFamily, FontStyle, FontWeight, Point, TextAlign, Tool } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";

interface CanvasStore extends CanvasState {
    setTool: (tool: Tool) => void;
    setStrokeColor: (color: string) => void;
    setFillColor: (color: string) => void;
    setStrokeWidth: (width: number) => void;
    setOpacity: (opacity: number) => void;
    setFontSize: (size: number) => void;
    setFontFamily: (family: FontFamily) => void;
    setFontWeight: (weight: FontWeight) => void;
    setFontStyle: (style: FontStyle) => void;
    setTextAlign: (align: TextAlign) => void;
    setRoughness: (roughness: number) => void;
    setZoom: (zoom: number) => void;
    setPanOffset: (offset: Point) => void;
    setIsDrawing: (isDrawing: boolean) => void;
    setStickyColor: (color: string) => void;
    addElement: (element: Omit<CanvasElement, "id">) => string;
    updateElement: (id: string, updates: Partial<CanvasElement>) => void;
    removeElement: (id: string) => void;
    removeElements: (ids: string[]) => void;
    selectElement: (id: string) => void;
    deselectAll: () => void;
    selectElements: (ids: string[]) => void;
    setElements: (elements: CanvasElement[]) => void;
    setDocumentId: (id: string | null) => void;
    setDocumentTitle: (title: string) => void;
    setIsDirty: (dirty: boolean) => void;
    pushHistory: () => void;
    undo: () => void;
    redo: () => void;
    clearCanvas: () => void;
}

export const useCanvasStore = create<CanvasStore>((set, get) => ({
    elements: [],
    selectedTool: "freehand",
    selectedElementIds: [],
    strokeColor: "#f5f5f5",
    fillColor: "transparent",
    strokeWidth: 2,
    opacity: 1,
    fontSize: 20,
    fontFamily: "Inter",
    fontWeight: "normal",
    fontStyle: "normal",
    textAlign: "left",
    roughness: 1,
    zoom: 1,
    panOffset: { x: 0, y: 0 },
    isDrawing: false,
    documentId: null,
    documentTitle: "Untitled",
    isDirty: false,
    history: [[]],
    historyIndex: 0,
    stickyColor: "#fef08a",

    setTool: (tool) => set({ selectedTool: tool }),
    setStrokeColor: (color) => set({ strokeColor: color }),
    setFillColor: (color) => set({ fillColor: color }),
    setStrokeWidth: (width) => set({ strokeWidth: width }),
    setOpacity: (opacity) => set({ opacity }),
    setFontSize: (size) => set({ fontSize: size }),
    setFontFamily: (family) => set({ fontFamily: family }),
    setFontWeight: (weight) => set({ fontWeight: weight }),
    setFontStyle: (style) => set({ fontStyle: style }),
    setTextAlign: (align) => set({ textAlign: align }),
    setRoughness: (roughness) => set({ roughness }),
    setZoom: (zoom) => set({ zoom: Math.max(0.1, Math.min(5, zoom)) }),
    setPanOffset: (offset) => set({ panOffset: offset }),
    setIsDrawing: (isDrawing) => set({ isDrawing }),
    setStickyColor: (color) => set({ stickyColor: color }),

    addElement: (element) => {
        const id = uuidv4();
        set((state) => ({
            elements: [...state.elements, { ...element, id }],
            isDirty: true,
        }));
        return id;
    },

    updateElement: (id, updates) => {
        set((state) => ({
            elements: state.elements.map((el) =>
                el.id === id ? { ...el, ...updates } : el
            ),
            isDirty: true,
        }));
    },

    removeElement: (id) => {
        set((state) => ({
            elements: state.elements.filter((el) => el.id !== id),
            isDirty: true,
        }));
    },

    removeElements: (ids) => {
        set((state) => ({
            elements: state.elements.filter((el) => !ids.includes(el.id)),
            isDirty: true,
        }));
    },

    selectElement: (id) => {
        set({ selectedElementIds: [id] });
    },

    deselectAll: () => {
        set({ selectedElementIds: [] });
    },

    selectElements: (ids) => {
        set({ selectedElementIds: ids });
    },

    setElements: (elements) => set({ elements }),

    setDocumentId: (id) => set({ documentId: id }),
    setDocumentTitle: (title) => set({ documentTitle: title }),
    setIsDirty: (dirty) => set({ isDirty: dirty }),

    pushHistory: () => {
        const state = get();
        const newHistory = state.history.slice(0, state.historyIndex + 1);
        newHistory.push([...state.elements]);
        set({
            history: newHistory.length > 50 ? newHistory.slice(-50) : newHistory,
            historyIndex: Math.min(newHistory.length - 1, 49),
        });
    },

    undo: () => {
        const state = get();
        if (state.historyIndex > 0) {
            const newIndex = state.historyIndex - 1;
            set({
                elements: [...state.history[newIndex]],
                historyIndex: newIndex,
                isDirty: true,
            });
        }
    },

    redo: () => {
        const state = get();
        if (state.historyIndex < state.history.length - 1) {
            const newIndex = state.historyIndex + 1;
            set({
                elements: [...state.history[newIndex]],
                historyIndex: newIndex,
                isDirty: true,
            });
        }
    },

    clearCanvas: () => {
        const state = get();
        state.pushHistory();
        set({ elements: [], isDirty: true, selectedElementIds: [] });
    },
}));
