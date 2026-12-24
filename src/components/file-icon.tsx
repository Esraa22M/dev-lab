import { getExt } from "../utils/random-ids";
const ICONS: Record<string, string> = {
  tsx: "fa-brands fa-react text-sky-400",
  jsx: "fa-brands fa-react text-sky-400",
  ts: "fa-solid fa-code text-blue-400",
  js: "fa-brands fa-js text-yellow-400",
  css: "fa-brands fa-css3-alt text-blue-300",
  md: "fa-brands fa-markdown text-cream/70",
  txt: "fa-regular fa-file-lines text-cream/60",
};
const FileIcon: React.FC<{ path: string }> = ({ path }) => (
  <i
    className={ICONS[getExt(path)] ?? "fa-regular fa-file text-cream/50"}
    aria-hidden="true"
  />
);

export default FileIcon;
