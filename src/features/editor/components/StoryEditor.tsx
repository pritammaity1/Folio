import { useEffect, useRef, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import Dialog from "../../../components/ui/Dialog";
import Button from "../../../components/ui/Button";
import { Icon } from "../../../components/ui/Icon/Icon";
import { getMediaAssets } from "../../media/services/mediaServices";
import { sanitizeEditorialHtml } from "../../../utils/sanitizeHtml";
import type { MediaAsset } from "../../../types/media";
import { cn } from "../../../lib/cn";

interface StoryEditorProps {
  content: string;
  wordCount: number;
  readingTime: number;
  disabled?: boolean;
  onChange: (value: string) => void;
}

type BlockFormat = "p" | "h2" | "h3" | "blockquote";

const blockOptions: Array<{ value: BlockFormat; label: string }> = [
  { value: "p", label: "Paragraph" },
  { value: "h2", label: "Heading" },
  { value: "h3", label: "Subheading" },
  { value: "blockquote", label: "Quote" },
];

function StoryEditor({
  content,
  wordCount,
  readingTime,
  disabled = false,
  onChange,
}: StoryEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);

  const [blockFormat, setBlockFormat] = useState<BlockFormat>("p");
  const [isFocused, setIsFocused] = useState(false);
  const [activeFormats, setActiveFormats] = useState({
    bold: false,
    italic: false,
    unorderedList: false,
    orderedList: false,
  });

  const [linkPopoverOpen, setLinkPopoverOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");

  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [imageAltInput, setImageAltInput] = useState("");
  const [imageUrlError, setImageUrlError] = useState<string | null>(null);
  const [libraryImages, setLibraryImages] = useState<MediaAsset[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState(false);
  const [libraryError, setLibraryError] = useState<string | null>(null);

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor || isFocused) return;
    const sanitized = sanitizeEditorialHtml(content);
    if (editor.innerHTML !== sanitized) {
      editor.innerHTML = sanitized;
    }
  }, [content, isFocused]);

  function syncFormattingState() {
    const editor = editorRef.current;
    if (!editor) return;
    try {
      setActiveFormats({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        unorderedList: document.queryCommandState("insertUnorderedList"),
        orderedList: document.queryCommandState("insertOrderedList"),
      });
    } catch {
      // Ignore queryCommandState errors on unsupported selections
    }

    const selection = window.getSelection();
    if (!selection || !selection.anchorNode || !editor.contains(selection.anchorNode)) {
      return;
    }
    let node: Node | null = selection.anchorNode;
    while (node && node !== editor) {
      if (node.nodeType === Node.ELEMENT_NODE) {
        const tag = (node as HTMLElement).tagName.toLowerCase();
        if (tag === "h2" || tag === "h3" || tag === "blockquote" || tag === "p") {
          setBlockFormat(tag as BlockFormat);
          return;
        }
      }
      node = node.parentNode;
    }
    setBlockFormat("p");
  }

  function saveSelection() {
    const selection = window.getSelection();
    if (
      selection &&
      selection.rangeCount > 0 &&
      editorRef.current?.contains(selection.anchorNode)
    ) {
      savedRangeRef.current = selection.getRangeAt(0).cloneRange();
    }
  }

  function restoreSelection() {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const selection = window.getSelection();
    if (selection && savedRangeRef.current) {
      selection.removeAllRanges();
      selection.addRange(savedRangeRef.current);
    }
  }

  function emitChange() {
    const editor = editorRef.current;
    if (!editor) return;
    onChange(editor.innerHTML);
  }

  function runCommand(
    command:
      | "bold"
      | "italic"
      | "insertUnorderedList"
      | "insertOrderedList"
      | "undo"
      | "redo",
  ) {
    if (disabled) return;
    editorRef.current?.focus();
    document.execCommand(command, false);
    emitChange();
    syncFormattingState();
  }

  function applyBlockFormat(format: BlockFormat) {
    if (disabled) return;
    restoreSelection();
    document.execCommand("formatBlock", false, format);
    setBlockFormat(format);
    emitChange();
    syncFormattingState();
  }

  function handleInsertLink(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = linkUrl.trim();
    if (!trimmed || trimmed === "https://") {
      setLinkPopoverOpen(false);
      return;
    }

    const safeHref = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
    const escapedHref = safeHref.replace(/"/g, "&quot;");

    restoreSelection();
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) {
      document.execCommand("createLink", false, safeHref);
    } else {
      document.execCommand(
        "insertHTML",
        false,
        `<a href="${escapedHref}" target="_blank" rel="noopener noreferrer">${escapedHref}</a>`,
      );
    }

    emitChange();
    setLinkUrl("https://");
    setLinkPopoverOpen(false);
  }

  async function openImagePicker() {
    saveSelection();
    setImageUrlInput("");
    setImageAltInput("");
    setImageUrlError(null);
    setLibraryError(null);
    setImageModalOpen(true);
    setLoadingLibrary(true);

    try {
      const assets = await getMediaAssets();
      setLibraryImages(assets.filter((a) => a.mimeType.startsWith("image/")));
    } catch {
      setLibraryImages([]);
      setLibraryError("Unable to load images from your Media Library.");
    } finally {
      setLoadingLibrary(false);
    }
  }

  function insertImageIntoEditor(url: string, alt = "") {
    const trimmed = url.trim();
    if (!trimmed) return;
    if (!/^(https?:\/\/|\/)/i.test(trimmed)) {
      setImageUrlError("Enter a valid http:// or https:// image URL.");
      return;
    }

    setImageUrlError(null);
    restoreSelection();
    const escapedUrl = trimmed.replace(/"/g, "&quot;");
    const escapedAlt = alt.replace(/"/g, "&quot;");
    document.execCommand(
      "insertHTML",
      false,
      `<img src="${escapedUrl}" alt="${escapedAlt}" /><p><br/></p>`,
    );
    emitChange();
    setImageModalOpen(false);
  }

  const activeToolbarBtnClass =
    "bg-[var(--color-surface)] text-[var(--color-primary)] shadow-[var(--shadow-xs)]";

  const toolbarBtnClass =
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-on-surface-variant)] transition-colors duration-[var(--motion-fast)] hover:bg-[var(--color-surface)] hover:text-[var(--color-on-surface)] disabled:pointer-events-none disabled:opacity-40 sm:h-8 sm:w-8";

  return (
    <section className="mt-10 border-t border-[var(--color-outline-variant)] pt-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]" />
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--color-on-surface)]">
              Story Body
            </p>
          </div>
          <p className="mt-1.5 max-w-[620px] font-body text-[12px] text-[var(--color-on-surface-variant)]">
            Format your story naturally as you write. Insert links or pull
            images directly from your Media Library.
          </p>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums text-[var(--color-on-surface-variant)]">
          <span>{wordCount.toLocaleString()} words</span>
          <span className="h-3.5 w-px bg-[var(--color-outline-variant)]" />
          <span>{readingTime} min read</span>
        </div>
      </div>

      <div
        className={cn(
          "mt-5 overflow-x-clip rounded-[var(--radius-md)] border bg-[var(--color-surface)] transition-[border-color,box-shadow] duration-[var(--motion-fast)]",
          isFocused
            ? "border-[var(--color-primary)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-primary)_10%,transparent)]"
            : "border-[var(--color-outline-variant)]",
        )}
      >
        {/* Sticky Formatting Toolbar */}
        <div className="sticky top-0 z-10 rounded-t-[var(--radius-md)] border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] px-2.5 py-2">
          <div className="flex flex-nowrap items-center gap-1 overflow-x-auto sm:flex-wrap sm:overflow-visible">
            <div className="relative">
              <select
                value={blockFormat}
                onMouseDown={saveSelection}
                onChange={(event) =>
                  applyBlockFormat(event.target.value as BlockFormat)
                }
                disabled={disabled}
                aria-label="Text style"
                className="h-8 min-w-[112px] cursor-pointer appearance-none rounded-[var(--radius-sm)] border-0 bg-[var(--color-surface-container-low)] pl-2.5 pr-7 font-body text-[12px] font-medium text-[var(--color-on-surface)] outline-none transition-colors hover:bg-[var(--color-surface)] focus-visible:outline-2 focus-visible:outline-[var(--color-primary)] disabled:opacity-40"
              >
                {blockOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <Icon
                name="chevron-down"
                size={12}
                className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[var(--color-on-surface-variant)]"
              />
            </div>

            <span className="mx-1 h-5 w-px shrink-0 bg-[var(--color-outline-variant)]" />

            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => runCommand("bold")}
              disabled={disabled}
              aria-label="Bold"
              aria-pressed={activeFormats.bold}
              title="Bold"
              className={cn(
                toolbarBtnClass,
                "font-display text-[15px] font-bold",
                activeFormats.bold && activeToolbarBtnClass,
              )}
            >
              B
            </button>

            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => runCommand("italic")}
              disabled={disabled}
              aria-label="Italic"
              aria-pressed={activeFormats.italic}
              title="Italic"
              className={cn(
                toolbarBtnClass,
                "font-display text-[15px] italic",
                activeFormats.italic && activeToolbarBtnClass,
              )}
            >
              I
            </button>

            <Popover.Root
              open={linkPopoverOpen}
              onOpenChange={(nextOpen) => {
                if (nextOpen) saveSelection();
                setLinkPopoverOpen(nextOpen);
              }}
            >
              <Popover.Trigger asChild>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  disabled={disabled}
                  aria-label="Insert link"
                  title="Insert link"
                  className={toolbarBtnClass}
                >
                  <Icon name="link" size={15} strokeWidth={1.8} />
                </button>
              </Popover.Trigger>

              <Popover.Portal>
                <Popover.Content
                  sideOffset={8}
                  align="start"
                  collisionPadding={12}
                  className="z-[var(--z-dropdown)] w-[min(18rem,calc(100vw-2rem))] rounded-[var(--radius-md)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-3 shadow-[var(--shadow-lg)] animate-[fadeIn_140ms_ease-out]"
                >
                  <form onSubmit={handleInsertLink} className="space-y-2.5">
                    <label
                      htmlFor="story-editor-link-url"
                      className="block font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--color-on-surface-variant)]"
                    >
                      Link URL
                    </label>
                    <input
                      id="story-editor-link-url"
                      type="url"
                      autoFocus
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      placeholder="https://example.com"
                      className="h-9 w-full rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-background)] px-2.5 font-body text-[12px] text-[var(--color-on-surface)] outline-none focus:border-[var(--color-primary)]"
                    />
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setLinkPopoverOpen(false)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" variant="primary" size="sm">
                        Insert
                      </Button>
                    </div>
                  </form>
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>

            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => void openImagePicker()}
              disabled={disabled}
              aria-label="Insert image"
              title="Insert image"
              className={toolbarBtnClass}
            >
              <Icon name="image" size={15} strokeWidth={1.8} />
            </button>

            <span className="mx-1 h-5 w-px shrink-0 bg-[var(--color-outline-variant)]" />

            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              disabled={disabled}
              aria-label="Block quote"
              aria-pressed={blockFormat === "blockquote"}
              title="Block quote"
              onClick={() => applyBlockFormat("blockquote")}
              className={cn(
                toolbarBtnClass,
                "font-display text-[17px]",
                blockFormat === "blockquote" && activeToolbarBtnClass,
              )}
            >
              “
            </button>

            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => runCommand("insertUnorderedList")}
              disabled={disabled}
              aria-label="Bulleted list"
              aria-pressed={activeFormats.unorderedList}
              title="Bulleted list"
              className={cn(
                toolbarBtnClass,
                "font-body text-[15px] font-semibold",
                activeFormats.unorderedList && activeToolbarBtnClass,
              )}
            >
              •
            </button>

            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => runCommand("insertOrderedList")}
              disabled={disabled}
              aria-label="Numbered list"
              aria-pressed={activeFormats.orderedList}
              title="Numbered list"
              className={cn(
                toolbarBtnClass,
                "font-mono text-[10px]",
                activeFormats.orderedList && activeToolbarBtnClass,
              )}
            >
              1.
            </button>

            <span className="mx-1 h-5 w-px shrink-0 bg-[var(--color-outline-variant)]" />

            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => runCommand("undo")}
              disabled={disabled}
              aria-label="Undo"
              title="Undo"
              className={toolbarBtnClass}
            >
              <Icon name="undo" size={14} />
            </button>

            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => runCommand("redo")}
              disabled={disabled}
              aria-label="Redo"
              title="Redo"
              className={toolbarBtnClass}
            >
              <Icon name="redo" size={14} />
            </button>
          </div>
        </div>

        <div
          ref={editorRef}
          contentEditable={!disabled}
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="Story body"
          data-placeholder="Begin your story..."
          onInput={emitChange}
          onKeyUp={syncFormattingState}
          onMouseUp={syncFormattingState}
          onFocus={() => {
            setIsFocused(true);
            syncFormattingState();
          }}
          onBlur={() => {
            saveSelection();
            setIsFocused(false);
          }}
          className={cn(
            "min-h-[320px] break-words [overflow-wrap:anywhere] outline-none px-3.5 py-5 sm:min-h-[520px] sm:px-8 sm:py-10",
            "font-display text-[16px] leading-[1.8] text-[var(--color-on-surface)] sm:text-[19px] sm:leading-[1.82]",
            "[&_p]:m-0 [&_p]:mb-5",
            "[&_h2]:mb-5 [&_h2]:font-display [&_h2]:text-[22px] [&_h2]:font-semibold [&_h2]:leading-[1.2] sm:[&_h2]:text-[30px]",
            "[&_h3]:mb-4 [&_h3]:font-display [&_h3]:text-[19px] [&_h3]:font-semibold [&_h3]:leading-[1.3] sm:[&_h3]:text-[24px]",
            "[&_blockquote]:my-7 [&_blockquote]:border-l-2 [&_blockquote]:border-[var(--color-primary)] [&_blockquote]:pl-4 [&_blockquote]:font-display [&_blockquote]:text-[18px] [&_blockquote]:italic [&_blockquote]:leading-[1.5] [&_blockquote]:text-[var(--color-on-surface-variant)] sm:[&_blockquote]:pl-5 sm:[&_blockquote]:text-[22px]",
            "[&_ul]:mb-5 [&_ul]:list-disc [&_ul]:pl-6 sm:[&_ul]:pl-7",
            "[&_ol]:mb-5 [&_ol]:list-decimal [&_ol]:pl-6 sm:[&_ol]:pl-7",
            "[&_li]:mb-2",
            "[&_a]:text-[var(--color-primary)] [&_a]:underline [&_a]:underline-offset-2",
            "[&_img]:my-6 [&_img]:max-w-full [&_img]:h-auto [&_img]:rounded-[var(--radius-md)] [&_img]:border [&_img]:border-[var(--color-outline-variant)]",
            "[&_pre]:my-5 [&_pre]:max-w-full [&_pre]:overflow-x-auto [&_pre]:rounded-[var(--radius-sm)] [&_pre]:bg-[var(--color-surface-container-low)] [&_pre]:p-3.5",
            "[&_code]:[overflow-wrap:anywhere]",
            "[&_table]:block [&_table]:max-w-full [&_table]:overflow-x-auto",
            "empty:before:pointer-events-none empty:before:float-left empty:before:h-0 empty:before:content-[attr(data-placeholder)] empty:before:text-[var(--color-on-surface-variant)]/65",
            disabled ? "cursor-not-allowed opacity-60" : "cursor-text",
          )}
        />
      </div>

      {/* Insert Image Dialog */}
      <Dialog
        open={imageModalOpen}
        onOpenChange={setImageModalOpen}
        title="Insert image"
        description="Choose an image from your Media Library or paste an external URL."
        contentClassName="max-w-[640px]"
      >
        <div className="min-h-0 flex-1 overflow-y-auto p-4 space-y-5 sm:p-6 sm:space-y-6">
          <div className="space-y-3">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)]">
              From Media Library
            </p>

            {loadingLibrary ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="aspect-[4/3] animate-pulse rounded-[var(--radius-sm)] bg-[var(--color-surface-container-low)]"
                  />
                ))}
              </div>
            ) : libraryError ? (
              <div className="space-y-3 rounded-[var(--radius-sm)] border border-[var(--color-error)]/30 bg-[color-mix(in_srgb,var(--color-error)_6%,var(--color-surface))] px-4 py-5 text-center">
                <p className="font-body text-[12px] text-[var(--color-on-surface)]">
                  {libraryError}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => void openImagePicker()}
                >
                  <Icon name="rotate-ccw" size={13} />
                  <span>Retry</span>
                </Button>
              </div>
            ) : libraryImages.length > 0 ? (
              <div className="grid max-h-[240px] grid-cols-2 gap-3 overflow-y-auto pr-1 sm:grid-cols-3">
                {libraryImages.map((asset) => (
                  <button
                    key={asset.id}
                    type="button"
                    onClick={() =>
                      insertImageIntoEditor(asset.url, asset.fileName)
                    }
                    className="group overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-container-low)] text-left transition-colors hover:border-[var(--color-primary)]"
                  >
                    <div className="aspect-[4/3] overflow-hidden">
                      <img
                        src={asset.url}
                        alt={asset.fileName}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <p className="truncate px-2 py-1.5 font-body text-[10px] font-medium text-[var(--color-on-surface)]">
                      {asset.fileName}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <p className="rounded-[var(--radius-sm)] border border-dashed border-[var(--color-outline-variant)] px-4 py-5 text-center font-body text-[12px] text-[var(--color-on-surface-variant)]">
                No uploaded images in your library yet.
              </p>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              insertImageIntoEditor(imageUrlInput, imageAltInput);
            }}
            className="space-y-3 border-t border-[var(--color-outline-variant)] pt-5"
          >
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-on-surface-variant)]">
              Or paste image URL
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="url"
                aria-label="Image URL"
                value={imageUrlInput}
                onChange={(e) => {
                  setImageUrlInput(e.target.value);
                  if (imageUrlError) setImageUrlError(null);
                }}
                placeholder="https://..."
                className="h-10 rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-background)] px-3 font-body text-[12px] text-[var(--color-on-surface)] outline-none focus:border-[var(--color-primary)]"
              />
              <input
                type="text"
                aria-label="Image alt description"
                value={imageAltInput}
                onChange={(e) => setImageAltInput(e.target.value)}
                placeholder="Alt description (optional)"
                className="h-10 rounded-[var(--radius-sm)] border border-[var(--color-outline-variant)] bg-[var(--color-background)] px-3 font-body text-[12px] text-[var(--color-on-surface)] outline-none focus:border-[var(--color-primary)]"
              />
            </div>
            {imageUrlError && (
              <p
                role="alert"
                className="font-body text-[12px] text-[var(--color-error)]"
              >
                {imageUrlError}
              </p>
            )}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => setImageModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                disabled={!imageUrlInput.trim()}
              >
                Insert Image
              </Button>
            </div>
          </form>
        </div>
      </Dialog>
    </section>
  );
}

export default StoryEditor;
