"use client";

import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useEffect, Suspense } from "react";
import { createClient } from "@/lib/supabase/client";
import { useCanvasStore } from "@/store/canvasStore";
import Toolbar from "@/components/Toolbar";
import StylePanel from "@/components/StylePanel";
import Header from "@/components/Header";

const Canvas = dynamic(() => import("@/components/Canvas"), { ssr: false });

function CanvasLoader() {
    const searchParams = useSearchParams();
    const docId = searchParams.get("doc");
    const supabase = createClient();
    const { setElements, setDocumentId, setDocumentTitle, setIsDirty } =
        useCanvasStore();

    useEffect(() => {
        async function loadDocument() {
            if (!docId) return;

            const { data, error } = await supabase
                .from("documents")
                .select("*")
                .eq("id", docId)
                .single();

            if (!error && data) {
                const elements =
                    typeof data.elements === "string"
                        ? JSON.parse(data.elements)
                        : data.elements;
                setElements(elements || []);
                setDocumentId(data.id);
                setDocumentTitle(data.title);
                setIsDirty(false);
            }
        }

        loadDocument();
    }, [docId, supabase, setElements, setDocumentId, setDocumentTitle, setIsDirty]);

    return null;
}

export default function CanvasPage() {
    return (
        <div className="h-screen w-screen overflow-hidden bg-[#0d0d1a]">
            <Suspense>
                <CanvasLoader />
            </Suspense>
            <Canvas />
            <Toolbar />
            <StylePanel />
            <Header />
        </div>
    );
}
