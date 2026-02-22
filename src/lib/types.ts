export type Tool =
    | "select"
    | "freehand"
    | "line"
    | "arrow"
    | "rectangle"
    | "ellipse"
    | "diamond"
    | "text"
    | "sticky"
    | "eraser"
    | "pan";

export type FontFamily = "Inter" | "Comic Sans MS" | "Courier New" | "Georgia" | "Virgil";

export type FontWeight = "normal" | "bold";

export type FontStyle = "normal" | "italic";

export type TextAlign = "left" | "center" | "right";

export interface Point {
    x: number;
    y: number;
}

export interface CanvasElement {
    id: string;
    type: Tool;
    x: number;
    y: number;
    width: number;
    height: number;
    points?: Point[];
    text?: string;
    strokeColor: string;
    fillColor: string;
    strokeWidth: number;
    opacity: number;
    fontSize?: number;
    fontFamily?: FontFamily;
    fontWeight?: FontWeight;
    fontStyle?: FontStyle;
    textAlign?: TextAlign;
    rotation: number;
    isSelected?: boolean;
    roughness?: number;
    stickyColor?: string;
}

export interface Document {
    id: string;
    title: string;
    user_id: string;
    elements: CanvasElement[];
    thumbnail?: string;
    created_at: string;
    updated_at: string;
}

export interface CanvasState {
    elements: CanvasElement[];
    selectedTool: Tool;
    selectedElementIds: string[];
    strokeColor: string;
    fillColor: string;
    strokeWidth: number;
    opacity: number;
    fontSize: number;
    fontFamily: FontFamily;
    fontWeight: FontWeight;
    fontStyle: FontStyle;
    textAlign: TextAlign;
    roughness: number;
    zoom: number;
    panOffset: Point;
    isDrawing: boolean;
    documentId: string | null;
    documentTitle: string;
    isDirty: boolean;
    history: CanvasElement[][];
    historyIndex: number;
    stickyColor: string;
}
