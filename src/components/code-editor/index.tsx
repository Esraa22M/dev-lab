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
  path: string;
}
const CodeEditor: React.FC<CodeEditorProps> = ({
  intialValue,
  onChange,
  errors,
  path,
}) => {
  const editerRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const monacoRef = useRef<Monaco | null>(null);

  const onEditorDidMount: OnMount = (editor, monaco: Monaco) => {
    configureManco(monaco);
    editerRef.current = editor;
    monacoRef.current = monaco;
    // editor.onDidChangeModelContent(() => {
    //   onChange(editor.getValue());
    // });
    editor.addAction({
      id: "format-code",
      label: "Format Code",
      contextMenuGroupId: "1_modification",
      contextMenuOrder: 1.5,
      run: () => {
        onFormatHandler();
      },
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
    <div className="relative h-full">
      <MonacoEditor
        value={intialValue}
        height="100%"
        path={path}
        language="tsx"
        onMount={onEditorDidMount}
        options={editorOptions}
        onChange={(value) => onChange(value ?? "")}
        beforeMount={handleBeforeMount}
      />
    </div>
  );
};
export default CodeEditor;
