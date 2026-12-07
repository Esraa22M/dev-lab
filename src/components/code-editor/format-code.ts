import * as prettierBabel from "prettier/plugins/babel.js";
import * as estreeBabel from "prettier/plugins/estree";
import prettier from "prettier";
export const formatCode = async (code: string | "") => {
  const formated = await prettier.format(code, {
    parser: "babel",
    semi: true,

    plugins: [prettierBabel, estreeBabel],
    singleQuote: true,
  });
  return formated.replace(/\n$/, "");
};
