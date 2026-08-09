import { useRef, useEffect } from "react";
import { Bold, Italic, Underline, List, ListOrdered } from "lucide-react";

export default function RichTextEditor({ value, onChange, placeholder }) {
  const editorRef = useRef(null);
  const isFirstRender = useRef(true);

  // Only sync external value into the DOM on first mount / when it changes
  // from outside (e.g. loading existing data) - not on every keystroke,
  // otherwise the cursor jumps to the start on every character typed.
  useEffect(() => {
    if (isFirstRender.current && editorRef.current) {
      editorRef.current.innerHTML = value || "";
      isFirstRender.current = false;
    }
  }, [value]);

  const exec = (command) => {
    document.execCommand(command, false, null);
    editorRef.current?.focus();
    handleInput();
  };

  const handleInput = () => {
    onChange(editorRef.current?.innerHTML || "");
  };

  return (
    <div className="border rounded">
      <div className="d-flex gap-1 border-bottom p-2 bg-light">
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("bold")}
          title="Bold"
        >
          <Bold size={14} />
        </button>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("italic")}
          title="Italic"
        >
          <Italic size={14} />
        </button>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("underline")}
          title="Underline"
        >
          <Underline size={14} />
        </button>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("insertUnorderedList")}
          title="Bullet list"
        >
          <List size={14} />
        </button>
        <button
          type="button"
          className="btn btn-sm btn-outline-secondary"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => exec("insertOrderedList")}
          title="Numbered list"
        >
          <ListOrdered size={14} />
        </button>
      </div>

      <div
        ref={editorRef}
        className="form-control"
        style={{ minHeight: "120px", border: "none", overflowY: "auto" }}
        contentEditable
        onInput={handleInput}
        data-placeholder={placeholder}
      />

      <style>{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #6c757d;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
}