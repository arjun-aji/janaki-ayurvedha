'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Bold, Code, Heading2, Heading3, ImagePlus, Italic, List, ListOrdered, Quote } from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = 'Write detailed educational article content...'
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [sourceMode, setSourceMode] = useState(false);

  useEffect(() => {
    if (!sourceMode && editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value, sourceMode]);

  const exec = (command: string, commandValue?: string) => {
    if (sourceMode) return;
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const insertImagePrompt = () => {
    const url = window.prompt(
      'Enter image URL (e.g. https://pub-a948265a0c83439785a702f698d4b25b.r2.dev/site/ayurveda-way.jpg):',
      'https://pub-a948265a0c83439785a702f698d4b25b.r2.dev/site/ayurveda-way.jpg'
    );
    if (url && url.trim()) {
      exec('insertHTML', `<img src="${url.trim()}" alt="Ayurvedic illustration" />`);
    }
  };

  return (
    <div className="rounded-xl border border-ink/15 bg-white overflow-hidden">
      {/* Formatting Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-ink/10 bg-cream/70">
        <button
          type="button"
          onClick={() => exec('formatBlock', 'H2')}
          title="Heading 2"
          className="p-1.5 rounded hover:bg-sage text-ink/80"
        >
          <Heading2 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('formatBlock', 'H3')}
          title="Heading 3"
          className="p-1.5 rounded hover:bg-sage text-ink/80"
        >
          <Heading3 className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('bold')}
          title="Bold"
          className="p-1.5 rounded hover:bg-sage text-ink/80"
        >
          <Bold className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('italic')}
          title="Italic"
          className="p-1.5 rounded hover:bg-sage text-ink/80"
        >
          <Italic className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('insertUnorderedList')}
          title="Bullet List"
          className="p-1.5 rounded hover:bg-sage text-ink/80"
        >
          <List className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('insertOrderedList')}
          title="Numbered List"
          className="p-1.5 rounded hover:bg-sage text-ink/80"
        >
          <ListOrdered className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => exec('formatBlock', 'BLOCKQUOTE')}
          title="Quote"
          className="p-1.5 rounded hover:bg-sage text-ink/80"
        >
          <Quote className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={insertImagePrompt}
          title="Insert Image URL"
          className="p-1.5 rounded hover:bg-sage text-ink/80"
        >
          <ImagePlus className="w-4 h-4" />
        </button>

        <button
          type="button"
          onClick={() => setSourceMode((prev) => !prev)}
          className={`ml-auto inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium ${
            sourceMode ? 'bg-forest text-white' : 'hover:bg-sage text-ink/75'
          }`}
        >
          <Code className="w-3.5 h-3.5" />
          <span>{sourceMode ? 'Visual' : 'HTML'}</span>
        </button>
      </div>

      {sourceMode ? (
        <textarea
          rows={10}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full p-3.5 font-mono text-xs text-ink focus:outline-none"
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={(e) => onChange(e.currentTarget.innerHTML)}
          data-placeholder={placeholder}
          className="min-h-[210px] max-h-[420px] overflow-y-auto p-4 text-sm text-ink leading-relaxed focus:outline-none [&_h2]:font-serif [&_h2]:text-xl [&_h2]:font-bold [&_h2]:mt-3 [&_h2]:mb-1 [&_h3]:font-serif [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-forest [&_h3]:mt-2 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_blockquote]:border-l-4 [&_blockquote]:border-forest [&_blockquote]:pl-3 [&_blockquote]:italic [&_img]:max-h-48 [&_img]:rounded-lg [&_img]:my-2"
        />
      )}
    </div>
  );
};
