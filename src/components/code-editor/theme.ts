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

const createTheme = () => ({
  name: "rose-chocolate",
  type: "dark" as const,

  colors: {
    "editor.background": toHex("--color-ink-800"),
    "editor.foreground": toHex("--color-cream"),

    // "editor.lineHighlightBackground": toHex("--color-brown-800"),
    "editor.lineHighlightBorder": toHex("--color-ink-600"),

    "editor.selectionBackground": toHex("--color-rose-800") + "80",

    "editorCursor.foreground": toHex("--color-terra-500"),

    "editorLineNumber.foreground": toHex("--color-taupe"),
    "editorLineNumber.activeForeground": toHex("--color-cream"),
  },

  tokenColors: [
    // Default
    {
      settings: {
        foreground: toHex("--color-cream"),
      },
    },

    // Punctuation
    {
      scope: ["punctuation", "meta.brace"],
      settings: {
        foreground: toHex("--color-brown-400"),
      },
    },

    // Comments
    {
      scope: ["comment"],
      settings: {
        foreground: toHex("--color-olive-500"),
        fontStyle: "italic",
      },
    },

    // Keywords
    {
      scope: ["keyword", "keyword.control", "storage", "storage.type"],
      settings: {
        foreground: toHex("--color-rose-600"),
      },
    },

    // JSX / HTML Tags
    {
      scope: [
        "entity.name.tag",
        "punctuation.definition.tag",
        "meta.tag",
        "support.class.component",
      ],
      settings: {
        foreground: toHex("--color-rose-400"),
      },
    },

    // Attributes
    {
      scope: ["entity.other.attribute-name"],
      settings: {
        foreground: toHex("--color-terra-500"),
      },
    },

    // Strings
    {
      scope: ["string", "string.quoted"],
      settings: {
        foreground: toHex("--color-olive-600"),
      },
    },

    // Variables
    {
      scope: ["variable", "variable.other", "variable.other.constant"],
      settings: {
        foreground: toHex("--color-blue-500"),
      },
    },

    // Functions
    {
      scope: ["entity.name.function", "support.function"],
      settings: {
        foreground: toHex("--color-brown-400"),
      },
    },

    // Numbers & Constants
    {
      scope: ["constant.numeric", "constant.language"],
      settings: {
        foreground: toHex("--color-terra-500"),
      },
    },

    // Classes & Types
    {
      scope: ["entity.name.type", "entity.name.class", "support.type"],
      settings: {
        foreground: toHex("--color-blue-600"),
      },
    },

    // Operators
    {
      scope: ["keyword.operator"],
      settings: {
        foreground: toHex("--color-peach-600"),
      },
    },

    // Parameters
    {
      scope: ["variable.parameter"],
      settings: {
        foreground: toHex("--color-beige"),
      },
    },

    // Decorators
    {
      scope: ["meta.decorator", "punctuation.decorator"],
      settings: {
        foreground: toHex("--color-terra-600"),
      },
    },
  ],
});
export default createTheme;
