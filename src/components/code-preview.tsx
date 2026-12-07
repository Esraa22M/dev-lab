import { useEffect, useRef, useState } from "react";
import { Group, Panel, Separator, usePanelRef } from "react-resizable-panels";

interface PreviewProps {
  bundledCode: string;
  error: string;
}
const html = `
    <html>
      <head></head>
      <body>
        <div id="root"></div>
        <script>
        ["log", "warn", "error"].forEach((type) => {
          const original = console[type];
          console[type] = (...args) => {
            parent.postMessage(
              { source: "preview", type, text: args.map(String).join(" ") },
              "*"
            );
            original(...args);
          };
        });
        const handleError = (err)=>{
            const root = document.querySelector('#root');
            root.innerHTML = '<div style="color: red;"><h4>Runtime Error</h4>' + err + '</div>';
            console.error(err);
        }

        window.addEventListener("error", (e) => {
          e.preventDefault();
          handleError( e.message);
        });
      window.addEventListener('message', (event) => {
        try {
          eval(event.data);
        } catch (err) {
         handleError(err)
        }
      }, false);
                  
        </script>
      </body>
    </html>
  `;
type Log = { type: string; text: string };

const CodePreview: React.FC<PreviewProps> = ({ bundledCode, error }) => {
  const iframe = useRef<any>("");
  const [isDragging, setIsDragging] = useState(false);
  const [logs, setLogs] = useState<Log[]>([]);
  const horizontalHandle = {
    height: 1,
    background: isDragging ? "#3b82f6" : "#f3efef",
  };
  useEffect(() => {
    const frame = iframe.current;

    const handledLoad = () => frame.contentWindow.postMessage(bundledCode, "*");
    frame.addEventListener("load", handledLoad, { once: true });
    frame.srcdoc = html;
    return () => removeEventListener("load", handledLoad);
  }, [bundledCode]);
  const startDrag = () => {
    setIsDragging(true);
    window.addEventListener("pointerup", () => setIsDragging(false), {
      once: true,
    });
  };
  // استقبال الـ logs من الـ iframe
  useEffect(() => {
    const handler = (e: MessageEvent) => {
      if (e.data?.source === "preview") {
        console.log("esraa");
        setLogs((prev) => [...prev, { type: e.data.type, text: e.data.text }]);
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  useEffect(() => {
    setLogs([]);
  }, [bundledCode]);
  const consoleRef = usePanelRef();
  const [isConsoleCollapsed, setIsConsoleCollapsed] = useState(false);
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
        <Panel defaultSize="30%" minSize="20%">
          {error && <pre style={{ color: "red" }}>{error}</pre>}

          <iframe
            style={{
              width: "100%",
              height: "100%",
              border: "none",
              background: "white",
              pointerEvents: isDragging ? "none" : "auto",
            }}
            srcDoc={html}
            sandbox="allow-scripts"
            ref={iframe}
            title="preview-code"
          />
        </Panel>

        <Separator onPointerDown={startDrag} style={horizontalHandle} />

        {/* Console */}
        <Panel
          defaultSize="30%"
          minSize="10%"
          collapsible // ➕ NEW: الحجم وهي مقفولة. من غيره الـ panel هتختفي خالص ومش هتلاقي حاجة تدوسي عليها
          collapsedSize="32px"
          // ➕ NEW: بتتنفذ كل ما الحجم يتغير (بالزرار أو بسحب الـ Separator)
          // بنقرا الحالة الحالية ونحدّث الـ state عشان السهم
          onResize={() => {
            setIsConsoleCollapsed(consoleRef.current?.isCollapsed() ?? false);
          }}
          panelRef={consoleRef}
        >
          {/* 🔧 CHANGE: الـ div بقى flex column عشان الـ header فوق والمحتوى تحته */}
          <div
            style={{
              height: "100%",
              display: "flex",
              flexDirection: "column", // 🔧 CHANGE: ترتيب عمودي
              background: "#fff",
              fontFamily: "monospace",
              fontSize: 13,
            }}
          >
            {/* ➕ NEW: الـ header. زرار دايمًا ظاهر حتى لو الـ panel مقفولة */}
            <button
              onClick={toggleConsole} // بيستدعي الـ function اللي عملناها في الخطوة 2
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                height: 32, // لازم يساوي collapsedSize
                flexShrink: 0, // عشان ما يتضغطش لما المساحة تقل
                padding: "0 12px",
                background: "transparent",
                border: "none",
                color: "#555",
                cursor: "pointer",
              }}
            >
              {/* ➕ NEW: السهم. بيلف -90 درجة لو الـ panel مقفولة */}
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                style={{
                  transform: isConsoleCollapsed
                    ? "rotate(-90deg)"
                    : "rotate(0deg)",
                  transition: "transform 0.15s", // حركة ناعمة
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

            {/* 🔧 CHANGE: المحتوى بقى في div لوحده بـ flex: 1 ياخد باقي المساحة */}
            {/* وشيلنا الـ <div>Console</div> القديمة لأن الـ header بقى بيعمل شغلها */}
            <div style={{ flex: 1, overflow: "auto", padding: "0 12px 12px" }}>
              {logs.length === 0 ? (
                <div style={{ color: "#aaa" }}>No console output</div>
              ) : (
                logs.map((log, i) => (
                  <div
                    key={i}
                    style={{
                      color: log.type === "error" ? "#dc2626" : "#222",
                    }}
                  >
                    {log.text}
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
