import MonacoEditor, {
  type OnMount,
  type BeforeMount,
} from "@monaco-editor/react";
import type { editor } from "monaco-editor";

import { useEffect, useRef } from "react";
import { createHighlighter } from "shiki";
import { shikiToMonaco } from "@shikijs/monaco";
import { formatCode } from "./format-code";
import createTheme from "./theme";
import { editorOptions } from "./editor-options";
import type { Monaco } from "@monaco-editor/react";
import { configureManco } from "./configure-manco";
import { type BuildError } from "../../code-bundler";
interface CodeEditorProps {
  intialValue: string;
  onChange: (value: string) => void;
  errors: BuildError[];
}
const CodeEditor: React.FC<CodeEditorProps> = ({
  intialValue,
  onChange,
  errors,
}) => {
  const editerRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<Monaco | null>(null);

  const onEditorDidMount: OnMount = (editor, monaco: Monaco) => {
    configureManco(monaco);
    editerRef.current = editor;
    monacoRef.current = monaco;
    editor.onDidChangeModelContent(() => {
      onChange(editor.getValue());
    });

    editor.getModel()?.updateOptions({ tabSize: 2 });
  };
  const onFormatHandler = async () => {
    const unformatedText = editerRef.current?.getModel()?.getValue();
    try {
      const formated = await formatCode(unformatedText ?? "");
      editerRef.current?.setValue(formated);
    } catch (err) {
      console.log(err);
    }
  };
  useEffect(() => {
    const monaco = monacoRef.current;
    const model = editerRef.current?.getModel();
    if (!monaco || !model) return;

    monaco.editor.setModelMarkers(
      model,
      "esbuild",
      errors.map((e) => ({
        severity: monaco.MarkerSeverity.Error,
        message: e.text,
        startLineNumber: e.line,
        startColumn: e.column + 1,
        endLineNumber: e.line,
        endColumn: e.column + 1 + e.length,
      })),
    );
  }, [errors]);
  const handleBeforeMount: BeforeMount = async (monaco: Monaco) => {
    monaco.languages.register({ id: "tsx" });

    const highlighter = await createHighlighter({
      themes: [createTheme()],
      langs: ["javascript", "jsx", "tsx", "typescript"],
    });

    shikiToMonaco(highlighter, monaco);
  };
  return (
    <div className="relative">
      <button
        onClick={onFormatHandler}
        className="absolute top-4 right-4 z-10 rounded bg-choc-500 px-3 py-1 text-sm font-medium text-cream hover:bg-cream hover:text-ink-950"
      >
        Format
      </button>
      <MonacoEditor
        value={intialValue}
        height="500px"
        language="tsx"
        path="main.tsx"
        onMount={onEditorDidMount}
        options={editorOptions}
        beforeMount={handleBeforeMount}
      />
    </div>
  );
};
export default CodeEditor;
