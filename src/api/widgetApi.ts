import type { WidgetConfig } from "../types/widget";

let widgets: WidgetConfig[] = [
  {
    id: "1",
    title: "eGFR Value",
    code: `
function run(input) {
  if (!input.age || !input.creatinine) return { value: "Waiting...", color: "gray" };
  const egfr = (140 - input.age) * input.creatinine;

  window.parent.postMessage({
    type: "variable",
    key: "egfr",
    value: egfr,
  }, "*");

  return { value: egfr.toFixed(2), color: "blue" };
}
`.trim(),
  },
  {
    id: "2",
    title: "eGFR Category",
    code: `
function run(input) {
  if (!input.egfr) return { value: "Waiting...", color: "gray" };

  if (input.egfr >= 60) return { value: "G1-G2 (Normal)", color: "green" };
  if (input.egfr >= 30) return { value: "G3 (Moderate)", color: "orange" };
  return { value: "G4-G5 (Low)", color: "red" };
}
`.trim(),
  },
];

export const fetchWidgets = async (): Promise<WidgetConfig[]> => {
  return new Promise((res) => {
    setTimeout(() => res([...widgets]), 300);
  });
};

export const createWidget = async (widget: WidgetConfig): Promise<WidgetConfig> => {
  return new Promise((res) => {
    widgets.push(widget);
    setTimeout(() => res(widget), 300);
  });
};
