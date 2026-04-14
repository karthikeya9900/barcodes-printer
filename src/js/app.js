/* =========================================================
   🟢 APP INIT
========================================================= */

const DOM = {};

if (typeof window !== "undefined") {
  initDOM();
  bindEvents();
  handleMediumChange();
}

function initDOM() {
  DOM.fileInput = document.getElementById("csvFileInput");
  DOM.preview = document.getElementById("preview");

  DOM.labelWidth = document.getElementById("labelWidthMm");
  DOM.labelHeight = document.getElementById("labelHeightMm");

  DOM.pageWidth = document.getElementById("pageWidthMm");
  DOM.pageHeight = document.getElementById("pageHeightMm");

  DOM.barcodeFormat = document.getElementById("barcodeFormat");
  DOM.barWidth = document.getElementById("barcodeBarWidth");

  DOM.rows = document.getElementById("rows");
  DOM.columns = document.getElementById("columns");

  DOM.mediumType = document.getElementById("mediumType");
  DOM.orientation = document.getElementById("orientation");

  DOM.printBtn = document.getElementById("printLabels");
  DOM.clearBtn = document.getElementById("clearPreview");
  DOM.pdfBtn = document.getElementById("downloadPdf");

  DOM.form = document.getElementById("uploadForm");
  DOM.errorBox = document.getElementById("errorBox");
  DOM.rollHint = document.getElementById("rollHint");
}

function bindEvents() {
  DOM.form?.addEventListener("submit", handleFormSubmit);
  DOM.printBtn?.addEventListener("click", () => window.print());
  DOM.clearBtn?.addEventListener("click", () => (DOM.preview.innerHTML = ""));
  DOM.mediumType?.addEventListener("change", handleMediumChange);
  DOM.pdfBtn?.addEventListener("click", generatePDF);
}

/* =========================================================
   🟡 ERROR HANDLING
========================================================= */

function showErrors(messages = []) {
  if (!DOM.errorBox) return;

  if (!messages.length) {
    DOM.errorBox.style.display = "none";
    DOM.errorBox.innerHTML = "";
    return;
  }

  DOM.errorBox.style.display = "block";
  DOM.errorBox.innerHTML = `
    <ul>${messages.map((m) => `<li>${m}</li>`).join("")}</ul>
  `;
}

/* =========================================================
   🟡 VALIDATION
========================================================= */

function validateInputs(inputs) {
  const errors = [];
  const warnings = [];

  if (inputs.labelWidth <= 0) errors.push("Invalid label width");
  if (inputs.labelHeight <= 0) errors.push("Invalid label height");
  if (inputs.columns <= 0) errors.push("Columns must be > 0");

  if (inputs.mediumType !== "ROLL") {
    const totalWidth = inputs.columns * inputs.labelWidth;
    const totalHeight = inputs.rows * inputs.labelHeight;

    if (totalWidth > inputs.pageWidth) {
      warnings.push(`Width overflow (${totalWidth}mm > ${inputs.pageWidth}mm)`);
    }

    if (totalHeight > inputs.pageHeight) {
      warnings.push(
        `Height overflow (${totalHeight}mm > ${inputs.pageHeight}mm)`,
      );
    }
  }

  showErrors([...errors, ...warnings]);
  return errors.length === 0;
}

/* =========================================================
   🟡 FORM FLOW
========================================================= */

function handleFormSubmit(e) {
  e.preventDefault();

  const file = DOM.fileInput?.files?.[0];
  if (!file) {
    alert("Upload CSV file");
    return;
  }

  DOM.preview.innerHTML = "";

  const inputs = readInputs();
  if (!validateInputs(inputs)) return;

  const config = createLayoutConfig(inputs);

  Papa.parse(file, {
    header: true,
    skipEmptyLines: true,
    complete: ({ data }) => {
      const validData = data.filter(isValidRow);

      if (!validData.length) {
        alert("No valid barcode data found");
        return;
      }

      renderPreview(validData, config);
    },
    error: () => alert("CSV parsing failed"),
  });
}

/* =========================================================
   🔵 INPUT READER
========================================================= */

function readInputs() {
  return {
    labelWidth: getNumber(DOM.labelWidth, 50),
    labelHeight: getNumber(DOM.labelHeight, 25),

    pageWidth: getNumber(DOM.pageWidth, 210),
    pageHeight: getNumber(DOM.pageHeight, 297),

    format: (DOM.barcodeFormat?.value || "CODE128").toUpperCase(),
    barWidth: getNumber(DOM.barWidth, 2),

    rows: getNumber(DOM.rows, 1),
    columns: getNumber(DOM.columns, 1),

    mediumType: DOM.mediumType?.value || "A4",
    orientation: DOM.orientation?.value || "portrait",
  };
}

/* =========================================================
   🧠 LAYOUT ENGINE
========================================================= */

const MEDIUMS = {
  A4: { width: 210, height: 297, mode: "PAGE" },
  A5: { width: 148, height: 210, mode: "PAGE" },
  LABEL_2x2: { width: 210, height: 297, rows: 2, columns: 2, mode: "PAGE" },
  LABEL_3x8: { width: 210, height: 297, rows: 8, columns: 3, mode: "PAGE" },
  ROLL: { mode: "ROLL" },
};

function createLayoutConfig(inputs) {
  if (inputs.mediumType === "ROLL") {
    return {
      mode: "ROLL",
      page: { width: null, height: null },
      label: { width: inputs.labelWidth, height: inputs.labelHeight },
      grid: { rows: null, columns: inputs.columns },
      barcode: { format: inputs.format, barWidth: inputs.barWidth },
    };
  }

  const medium = MEDIUMS[inputs.mediumType] || MEDIUMS.A4;
  const isLandscape = inputs.orientation === "landscape";

  const pageWidth = medium.width || inputs.pageWidth;
  const pageHeight = medium.height || inputs.pageHeight;
  return {
    mode: "PAGE",
    page: {
      width: isLandscape ? pageHeight : pageWidth,
      height: isLandscape ? pageWidth : pageHeight,
    },
    label: { width: inputs.labelWidth, height: inputs.labelHeight },
    grid: {
      rows: medium.rows || inputs.rows,
      columns: medium.columns || inputs.columns,
    },
    barcode: { format: inputs.format, barWidth: inputs.barWidth },
  };
}

/* =========================================================
   🎨 RENDERER
========================================================= */

function renderPreview(data, config) {
  const { page, label, grid, barcode, mode } = config;

  DOM.preview.innerHTML = "";
  DOM.preview.style.gridTemplateColumns = "";
  DOM.preview.style.gap = "";

  // ✅ PAGE MODE
  if (mode === "PAGE") {
    DOM.preview.style.width = `${page.width}mm`;
    DOM.preview.style.minHeight = `${page.height}mm`;
  }

  // ✅ ROLL MODE → APPLY GRID HERE
  if (mode === "ROLL") {
    DOM.preview.style.display = "grid";
    DOM.preview.style.gridTemplateColumns = `repeat(${grid.columns}, ${label.width}mm)`;
    DOM.preview.style.gap = "3mm";
    DOM.preview.style.justifyContent = "start"; // prevents centering issue
  } else {
    // reset in case switched from roll
    DOM.preview.style.display = "block";
  }

  const perPage = mode === "PAGE" ? grid.rows * grid.columns : Infinity;

  let pageEl = null;

  data.forEach((item, i) => {
    if (mode === "PAGE" && i % perPage === 0) {
      pageEl = document.createElement("div");
      pageEl.className = "page";

      pageEl.style.width = `${page.width}mm`;
      pageEl.style.height = `${page.height}mm`;

      pageEl.style.display = "grid";
      pageEl.style.gridTemplateColumns = `repeat(${grid.columns}, ${label.width}mm)`;
      pageEl.style.gap = "3mm";
      pageEl.style.padding = "7mm";
      pageEl.style.boxSizing = "border-box";

      DOM.preview.appendChild(pageEl);
    }

    const labelEl = createLabel(item, label, barcode);

    if (mode === "PAGE") {
      pageEl.appendChild(labelEl);
    } else {
      // ✅ Now this will follow grid layout
      DOM.preview.appendChild(labelEl);
    }
  });
}

/* =========================================================
   🏷️ LABEL
========================================================= */

function createLabel(item, label, barcodeConfig) {
  const el = document.createElement("div");
  el.className = "label";

  el.style.width = `${label.width}mm`;
  el.style.height = `${label.height}mm`;

  const top = document.createElement("div");
  top.className = "label-top-row";

  const left = document.createElement("span");
  left.textContent = sanitizeText(item.name || "");

  const right = document.createElement("span");
  right.textContent = sanitizeText(item.code || "");

  top.append(left, right);

  const barcodeBox = document.createElement("div");
  barcodeBox.className = "label-barcode-container";

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  barcodeBox.appendChild(svg);

  if (item.barcode) {
    try {
      const value = String(item.barcode).trim();
      const format = barcodeConfig.format;

      if (validateBarcode(value, format)) {
        JsBarcode(svg, value, {
          format,
          width: barcodeConfig.barWidth,
          height: label.height * 1,
          displayValue: false,
          margin: format === "CODE39" ? 10 : 2,
        });
      } else {
        console.warn(`Invalid ${format}:`, value);
      }
    } catch (e) {
      console.warn("Barcode error:", e);
    }
  }

  const bottom = document.createElement("div");
  bottom.className = "label-bottom-text";
  bottom.textContent = sanitizeText(item.barcode || "");

  el.append(top, barcodeBox, bottom);
  return el;
}

/* =========================================================
   📄 PDF EXPORT (FIXED)
========================================================= */

async function generatePDF() {
  const { jsPDF } = window.jspdf;

  const pages = document.querySelectorAll(".page");

  if (!pages.length) {
    alert("Nothing to export");
    return;
  }

  try {
    const inputs = readInputs();
    const config = createLayoutConfig(inputs);

    const pageWidth = config.page.width;
    const pageHeight = config.page.height;

    const pdf = new jsPDF({
      unit: "mm",
      format: [pageWidth, pageHeight],
      orientation: inputs.orientation === "landscape" ? "l" : "p",
    });

    for (let i = 0; i < pages.length; i++) {
      const page = pages[i];

      const canvas = await html2canvas(page, {
        scale: 3,
        useCORS: true,
        backgroundColor: "#ffffff",
      });

      const imgData = canvas.toDataURL("image/png");

      // 🔥 Fit exactly to page
      pdf.addImage(imgData, "PNG", 0, 0, pageWidth, pageHeight);

      // 🔥 Add new page except last
      if (i < pages.length - 1) {
        pdf.addPage([pageWidth, pageHeight]);
      }
    }

    pdf.save("barcodes.pdf");
  } catch (err) {
    console.error(err);
    alert("PDF generation failed");
  }
}

/* =========================================================
   ⚙️ UTILS
========================================================= */

function normalizeValue(v) {
  return v == null ? "" : String(v).trim();
}

function isValidRow(row) {
  return row && normalizeValue(row.barcode).length > 0;
}

function getNumber(input, fallback) {
  const val = Number(input?.value);
  return Number.isNaN(val) ? fallback : val;
}

function validateBarcode(value, format) {
  switch (format) {
    case "EAN13":
      return /^\d{12,13}$/.test(value);
    case "EAN8":
      return /^\d{7,8}$/.test(value);
    case "UPC":
      return /^\d{11,12}$/.test(value);
    case "ITF14":
      return /^\d{14}$/.test(value);
    case "MSI":
      return /^\d+$/.test(value);
    default:
      return true;
  }
}

/* =========================================================
   🔄 MEDIUM UI CONTROL (MISSING - FIX)
========================================================= */

function handleMediumChange() {
  const isRoll = DOM.mediumType?.value === "ROLL";

  if (DOM.rollHint) {
    DOM.rollHint.style.display = isRoll ? "block" : "none";
  }

  toggleInput(DOM.rows, !isRoll);
  toggleInput(DOM.pageWidth, !isRoll);
  toggleInput(DOM.pageHeight, !isRoll);
  toggleInput(DOM.columns, true);
}

function toggleInput(input, enabled) {
  if (!input) return;

  input.disabled = !enabled;
  input.style.opacity = enabled ? "1" : "0.5";
}

function sanitizeText(text) {
  const str = String(text || "").trim();

  // prevent CSV injection (Excel formulas)
  if (/^[=+\-@]/.test(str)) {
    return "'" + str;
  }

  return str;
}
