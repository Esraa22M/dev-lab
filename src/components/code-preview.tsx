import { useEffect, useRef } from "react";

interface PreviewProps {
  bundledCode: string;
}
const html = `
    <html>
      <head></head>
      <body>
        <div id="root"></div>
        <script>
      window.addEventListener('message', (event) => {
        try {
          eval(event.data);
        } catch (err) {
          const root = document.querySelector('#root');
          root.innerHTML = '<div style="color: red;"><h4>Runtime Error</h4>' + err + '</div>';
          console.error(err);
        }
      }, false);
                  
        </script>
      </body>
    </html>
  `;
const CodePreview: React.FC<PreviewProps> = ({ bundledCode }) => {
  const iframe = useRef<any>("");
  useEffect(() => {
    const frame = iframe.current;
    frame.addEventListener(
      "load",
      () => frame.contentWindow.postMessage(bundledCode, "*"),
      { once: true },
    );
    frame.srcdoc = html;
  }, [bundledCode]);
  return (
    <iframe
      srcDoc={html}
      sandbox="allow-scripts"
      ref={iframe}
      title="preview-code"
    />
  );
};
export default CodePreview;
