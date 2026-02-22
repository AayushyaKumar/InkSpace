"use client";

import React, { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useCanvasStore } from "@/store/canvasStore";
import { User } from "@supabase/supabase-js";
import {
    Save,
    FolderOpen,
    LogIn,
    LogOut,
    User as UserIcon,
    FileText,
    Download,
    Menu,
    X,
} from "lucide-react";
import AuthModal from "./AuthModal";

export default function Header() {
    const [user, setUser] = useState<User | null>(null);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [showMenu, setShowMenu] = useState(false);
    const [saving, setSaving] = useState(false);
    const [notification, setNotification] = useState("");
    const supabase = createClient();

    const {
        documentTitle,
        setDocumentTitle,
        documentId,
        setDocumentId,
        elements,
        setElements,
        isDirty,
        setIsDirty,
    } = useCanvasStore();

    useEffect(() => {
        supabase.auth.getUser().then(({ data }) => {
            setUser(data.user);
        });

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
        });

        return () => subscription.unsubscribe();
    }, [supabase.auth]);

    const showNotification = (msg: string) => {
        setNotification(msg);
        setTimeout(() => setNotification(""), 3000);
    };

    const handleSave = useCallback(async () => {
        if (!user) {
            setShowAuthModal(true);
            return;
        }

        setSaving(true);
        try {
            if (documentId) {
                const { error } = await supabase
                    .from("documents")
                    .update({
                        title: documentTitle,
                        elements: elements,
                    })
                    .eq("id", documentId);

                if (error) throw error;
                showNotification("Document saved!");
            } else {
                const { data, error } = await supabase
                    .from("documents")
                    .insert({
                        title: documentTitle,
                        user_id: user.id,
                        elements: elements,
                    })
                    .select()
                    .single();

                if (error) throw error;
                setDocumentId(data.id);
                showNotification("Document created!");
            }
            setIsDirty(false);
        } catch (err: unknown) {
            const message = err instanceof Error
                ? err.message
                : (err as { message?: string })?.message || JSON.stringify(err);
            console.error("Save error:", message, err);
            showNotification(`Failed to save: ${message}`);
        } finally {
            setSaving(false);
        }
    }, [user, documentId, documentTitle, elements, supabase, setDocumentId, setIsDirty]);

    const handleExportPNG = () => {
        const canvas = document.querySelector("canvas");
        if (!canvas) return;
        const link = document.createElement("a");
        link.download = `${documentTitle}.png`;
        link.href = canvas.toDataURL();
        link.click();
        showNotification("Exported as PNG!");
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        setUser(null);
        setShowMenu(false);
        showNotification("Signed out successfully");
    };

    return (
        <>
            <header className="absolute top-4 right-4 z-50 flex items-center gap-3">
                {/* Document Title */}
                <div className="bg-[#1a1a2e]/90 backdrop-blur-xl border border-white/10 rounded-xl px-3 py-1.5 flex items-center gap-2">
                    <FileText size={14} className="text-white/40" />
                    <input
                        type="text"
                        value={documentTitle}
                        onChange={(e) => setDocumentTitle(e.target.value)}
                        className="bg-transparent text-white/80 text-sm outline-none w-32 placeholder:text-white/30"
                        placeholder="Untitled"
                    />
                    {isDirty && (
                        <div className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" title="Unsaved changes" />
                    )}
                </div>

                {/* Save Button */}
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-indigo-500/20 backdrop-blur-xl border border-indigo-500/30 text-indigo-400 hover:bg-indigo-500/30 rounded-xl px-3 py-2 flex items-center gap-2 transition-all duration-200 text-sm disabled:opacity-50"
                >
                    <Save size={14} />
                    {saving ? "Saving..." : "Save"}
                </button>

                {/* Export */}
                <button
                    onClick={handleExportPNG}
                    className="bg-[#1a1a2e]/90 backdrop-blur-xl border border-white/10 text-white/60 hover:text-white/80 hover:bg-white/5 rounded-xl p-2 transition-all duration-200"
                    title="Export as PNG"
                >
                    <Download size={16} />
                </button>

                {/* Auth / Menu */}
                {user ? (
                    <div className="relative">
                        <button
                            onClick={() => setShowMenu(!showMenu)}
                            className="bg-[#1a1a2e]/90 backdrop-blur-xl border border-white/10 rounded-xl p-2 text-white/60 hover:text-white/80 transition-all duration-200 flex items-center gap-2"
                        >
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                                {user.email?.[0].toUpperCase()}
                            </div>
                        </button>

                        {showMenu && (
                            <div className="absolute right-0 top-12 bg-[#1a1a2e]/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl shadow-black/40 w-64 overflow-hidden">
                                <div className="px-4 py-3 border-b border-white/5">
                                    <p className="text-white/80 text-sm font-medium truncate">{user.email}</p>
                                    <p className="text-white/40 text-xs mt-0.5">Signed in</p>
                                </div>
                                <a
                                    href="/dashboard"
                                    className="flex items-center gap-3 px-4 py-3 text-white/60 hover:text-white/80 hover:bg-white/5 transition-colors text-sm"
                                >
                                    <FolderOpen size={16} />
                                    My Documents
                                </a>
                                <button
                                    onClick={handleSignOut}
                                    className="w-full flex items-center gap-3 px-4 py-3 text-red-400/80 hover:text-red-400 hover:bg-red-500/5 transition-colors text-sm"
                                >
                                    <LogOut size={16} />
                                    Sign Out
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <button
                        onClick={() => setShowAuthModal(true)}
                        className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl px-4 py-2 flex items-center gap-2 transition-all duration-200 hover:shadow-lg hover:shadow-indigo-500/20 text-sm font-medium"
                    >
                        <LogIn size={14} />
                        Sign In
                    </button>
                )}
            </header>

            {/* Notification Toast */}
            {notification && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] bg-[#1a1a2e]/95 backdrop-blur-xl border border-white/10 text-white/80 px-6 py-3 rounded-xl shadow-2xl shadow-black/40 text-sm animate-in slide-in-from-bottom-2 duration-300">
                    {notification}
                </div>
            )}

            {/* Auth Modal */}
            {showAuthModal && (
                <AuthModal
                    onClose={() => setShowAuthModal(false)}
                    onSuccess={(u) => {
                        setUser(u);
                        setShowAuthModal(false);
                        showNotification("Signed in successfully!");
                    }}
                />
            )}
        </>
    );
}
