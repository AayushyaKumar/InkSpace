import getStroke from "perfect-freehand";
import { CanvasElement, Point } from "@/lib/types";

export function getSvgPathFromStroke(stroke: number[][]): string {
    if (!stroke.length) return "";
    const d = stroke.reduce(
        (acc, [x0, y0], i, arr) => {
            const [x1, y1] = arr[(i + 1) % arr.length];
            acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2);
            return acc;
        },
        ["M", ...stroke[0], "Q"]
    );
    d.push("Z");
    return d.join(" ");
}

export function getFreehandPath(points: Point[], strokeWidth: number): string {
    const stroke = getStroke(
        points.map((p) => [p.x, p.y]),
        {
            size: strokeWidth * 2,
            thinning: 0.5,
            smoothing: 0.5,
            streamline: 0.5,
        }
    );
    return getSvgPathFromStroke(stroke);
}

export function getElementAtPosition(
    x: number,
    y: number,
    elements: CanvasElement[]
): CanvasElement | null {
    // Iterate in reverse to get the topmost element first
    for (let i = elements.length - 1; i >= 0; i--) {
        const el = elements[i];
        if (isPointInsideElement(x, y, el)) {
            return el;
        }
    }
    return null;
}

function isPointInsideElement(
    px: number,
    py: number,
    el: CanvasElement
): boolean {
    const margin = 8;

    switch (el.type) {
        case "freehand": {
            if (!el.points) return false;
            for (const p of el.points) {
                const dist = Math.sqrt((px - p.x) ** 2 + (py - p.y) ** 2);
                if (dist < el.strokeWidth + margin) return true;
            }
            return false;
        }
        case "line":
        case "arrow": {
            const x1 = el.x;
            const y1 = el.y;
            const x2 = el.x + el.width;
            const y2 = el.y + el.height;
            const dist = pointToLineDistance(px, py, x1, y1, x2, y2);
            return dist < el.strokeWidth + margin;
        }
        case "rectangle":
        case "text":
        case "sticky": {
            const minX = Math.min(el.x, el.x + el.width);
            const maxX = Math.max(el.x, el.x + el.width);
            const minY = Math.min(el.y, el.y + el.height);
            const maxY = Math.max(el.y, el.y + el.height);
            return (
                px >= minX - margin &&
                px <= maxX + margin &&
                py >= minY - margin &&
                py <= maxY + margin
            );
        }
        case "ellipse": {
            const cx = el.x + el.width / 2;
            const cy = el.y + el.height / 2;
            const rx = Math.abs(el.width) / 2 + margin;
            const ry = Math.abs(el.height) / 2 + margin;
            return ((px - cx) ** 2) / (rx ** 2) + ((py - cy) ** 2) / (ry ** 2) <= 1;
        }
        case "diamond": {
            const cx = el.x + el.width / 2;
            const cy = el.y + el.height / 2;
            const hw = Math.abs(el.width) / 2 + margin;
            const hh = Math.abs(el.height) / 2 + margin;
            return Math.abs(px - cx) / hw + Math.abs(py - cy) / hh <= 1;
        }
        default:
            return false;
    }
}

function pointToLineDistance(
    px: number,
    py: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number
): number {
    const A = px - x1;
    const B = py - y1;
    const C = x2 - x1;
    const D = y2 - y1;
    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;
    if (lenSq !== 0) param = dot / lenSq;
    let xx: number, yy: number;
    if (param < 0) {
        xx = x1;
        yy = y1;
    } else if (param > 1) {
        xx = x2;
        yy = y2;
    } else {
        xx = x1 + param * C;
        yy = y1 + param * D;
    }
    return Math.sqrt((px - xx) ** 2 + (py - yy) ** 2);
}

export function getCanvasPoint(
    clientX: number,
    clientY: number,
    canvas: HTMLCanvasElement,
    zoom: number,
    panOffset: Point
): Point {
    const rect = canvas.getBoundingClientRect();
    return {
        x: (clientX - rect.left) / zoom - panOffset.x,
        y: (clientY - rect.top) / zoom - panOffset.y,
    };
}

export function drawElement(
    ctx: CanvasRenderingContext2D,
    el: CanvasElement,
    isSelected: boolean
) {
    ctx.save();
    ctx.globalAlpha = el.opacity;

    switch (el.type) {
        case "freehand":
            drawFreehand(ctx, el);
            break;
        case "line":
            drawLine(ctx, el);
            break;
        case "arrow":
            drawArrow(ctx, el);
            break;
        case "rectangle":
            drawRectangle(ctx, el);
            break;
        case "ellipse":
            drawEllipse(ctx, el);
            break;
        case "diamond":
            drawDiamond(ctx, el);
            break;
        case "text":
            drawText(ctx, el);
            break;
        case "sticky":
            drawSticky(ctx, el);
            break;
    }

    if (isSelected) {
        drawSelectionBox(ctx, el);
    }

    ctx.restore();
}

function drawFreehand(ctx: CanvasRenderingContext2D, el: CanvasElement) {
    if (!el.points || el.points.length === 0) return;
    const pathData = getFreehandPath(el.points, el.strokeWidth);
    const path = new Path2D(pathData);
    ctx.fillStyle = el.strokeColor;
    ctx.fill(path);
}

function drawLine(ctx: CanvasRenderingContext2D, el: CanvasElement) {
    ctx.beginPath();
    ctx.moveTo(el.x, el.y);
    ctx.lineTo(el.x + el.width, el.y + el.height);
    ctx.strokeStyle = el.strokeColor;
    ctx.lineWidth = el.strokeWidth;
    ctx.lineCap = "round";
    ctx.stroke();
}

function drawArrow(ctx: CanvasRenderingContext2D, el: CanvasElement) {
    const endX = el.x + el.width;
    const endY = el.y + el.height;

    ctx.beginPath();
    ctx.moveTo(el.x, el.y);
    ctx.lineTo(endX, endY);
    ctx.strokeStyle = el.strokeColor;
    ctx.lineWidth = el.strokeWidth;
    ctx.lineCap = "round";
    ctx.stroke();

    // Draw arrowhead
    const angle = Math.atan2(el.height, el.width);
    const headLen = 15 + el.strokeWidth * 2;
    ctx.beginPath();
    ctx.moveTo(endX, endY);
    ctx.lineTo(
        endX - headLen * Math.cos(angle - Math.PI / 6),
        endY - headLen * Math.sin(angle - Math.PI / 6)
    );
    ctx.moveTo(endX, endY);
    ctx.lineTo(
        endX - headLen * Math.cos(angle + Math.PI / 6),
        endY - headLen * Math.sin(angle + Math.PI / 6)
    );
    ctx.stroke();
}

function drawRectangle(ctx: CanvasRenderingContext2D, el: CanvasElement) {
    const radius = 8;
    const x = el.x;
    const y = el.y;
    const w = el.width;
    const h = el.height;

    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();

    if (el.fillColor && el.fillColor !== "transparent") {
        ctx.fillStyle = el.fillColor;
        ctx.fill();
    }
    ctx.strokeStyle = el.strokeColor;
    ctx.lineWidth = el.strokeWidth;
    ctx.stroke();
}

function drawEllipse(ctx: CanvasRenderingContext2D, el: CanvasElement) {
    ctx.beginPath();
    ctx.ellipse(
        el.x + el.width / 2,
        el.y + el.height / 2,
        Math.abs(el.width) / 2,
        Math.abs(el.height) / 2,
        0,
        0,
        Math.PI * 2
    );
    if (el.fillColor && el.fillColor !== "transparent") {
        ctx.fillStyle = el.fillColor;
        ctx.fill();
    }
    ctx.strokeStyle = el.strokeColor;
    ctx.lineWidth = el.strokeWidth;
    ctx.stroke();
}

function drawDiamond(ctx: CanvasRenderingContext2D, el: CanvasElement) {
    const cx = el.x + el.width / 2;
    const cy = el.y + el.height / 2;
    const hw = el.width / 2;
    const hh = el.height / 2;

    ctx.beginPath();
    ctx.moveTo(cx, cy - hh);
    ctx.lineTo(cx + hw, cy);
    ctx.lineTo(cx, cy + hh);
    ctx.lineTo(cx - hw, cy);
    ctx.closePath();

    if (el.fillColor && el.fillColor !== "transparent") {
        ctx.fillStyle = el.fillColor;
        ctx.fill();
    }
    ctx.strokeStyle = el.strokeColor;
    ctx.lineWidth = el.strokeWidth;
    ctx.stroke();
}

function drawText(ctx: CanvasRenderingContext2D, el: CanvasElement) {
    if (!el.text) return;
    const fontSize = el.fontSize || 20;
    const fontFamily = el.fontFamily || "Inter";
    const fontWeight = el.fontWeight || "normal";
    const fontStyleStr = el.fontStyle || "normal";

    ctx.font = `${fontStyleStr} ${fontWeight} ${fontSize}px ${fontFamily}`;
    ctx.fillStyle = el.strokeColor;
    ctx.textAlign = (el.textAlign as CanvasTextAlign) || "left";
    ctx.textBaseline = "top";

    const lines = el.text.split("\n");
    const lineHeight = fontSize * 1.3;
    let textX = el.x;
    if (el.textAlign === "center") textX = el.x + el.width / 2;
    if (el.textAlign === "right") textX = el.x + el.width;

    lines.forEach((line, i) => {
        ctx.fillText(line, textX, el.y + i * lineHeight);
    });
}

function drawSticky(ctx: CanvasRenderingContext2D, el: CanvasElement) {
    const w = el.width || 200;
    const h = el.height || 200;

    // Draw shadow
    ctx.shadowColor = "rgba(0, 0, 0, 0.15)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 4;

    // Draw sticky note body
    ctx.fillStyle = el.stickyColor || "#fef08a";
    ctx.fillRect(el.x, el.y, w, h);
    ctx.shadowColor = "transparent";

    // Draw text on sticky
    if (el.text) {
        const fontSize = el.fontSize || 16;
        const fontFamily = el.fontFamily || "Inter";
        ctx.font = `${fontSize}px ${fontFamily}`;
        ctx.fillStyle = "#1a1a2e";
        ctx.textBaseline = "top";
        const padding = 12;
        const maxWidth = w - padding * 2;
        const lines = wrapText(ctx, el.text, maxWidth);
        const lineHeight = fontSize * 1.4;
        lines.forEach((line, i) => {
            ctx.fillText(line, el.x + padding, el.y + padding + i * lineHeight);
        });
    }
}

function wrapText(
    ctx: CanvasRenderingContext2D,
    text: string,
    maxWidth: number
): string[] {
    const result: string[] = [];
    const paragraphs = text.split("\n");
    for (const para of paragraphs) {
        const words = para.split(" ");
        let line = "";
        for (const word of words) {
            const testLine = line ? `${line} ${word}` : word;
            if (ctx.measureText(testLine).width > maxWidth && line) {
                result.push(line);
                line = word;
            } else {
                line = testLine;
            }
        }
        result.push(line);
    }
    return result;
}

function drawSelectionBox(ctx: CanvasRenderingContext2D, el: CanvasElement) {
    let minX: number, minY: number, w: number, h: number;

    if (el.type === "freehand" && el.points) {
        const xs = el.points.map((p) => p.x);
        const ys = el.points.map((p) => p.y);
        minX = Math.min(...xs) - 8;
        minY = Math.min(...ys) - 8;
        w = Math.max(...xs) - minX + 16;
        h = Math.max(...ys) - minY + 16;
    } else {
        minX = Math.min(el.x, el.x + el.width) - 4;
        minY = Math.min(el.y, el.y + el.height) - 4;
        w = Math.abs(el.width) + 8;
        h = Math.abs(el.height) + 8;
    }

    ctx.strokeStyle = "#6366f1";
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(minX, minY, w, h);
    ctx.setLineDash([]);

    // Corner handles
    const handleSize = 7;
    const corners = [
        [minX, minY],
        [minX + w, minY],
        [minX, minY + h],
        [minX + w, minY + h],
    ];
    corners.forEach(([cx, cy]) => {
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#6366f1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cx, cy, handleSize / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    });
}
