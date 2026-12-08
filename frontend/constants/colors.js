export const COLOR_KEYWORDS = [
  {
    keywords: [
      "marrom",
      "itauba",
      "castanho",
      "tabaco",
      "imbuia",
      "nogueira",
      "amendoa",
    ],
    hex: "#4A3023",
  },
  {
    keywords: ["carvalho", "mel", "freijo", "amadeirado", "madeira", "cedro"],
    hex: "#A58D5F",
  },
  { keywords: ["preto", "preta", "ebano", "grafite"], hex: "#1D1D24" },
  {
    keywords: ["branco", "branca", "off white", "off-white", "neve"],
    hex: "#F5F5F5",
  },
  { keywords: ["cinza", "chumbo", "prata", "inox"], hex: "#8A8D91" },
  { keywords: ["bege", "areia", "creme", "champagne"], hex: "#D9C7B2" },
  { keywords: ["azul", "marinho", "turquesa"], hex: "#005CA1" },
  { keywords: ["verde", "oliva", "musgo", "menta"], hex: "#3B6E52" },
  { keywords: ["vermelho", "bordo", "vinho", "terracota"], hex: "#8B2626" },
  { keywords: ["amarelo", "mostarda", "dourado", "ouro"], hex: "#D4A017" },
  { keywords: ["rosa", "rose", "salmao"], hex: "#D98A9C" },
];

export function getColorHex(colorName = "") {
  const normalized = colorName
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, ""); // remove acentos ("Itaúba" -> "itauba")

  const match = COLOR_KEYWORDS.find(({ keywords }) =>
    keywords.some((kw) => normalized.includes(kw)),
  );

  return match ? match.hex : "#CBD5E1"; // cinza neutro caso não reconheça o nome
}
