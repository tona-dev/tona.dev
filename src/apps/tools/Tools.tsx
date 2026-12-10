import { useRef, useState } from "react";
import { transforms, type Category } from "./transforms";
import "./tools.css";

export default function Tools() {
  const [category, setCategory] = useState<Category>("text");
  const [input, setInput] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [custom, setCustom] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [textScale, setTextScale] = useState(1);
  const [notice, setNotice] = useState("");
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const outputRef = useRef<HTMLTextAreaElement>(null);
  const action = transforms[category].find((item) => item.id === selected);
  let output = "",
    error = "";
  if (action && input) {
    try {
      output = action.run(input, custom);
    } catch (e) {
      error =
        e instanceof Error ? e.message : "Unable to transform this input.";
    }
  }
  async function paste() {
    try {
      const value = await navigator.clipboard.readText();
      setInput(value);
      setNotice(value ? "Pasted from clipboard." : "Your clipboard is empty.");
    } catch {
      setNotice(
        "Clipboard access is unavailable. Paste directly into the input with Ctrl+V or ⌘V.",
      );
    }
    inputRef.current?.focus();
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(output);
      setNotice("Copied to clipboard.");
    } catch {
      outputRef.current?.focus();
      outputRef.current?.select();
      setNotice(
        "Copy access is unavailable. Output selected: press Ctrl+C or ⌘C.",
      );
    }
  }
  const count = (value: string) =>
    `${[...value].length.toLocaleString()} characters`;
  return (
    <main className="tools-shell">
      <aside className="tools-sidebar" aria-label="Tool categories">
        <a className="tools-brand" href="/tools">
          tools<span>.</span>
        </a>
        <p className="tools-eyebrow">YOUR EVERYDAY TOOLKIT</p>
        <nav aria-label="Categories">
          <button
            aria-pressed={category === "text"}
            onClick={() => {
              setCategory("text");
              setSelected(null);
              setNotice("");
            }}
          >
            <span className="category-symbol" aria-hidden="true">
              Aa
            </span>
            Text<span className="category-count">09</span>
          </button>
          <button
            aria-pressed={category === "numbers"}
            onClick={() => {
              setCategory("numbers");
              setSelected(null);
              setNotice("");
            }}
          >
            <span className="category-symbol" aria-hidden="true">
              #
            </span>
            Numbers<span className="category-count">07</span>
          </button>
        </nav>
        <div className="tools-sidebar-note">
          <span className="local-dot" /> Small tools. Less busywork.
          <p>Everything happens in your browser. Your input stays yours.</p>
        </div>
      </aside>
      <div className="tools-workspace">
        <header className="tools-heading">
          <div>
            <p className="tools-eyebrow">PASTE. TRANSFORM. DONE.</p>
            <h1>
              {category === "text"
                ? "A little order for your text."
                : "Your numbers, your format."}
            </h1>
            <p>
              {category === "text"
                ? "Clean up a messy string in a click. Get on with your day."
                : "Clean digits, add separators, or reformat a phone number."}
            </p>
          </div>
          <span className="tools-local">
            <span className="local-dot" /> Runs locally
          </span>
        </header>
        <section
          className={`tools-editor input-editor ${expanded ? "is-expanded" : ""}`}
          aria-labelledby="input-label"
        >
          <div className="editor-toolbar">
            <label id="input-label" htmlFor="tools-input">
              Input
            </label>
            <div className="editor-actions">
              <button
                onClick={() => setTextScale((v) => Math.max(0.25, v - 0.15))}
                disabled={textScale <= 0.25}
                aria-label="Decrease text size"
              >
                A−
              </button>
              <button
                onClick={() => setTextScale((v) => Math.min(1.5, v + 0.15))}
                disabled={textScale >= 1.5}
                aria-label="Increase text size"
              >
                A+
              </button>
              <button
                aria-expanded={expanded}
                aria-controls="tools-input"
                onClick={() => setExpanded(!expanded)}
              >
                {expanded ? "Collapse" : "Expand"}{" "}
                <span aria-hidden="true">↗</span>
              </button>
              <button className="paste-button tools-primary" onClick={paste}>
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="8" y="3" width="8" height="4" rx="1" />
                  <path d="M8 5H6a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                </svg>
                Paste
              </button>
            </div>
          </div>
          <textarea
            ref={inputRef}
            id="tools-input"
            spellCheck={false}
            style={{
              fontSize: `clamp(${40 * textScale}px, ${8 * textScale}vw, ${96 * textScale}px)`,
            }}
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setNotice("");
            }}
            placeholder="Your text here..."
          />
          <div className="editor-footer">
            <span>{count(input)}</span>
            <button
              disabled={!input}
              onClick={() => {
                setInput("");
                setNotice("");
                inputRef.current?.focus();
              }}
            >
              Clear input
            </button>
          </div>
        </section>
        <section className="tools-transform" aria-labelledby="transform-label">
          <div className="transform-heading">
            <h2 id="transform-label">Transform</h2>
            <span>Choose what you want to do</span>
          </div>
          <div className="transform-options">
            {transforms[category].map((item) => (
              <button
                key={item.id}
                title={item.description}
                aria-pressed={selected === item.id}
                onClick={() => {
                  setSelected(item.id);
                  setNotice("");
                }}
              >
                <span>{item.label}</span>
                <svg
                  className="transform-icon"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  {selected === item.id ? (
                    <path d="m5 12 4 4L19 6" />
                  ) : (
                    <path d="M4 12h16m-6-6 6 6-6 6" />
                  )}
                </svg>
              </button>
            ))}
          </div>
          {selected === "custom" && (
            <label className="custom-characters">
              Characters to remove
              <input
                value={custom}
                onChange={(e) => setCustom(e.target.value)}
                placeholder="e.g. @#$"
              />
            </label>
          )}
          <p className="transform-description">
            {action?.description ||
              "Each transformation uses your original input."}
          </p>
          {error && (
            <p className="tools-error" role="alert">
              {error}
            </p>
          )}
        </section>
        <section
          className="tools-editor output-editor"
          aria-labelledby="output-label"
        >
          <div className="editor-toolbar">
            <label id="output-label" htmlFor="tools-output">
              Output
            </label>
            <button
              className="copy-button tools-primary"
              onClick={copy}
              disabled={!output || !!error}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="9" y="9" width="12" height="12" rx="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              Copy output
            </button>
          </div>
          <textarea
            ref={outputRef}
            id="tools-output"
            readOnly
            style={{ fontSize: 18 }}
            value={output}
            placeholder="Your transformed result will appear here."
          />
          <div className="editor-footer">
            <span>{count(output)}</span>
            <button
              disabled={!action || !input || !!error}
              onClick={() => {
                setInput(output);
                setSelected(null);
                setNotice(
                  "Result moved to input. Choose another transformation.",
                );
                inputRef.current?.focus();
              }}
            >
              Use as input <span aria-hidden="true">↑</span>
            </button>
          </div>
        </section>
        <div className="tools-status" role="status" aria-live="polite">
          {notice}
        </div>
        <footer className="tools-footer">
          <span>
            A small corner of <a href="/">tona.dev</a>
          </span>
        </footer>
      </div>
    </main>
  );
}
