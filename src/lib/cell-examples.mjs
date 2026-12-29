export const CELL_CELLS = {
  A549: {
    name: "A549",
    tissue: "Lung cancer line",
    assay: "Tahoe-100 drug screen",
    why: "An untreated control cell from a large chemical screen. Use this when the change is a drug.",
  },
  K562: {
    name: "K562",
    tissue: "Leukemia line",
    assay: "CRISPRi Perturb-seq",
    why: "An untreated control cell from a gene-knockdown screen. Use this when the change is turning a gene down.",
  },
};

function knockdown(gene, what) {
  return {
    name: gene + " knockdown",
    kind: "knockdown",
    cell: "K562",
    dataset: "k562",
    hosted: false,
    dose: "",
    label: "Knock down " + gene,
    what,
    question: "If " + gene + " is knocked down in this K562 cell, which genes are predicted to go up or down?",
  };
}

export const CELL_EXAMPLES = {
  trametinib: {
    name: "Trametinib",
    kind: "drug",
    cell: "A549",
    dataset: "tahoe",
    hosted: true,
    dose: "0.5 µM",
    label: "Treat with trametinib",
    what: "A MEK inhibitor from the Tahoe-100 screen.",
    question: "If this A549 cell is treated with trametinib, which genes are predicted to go up or down?",
  },
  panobinostat: {
    name: "Panobinostat",
    kind: "drug",
    cell: "A549",
    dataset: "tahoe",
    hosted: true,
    dose: "0.5 µM",
    label: "Treat with panobinostat",
    what: "An HDAC inhibitor. This is the drug example on Google’s CellGemma card.",
    question: "If this A549 cell is treated with panobinostat, which genes are predicted to go up or down?",
  },
  myc: knockdown("MYC", "CRISPRi-style knockdown of the MYC transcription factor. This is the genetic example on Google’s CellGemma card."),
  tp53: knockdown("TP53", "Knockdown of TP53, a tumor-suppressor transcription factor, from the Replogle/Nadig K562 screens."),
  egfr: knockdown("EGFR", "Knockdown of EGFR, a receptor tyrosine kinase, from the Replogle/Nadig K562 screens."),
  kras: knockdown("KRAS", "Knockdown of KRAS, a GTPase in MAPK signaling, from the Replogle/Nadig K562 screens."),
  pten: knockdown("PTEN", "Knockdown of PTEN, a phosphatase that opposes PI3K signaling, from the Replogle/Nadig K562 screens."),
  mdm2: knockdown("MDM2", "Knockdown of MDM2, a regulator of TP53, from the Replogle/Nadig K562 screens."),
};

export function cellExample(value) {
  const key = String(value || "").trim().toLowerCase();
  if (Object.hasOwn(CELL_EXAMPLES, key)) return key;
  return Object.keys(CELL_EXAMPLES).find(id => CELL_EXAMPLES[id].name.toLowerCase() === key) || "";
}

export function examplesForCell(cell) {
  return Object.keys(CELL_EXAMPLES).filter(id => CELL_EXAMPLES[id].cell === cell);
}
