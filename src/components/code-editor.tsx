import MonacoEditor, { type OnMount } from "@monaco-editor/react";
import * as prettierBabel from "prettier/plugins/babel.js";
import * as estreeBabel from "prettier/plugins/estree";
import prettier from "prettier";
import { useRef } from "react";
import { createHighlighter } from "shiki";
import { shikiToMonaco } from "@shikijs/monaco";
interface CodeEditorProps {
  intialValue: string;
  onChange: (value: string) => void;
}
const CodeEditor: React.FC<CodeEditorProps> = ({ intialValue, onChange }) => {
  const editerRef = useRef<any>("");
  const onEditorDidMount: OnMount = (editor, monaco) => {
    monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
      jsx: monaco.languages.typescript.JsxEmit.React,
      esModuleInterop: true,
      allowNonTsExtensions: true,
    });
    monaco.languages.typescript.typescriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: true,
      noSyntaxValidation: false,
    });
    editerRef.current = editor;
    editor.onDidChangeModelContent(() => {
      onChange(editor.getValue());
    });

    editor.getModel()?.updateOptions({ tabSize: 2 });
  };
  const onFormatHandler = async () => {
    const unformatedText = editerRef.current.getModel()?.getValue();
    try {
      const formated = await prettier.format(unformatedText, {
        parser: "babel",
        semi: true,

        plugins: [prettierBabel, estreeBabel],
        singleQuote: true,
      });
      editerRef.current.setValue(formated.replace(/\n$/, ""));
    } catch (err) {
      console.log(err);
    }
  };
  const toHex = (name: string) => {
    const el = document.createElement("div");
    el.style.color = getComputedStyle(document.documentElement)
      .getPropertyValue(name)
      .trim();
    document.body.appendChild(el);
    const rgb = getComputedStyle(el).color;
    document.body.removeChild(el);
    const [r, g, b] = rgb.match(/\d+/g)!.map(Number);
    return "#" + [r, g, b].map((n) => n.toString(16).padStart(2, "0")).join("");
  };

  const myTheme = {
    name: "my-theme",
    type: "dark" as const,
    colors: {
      "editor.background": toHex("--color-ink-800"),
      "editor.lineHighlightBackground": toHex("--color-ink-800"),
      "editor.lineHighlightBorder": toHex("--color-caramel"),
    },
    tokenColors: [
      {
        settings: {
          foreground: "#e5e5e5",
          background: toHex("--color-ink-800"),
        },
      },
      {
        scope: ["punctuation", "meta.brace"], // <-- لتلوين الأقواس والفواصل في Shiki
        settings: { foreground: "#e5e5e5" },
      },

      {
        scope: ["comment"],
        settings: { foreground: toHex("--color-cream"), fontStyle: "italic" },
      },
      {
        scope: ["keyword", "keyword.control", "storage", "storage.type"],
        settings: { foreground: toHex("--color-caffe") },
      },
      {
        scope: [
          "entity.name.tag",
          "punctuation.definition.tag",
          "meta.tag",
          "support.class.component",
        ],
        settings: {
          foreground: "#d282a6",
        },
      },
      {
        scope: ["entity.other.attribute-name"],
        settings: { foreground: "#fbbf24" },
      },
      {
        scope: ["string", "string.quoted"],
        settings: { foreground: "#86efac" },
      },
      {
        scope: ["variable", "variable.other", "variable.other.constant"],
        settings: { foreground: "#93c5fd" },
      },
      {
        scope: ["entity.name.function", "support.function"],
        settings: { foreground: "#c4b5fd" },
      },
      {
        scope: ["constant.numeric", "constant.language"],
        settings: { foreground: "#fdba74" },
      },
    ],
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

        theme="my-theme"
        onMount={onEditorDidMount}
        options={{
          wordWrap: "on",
          minimap: { enabled: false },
          fontSize: 16,
          showUnused: false,
          folding: false,
          lineNumbersMinChars: 3,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          bracketPairColorization: {
            enabled: true,
            independentColorPoolPerBracketType: true,
          },

          // Bracket Pair Guides
          guides: {
            bracketPairs: true,
            bracketPairsHorizontal: true,
            highlightActiveBracketPair: true,
            indentation: true,
          },
        }}
        beforeMount={async (monaco) => {
          monaco.languages.register({ id: "tsx" });

          const highlighter = await createHighlighter({
            themes: [myTheme],
            langs: ["javascript", "jsx", "tsx", "typescript"],
          });

          shikiToMonaco(highlighter, monaco);
        }}
      />
    </div>
  );
};
export default CodeEditor;
