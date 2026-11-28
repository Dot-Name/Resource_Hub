import Link from '@tiptap/extension-link';
import Table from '@tiptap/extension-table';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TableRow from '@tiptap/extension-table-row';
import Underline from '@tiptap/extension-underline';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, ClipboardCopy, Code2, Heading1, Heading2, Heading3, Italic, Link2, List, ListOrdered, Redo2, Table2, Trash2, Underline as UnderlineIcon, Undo2, Pilcrow } from 'lucide-react';
import toast from 'react-hot-toast';
import { copyText } from '../utils/clipboard';

function Btn({ label, active, onClick, icon: Icon, text }) {
  return (
    <button type="button" title={label} aria-label={label} onMouseDown={(e) => e.preventDefault()} onClick={onClick}
      className={`inline-flex h-9 min-w-[2.25rem] items-center justify-center rounded-md px-1.5 text-xs font-medium ${active ? 'bg-indigo-100 text-indigo-700' : 'text-slate-600 hover:bg-slate-200'}`}>
      {Icon ? <Icon className="h-4 w-4" /> : text}
    </button>
  );
}

export default function RichTextEditor({ value, onChange }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3] } }),
      Underline,
      Link.configure({ openOnClick: false, autolink: true }),
      Table.configure({ resizable: false }),
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: value || '',
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? '' : e.getHTML()),
    editorProps: { attributes: { class: 'rich', 'data-placeholder': 'Type or paste your content here…' } },
  });
  if (!editor) return null;
  const c = () => editor.chain().focus();

  const setLink = () => {
    const prev = editor.getAttributes('link').href || 'https://';
    const url = window.prompt('Link URL (leave empty to remove)', prev);
    if (url === null) return;
    if (url === '') return c().unsetLink().run();
    if (!/^(https?:\/\/|mailto:)/i.test(url)) return toast.error('Link must start with http://, https:// or mailto:');
    c().extendMarkRange('link').setLink({ href: url }).run();
  };

  const copyAll = async () => {
    const ok = await copyText(editor.getText({ blockSeparator: '\n' }), editor.getHTML());
    ok ? toast.success('Content copied') : toast.error('Copy failed');
  };

  const inTable = editor.isActive('table');
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#18181b] focus-within:border-[#e11d48] focus-within:ring-2 focus-within:ring-red-950/60">
      <div className="flex flex-wrap items-center gap-0.5 border-b border-slate-200 bg-slate-100 px-2 py-1.5">
        <Btn label="Bold" icon={Bold} active={editor.isActive('bold')} onClick={() => c().toggleBold().run()} />
        <Btn label="Italic" icon={Italic} active={editor.isActive('italic')} onClick={() => c().toggleItalic().run()} />
        <Btn label="Underline" icon={UnderlineIcon} active={editor.isActive('underline')} onClick={() => c().toggleUnderline().run()} />
        <span className="mx-1 h-5 w-px bg-slate-300" />
        <Btn label="Paragraph" icon={Pilcrow} active={editor.isActive('paragraph')} onClick={() => c().setParagraph().run()} />
        <Btn label="Heading 1" icon={Heading1} active={editor.isActive('heading', { level: 1 })} onClick={() => c().toggleHeading({ level: 1 }).run()} />
        <Btn label="Heading 2" icon={Heading2} active={editor.isActive('heading', { level: 2 })} onClick={() => c().toggleHeading({ level: 2 }).run()} />
        <Btn label="Heading 3" icon={Heading3} active={editor.isActive('heading', { level: 3 })} onClick={() => c().toggleHeading({ level: 3 }).run()} />
        <span className="mx-1 h-5 w-px bg-slate-300" />
        <Btn label="Bullet list" icon={List} active={editor.isActive('bulletList')} onClick={() => c().toggleBulletList().run()} />
        <Btn label="Numbered list" icon={ListOrdered} active={editor.isActive('orderedList')} onClick={() => c().toggleOrderedList().run()} />
        <Btn label="Code block" icon={Code2} active={editor.isActive('codeBlock')} onClick={() => c().toggleCodeBlock().run()} />
        <Btn label="Link" icon={Link2} active={editor.isActive('link')} onClick={setLink} />
        <Btn label="Insert table" icon={Table2} onClick={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} />
        {inTable && (
          <>
            <Btn label="Add row below" text="+Row" onClick={() => c().addRowAfter().run()} />
            <Btn label="Add column right" text="+Col" onClick={() => c().addColumnAfter().run()} />
            <Btn label="Delete row" text="−Row" onClick={() => c().deleteRow().run()} />
            <Btn label="Delete column" text="−Col" onClick={() => c().deleteColumn().run()} />
            <Btn label="Delete table" icon={Trash2} onClick={() => c().deleteTable().run()} />
          </>
        )}
        <span className="mx-1 h-5 w-px bg-slate-300" />
        <Btn label="Undo" icon={Undo2} onClick={() => c().undo().run()} />
        <Btn label="Redo" icon={Redo2} onClick={() => c().redo().run()} />
        <Btn label="Copy content" icon={ClipboardCopy} onClick={copyAll} />
      </div>
      <div className="rich-editor max-h-[70vh] overflow-y-auto">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
