let tab: Window | null = null;

const ERROR_SCRIPT = `<script>
window.addEventListener("error", (e) => {
  document.body.insertAdjacentHTML("afterbegin", "<pre style='color:red'></pre>");
  document.body.firstChild.textContent = "Runtime Error: " + e.message;
});
</script>`;

const buildPage = (code: string, error: string, html?: string) => {
  const base = html || '<!DOCTYPE html><body><div id="root"></div></body>';
  const escapedError = error.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const content = error
    ? `<pre style="color:red;white-space:pre-wrap">${escapedError}</pre>`
    : `${ERROR_SCRIPT}<script>${code.replace(/<\/script/gi, "<\\/script")}</script>`;

  return base.includes("</body>")
    ? base.replace("</body>", () => `${content}</body>`)
    : base + content;
};

export const updateExternal = (code: string, error: string, html?: string) => {
  if (!tab || tab.closed) return;
  const frame = tab.document.querySelector("iframe");
  if (frame) frame.srcdoc = buildPage(code, error, html);
};

export const openExternal = (code: string, error: string, html?: string) => {
  if (!tab || tab.closed || !tab.document.querySelector("iframe")) {
    tab = window.open("", "_blank");
    if (!tab) return; // المتصفح منع الـ popup
    tab.opener = null;
    tab.document.write(
      '<!DOCTYPE html><title>Preview</title><body style="margin:0"><iframe sandbox="allow-scripts" style="display:block;border:0;width:100vw;height:100vh;background:white"></iframe></body>',
    );
    tab.document.close();
  }
  updateExternal(code, error, html);
  tab.focus();
};
