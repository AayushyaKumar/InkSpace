# 🎨 InkSpace — Modern Drawing & Whiteboard App

A beautiful, feature-rich infinite canvas whiteboard built with Next.js, TypeScript, Tailwind CSS, and Supabase.

## ✨ Features

### Drawing Tools

- ✏️ **Freehand Drawing** — Smooth, pressure-sensitive strokes using perfect-freehand
- 📐 **Shapes** — Rectangle, Ellipse, Diamond with fill and border
- ➡️ **Lines & Arrows** — Connect ideas with lines and directional arrows
- 📝 **Rich Text** — Add text with custom fonts, sizes, bold, italic, alignment
- 📌 **Sticky Notes** — Color-coded sticky notes for quick annotations
- 🧹 **Eraser** — Click or drag to erase elements
- ✋ **Pan & Zoom** — Navigate infinite canvas with scroll and zoom

### Styling Controls

- 🎨 Full color palette for stroke and fill
- 📏 Adjustable stroke width (1–20px)
- 🔲 Opacity control
- 🔤 Font family selection (Inter, Comic Sans, Monospace, Georgia, Handwriting)
- ↔️ Text alignment (left, center, right)

### Document Management

- 💾 **Save to Cloud** — Sign in to save documents to Supabase
- 📂 **Dashboard** — View, search, and manage all your documents
- 📥 **Export as PNG** — Download your canvas as an image
- 🔄 **Undo/Redo** — Full history support (Ctrl+Z / Ctrl+Shift+Z)
- 🗑️ **Clear Canvas** — Start fresh anytime

### Authentication

- 🔐 **Sign In / Sign Up** — Email & password via Supabase Auth
- 👻 **Guest Mode** — Draw without signing in (no save)
- 🔒 **Row Level Security** — Documents are private to each user

## 🛠️ Tech Stack

| Tech                 | Purpose                          |
| -------------------- | -------------------------------- |
| **Next.js 16**       | React framework with App Router  |
| **TypeScript**       | Type safety                      |
| **Tailwind CSS**     | Utility-first styling            |
| **Supabase**         | Auth + PostgreSQL database       |
| **Zustand**          | Lightweight state management     |
| **perfect-freehand** | Smooth freehand stroke rendering |
| **Lucide React**     | Beautiful icon set               |

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run the schema in `supabase/schema.sql`
3. Copy your project URL and anon key from **Settings > API**

### 3. Configure Environment Variables

Edit `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### 4. Run Development Server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## ⌨️ Keyboard Shortcuts

| Key            | Action              |
| -------------- | ------------------- |
| `V`            | Select tool         |
| `P`            | Pencil (freehand)   |
| `L`            | Line                |
| `A`            | Arrow               |
| `R`            | Rectangle           |
| `O`            | Ellipse             |
| `D`            | Diamond             |
| `T`            | Text                |
| `S`            | Sticky note         |
| `E`            | Eraser              |
| `H`            | Pan (hand)          |
| `Ctrl+Z`       | Undo                |
| `Ctrl+Shift+Z` | Redo                |
| `Delete`       | Delete selected     |
| `Escape`       | Cancel text editing |
