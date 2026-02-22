"use client";

import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { User } from "@supabase/supabase-js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Plus,
    FileText,
    Trash2,
    Clock,
    ArrowLeft,
    LogOut,
    Pencil,
    Search,
    Sparkles,
} from "lucide-react";

interface DocumentRecord {
    id: string;
    title: string;
    created_at: string;
    updated_at: string;
}

export default function DashboardPage() {
    const [user, setUser] = useState<User | null>(null);
    const [documents, setDocuments] = useState<DocumentRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [deleting, setDeleting] = useState<string | null>(null);
    const supabase = createClient();
    const router = useRouter();

    useEffect(() => {
        async function init() {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push("/canvas");
                return;
            }
            setUser(user);

            const { data, error } = await supabase
                .from("documents")
                .select("id, title, created_at, updated_at")
                .eq("user_id", user.id)
                .order("updated_at", { ascending: false });

            if (!error && data) {
                setDocuments(data);
            }
            setLoading(false);
        }
        init();
    }, [supabase, router]);

    const handleDelete = async (id: string) => {
        setDeleting(id);
        const { error } = await supabase.from("documents").delete().eq("id", id);
        if (!error) {
            setDocuments((docs) => docs.filter((d) => d.id !== id));
        }
        setDeleting(null);
    };

    const handleNewDocument = () => {
        router.push("/canvas");
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push("/");
    };

    const filteredDocs = documents.filter((d) =>
        d.title.toLowerCase().includes(search.toLowerCase())
    );

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const hours = diff / (1000 * 60 * 60);
        const days = hours / 24;

        if (hours < 1) return "Just now";
        if (hours < 24) return `${Math.floor(hours)}h ago`;
        if (days < 7) return `${Math.floor(days)}d ago`;
        return date.toLocaleDateString();
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#09090f] flex items-center justify-center">
                <div className="w-8 h-8 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#09090f]">
            {/* Background effects */}
            <div className="fixed inset-0 pointer-events-none">
                <div className="absolute top-0 right-1/3 w-[400px] h-[400px] bg-indigo-600/5 rounded-full blur-[120px]" />
                <div className="absolute bottom-0 left-1/3 w-[400px] h-[400px] bg-purple-600/5 rounded-full blur-[120px]" />
            </div>

            {/* Header */}
            <header className="relative z-10 border-b border-white/5 bg-[#09090f]/80 backdrop-blur-xl">
                <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/" className="flex items-center gap-2">
                            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                                    <path d="M12 19l7-7 3 3-7 7-3-3z" />
                                    <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                                </svg>
                            </div>
                            <span className="text-lg font-bold text-white/80 font-['Outfit']">InkSpace</span>
                        </Link>
                        <div className="w-px h-6 bg-white/10" />
                        <span className="text-white/40 text-sm">My Documents</span>
                    </div>

                    <div className="flex items-center gap-3">
                        {user && (
                            <div className="flex items-center gap-2 mr-2">
                                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
                                    {user.email?.[0].toUpperCase()}
                                </div>
                                <span className="text-white/50 text-sm hidden md:block">{user.email}</span>
                            </div>
                        )}
                        <button
                            onClick={handleSignOut}
                            className="p-2 rounded-xl text-white/40 hover:text-white/60 hover:bg-white/5 transition-all"
                            title="Sign Out"
                        >
                            <LogOut size={18} />
                        </button>
                    </div>
                </div>
            </header>

            {/* Main */}
            <main className="relative z-10 max-w-6xl mx-auto px-6 py-8">
                {/* Actions bar */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-2xl font-bold text-white/90 font-['Outfit']">Your Documents</h1>
                        <p className="text-white/40 text-sm mt-1">
                            {documents.length} document{documents.length !== 1 ? "s" : ""}
                        </p>
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto">
                        <div className="relative flex-1 sm:flex-initial">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search documents..."
                                className="bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-sm text-white/80 outline-none w-full sm:w-64 focus:border-indigo-500/30 transition-colors placeholder:text-white/20"
                            />
                        </div>
                        <button
                            onClick={handleNewDocument}
                            className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl px-4 py-2.5 flex items-center gap-2 text-sm font-medium hover:shadow-lg hover:shadow-indigo-500/20 transition-all duration-300 whitespace-nowrap"
                        >
                            <Plus size={16} />
                            New Canvas
                        </button>
                    </div>
                </div>

                {/* Documents Grid */}
                {filteredDocs.length === 0 ? (
                    <div className="text-center py-20">
                        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/5 mb-6">
                            <Sparkles size={28} className="text-white/20" />
                        </div>
                        <h3 className="text-white/60 text-lg font-medium mb-2">
                            {search ? "No documents found" : "No documents yet"}
                        </h3>
                        <p className="text-white/30 text-sm mb-6">
                            {search
                                ? "Try a different search term"
                                : "Create your first canvas to get started"}
                        </p>
                        {!search && (
                            <button
                                onClick={handleNewDocument}
                                className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl px-6 py-3 text-sm font-medium hover:shadow-lg hover:shadow-indigo-500/25 transition-all duration-300"
                            >
                                Create First Canvas
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {filteredDocs.map((doc) => (
                            <div
                                key={doc.id}
                                className="group bg-white/[0.02] border border-white/5 rounded-2xl overflow-hidden hover:border-white/10 hover:bg-white/[0.04] transition-all duration-300"
                            >
                                {/* Preview area */}
                                <Link href={`/canvas?doc=${doc.id}`}>
                                    <div className="h-40 bg-[#0d0d1a] relative overflow-hidden cursor-pointer">
                                        <div className="absolute inset-0 opacity-[0.03]"
                                            style={{
                                                backgroundImage: `linear-gradient(rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.2) 1px, transparent 1px)`,
                                                backgroundSize: '20px 20px',
                                            }}
                                        />

                                        <div className="absolute inset-0 flex items-center justify-center">
                                            <FileText size={32} className="text-white/10" />
                                        </div>

                                        {/* Hover overlay */}
                                        <div className="absolute inset-0 bg-indigo-500/0 group-hover:bg-indigo-500/5 transition-colors duration-300 flex items-center justify-center">
                                            <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                <div className="bg-white/10 backdrop-blur-sm rounded-xl px-4 py-2 flex items-center gap-2 text-white/70 text-sm">
                                                    <Pencil size={14} />
                                                    Open
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Link>

                                {/* Info */}
                                <div className="px-4 py-3 flex items-center justify-between">
                                    <div className="min-w-0">
                                        <h3 className="text-white/80 text-sm font-medium truncate">
                                            {doc.title || "Untitled"}
                                        </h3>
                                        <div className="flex items-center gap-1 mt-1 text-white/30 text-xs">
                                            <Clock size={10} />
                                            {formatDate(doc.updated_at)}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleDelete(doc.id)}
                                        disabled={deleting === doc.id}
                                        className="p-2 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                                        title="Delete"
                                    >
                                        {deleting === doc.id ? (
                                            <div className="w-4 h-4 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                                        ) : (
                                            <Trash2 size={14} />
                                        )}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
