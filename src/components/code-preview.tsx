import { useEffect, useRef, useState } from "react";
import { Group, Panel, Separator, usePanelRef } from "react-resizable-panels";
import { ExternalLink } from "lucide-react";
import { openExternal, updateExternal } from "../utils/external-preview";
interface PreviewProps {
  bundledCode: string;
  error: string;
  html?: string;
}

type Log = {
  type: string;
  text: string;
};

const RUNTIME_SCRIPT = `
<script>
(function () {
  ["log", "warn", "error"].forEach((type) => {
    const original = console[type];

    console[type] = (...args) => {
      const text = args.map((arg) => {
        try {
          return typeof arg === "object"
            ? JSON.stringify(arg)
            : String(arg);
        } catch {
          return String(arg);
        }
      }).join(" ");

      parent.postMessage(
        {
          source: "preview",
          type,
          text
        },
        "*"
      );

      original.apply(console, args);
    };
  });

  const handleError = (message) => {
    const root = document.querySelector("#root");

    if (root) {
      const errorBox = document.createElement("pre");

      errorBox.style.color = "red";
      errorBox.style.padding = "12px";
      errorBox.textContent = "Runtime Error: " + message;

      root.replaceChildren(errorBox);
    }

    console.error(message);
  };

  window.addEventListener("error", (event) => {
    event.preventDefault();
    handleError(event.message);
  });

  window.addEventListener("unhandledrejection", (event) => {
    handleError(
      event.reason?.message || String(event.reason)
    );
  });

  window.addEventListener("message", (event) => {
    if (
      event.source !== parent ||
      typeof event.data !== "string"
    ) {
      return;
    }

    try {
      const script = document.createElement("script");

      script.textContent = event.data;

      document.body.appendChild(script);
    } catch (err) {
      handleError(err.message || String(err));
    }
  });
})();
</script>
`;

const DEFAULT_HTML = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body>
  <div id="root"></div>
</body>
</html>
`;

const buildHtml = (userHtml: string) => {
  const html = userHtml || DEFAULT_HTML;

  if (html.includes("</body>")) {
    return html.replace("</body>", `${RUNTIME_SCRIPT}</body>`);
  }

  if (html.includes("</html>")) {
    return html.replace("</html>", `<body>${RUNTIME_SCRIPT}</body></html>`);
  }

  return `${html}${RUNTIME_SCRIPT}`;
};

const CodePreview: React.FC<PreviewProps> = ({
  bundledCode,
  error,
  html: userHtml,
}) => {
  const iframe = useRef<HTMLIFrameElement>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [logs, setLogs] = useState<Log[]>([]);
  const [isConsoleCollapsed, setIsConsoleCollapsed] = useState(false);

  const consoleRef = usePanelRef();

  const fullHtml = buildHtml(userHtml ?? DEFAULT_HTML);
  useEffect(() => {
    updateExternal(bundledCode, error, userHtml);
  }, [bundledCode, error, userHtml]);
  const horizontalHandle = {
    height: 1,
    background: isDragging ? "#3b82f6" : "#f3efef",
  };

  // Load iframe and execute bundled code
  useEffect(() => {
    const frame = iframe.current;

    if (!frame) return;

    const handleLoad = () => {
      frame.contentWindow?.postMessage(bundledCode, "*");
    };

    frame.addEventListener("load", handleLoad);

    frame.srcdoc = fullHtml;
    frame.addEventListener("load", handleLoad);
    setLogs([]);
    frame.srcdoc = fullHtml;
    return () => {
      frame.removeEventListener("load", handleLoad);
    };
  }, [bundledCode, fullHtml]);

  // Listen for iframe console messages
  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (
        event.source !== iframe.current?.contentWindow ||
        event.data?.source !== "preview"
      ) {
        return;
      }

      setLogs((prev) => [
        ...prev,
        {
          type: event.data.type,
          text: event.data.text,
        },
      ]);
    };

    window.addEventListener("message", handler);

    return () => {
      window.removeEventListener("message", handler);
    };
  }, []);

  // Handle dragging
  const startDrag = () => {
    setIsDragging(true);

    const stopDrag = () => {
      setIsDragging(false);
      window.removeEventListener("pointerup", stopDrag);
    };

    window.addEventListener("pointerup", stopDrag);
  };

  // Toggle console panel
  const toggleConsole = () => {
    if (consoleRef.current?.isCollapsed()) {
      consoleRef.current.expand();
    } else {
      consoleRef.current?.collapse();
    }
  };

  return (
    <Panel defaultSize="50%" minSize="20%">
      <Group orientation="vertical" style={{ height: "100%" }}>
        {/* Preview */}
        <Panel defaultSize="70%" minSize="20%" style={{ position: "relative" }}>
          <button
            title="Open in new tab"
            aria-label="Open in new tab"
            onClick={() => openExternal(bundledCode, error, userHtml)}
            className="absolute right-2 top-2 z-10 rounded bg-black/60 p-1.5 text-white hover:bg-black/80"
          >
            <ExternalLink size={16} />
          </button>
          {error && (
            <pre
              style={{
                color: "red",
                padding: 10,
                whiteSpace: "pre-wrap",
              }}
            >
              {error}
            </pre>
          )}
          <iframe
            ref={iframe}
            title="preview-code"
            sandbox="allow-scripts"
            style={{
              width: "100%",
              height: "100%",
              border: "none",
              background: "white",
              pointerEvents: isDragging ? "none" : "auto",
            }}
          />
        </Panel>

        {/* Separator */}
        <Separator onPointerDown={startDrag} style={horizontalHandle} />

        {/* Console */}
        <Panel
          defaultSize="30%"
          minSize="10%"
          collapsible
          collapsedSize="32px"
          panelRef={consoleRef}
          onResize={() => {
            setIsConsoleCollapsed(consoleRef.current?.isCollapsed() ?? false);
          }}
        >
          <div
            style={{
              height: "100%",
              display: "flex",
              flexDirection: "column",
              background: "#fff",
              fontFamily: "monospace",
              fontSize: 13,
            }}
          >
            {/* Console Header */}
            <button
              onClick={toggleConsole}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                height: 32,
                flexShrink: 0,
                padding: "0 12px",
                background: "transparent",
                border: "none",
                color: "#555",
                cursor: "pointer",
              }}
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                style={{
                  transform: isConsoleCollapsed
                    ? "rotate(-90deg)"
                    : "rotate(0deg)",
                  transition: "transform 0.15s",
                }}
              >
                <path
                  d="M2 4l4 4 4-4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
              Console
            </button>

            {/* Console Content */}
            <div
              style={{
                flex: 1,
                overflow: "auto",
                padding: "0 12px 12px",
              }}
            >
              {logs.length === 0 ? (
                <div style={{ color: "#aaa" }}>No console output</div>
              ) : (
                logs.map((log, i) => (
                  <div
                    key={i}
                    style={{
                      color:
                        log.type === "error"
                          ? "#dc2626"
                          : log.type === "warn"
                            ? "#d97706"
                            : "#222",
                      whiteSpace: "pre-wrap",
                      padding: "2px 0",
                    }}
                  >
                    [{log.type}] {log.text}
                  </div>
                ))
              )}
            </div>
          </div>
        </Panel>
      </Group>
    </Panel>
  );
};

export default CodePreview;
