# Barcode Webapp

A web application that reads a CSV file and generates barcode label previews directly in the browser. Designed for simple barcode generation and thermal label printing workflows.

---

## 🚀 Features

- 📂 Upload CSV file with predefined format
- 🏷️ Generates barcodes using supported formats:
  - Code 128
  - Code 39
  - EAN-13
  - EAN-8
  - UPC-A

- 🖥️ Live preview of generated labels
- 🧾 Supports label grid layout (rows × columns)
- 📄 Download labels as PDF
- 🖨️ Print-ready output
- 📱 Responsive UI (Bootstrap-based)

---

## 📁 CSV Format (Required)

The application currently supports a **fixed CSV structure**:

```
name,code,barcode
Item1,Code1,123456
Item2,Code2,789012
```

### Column Description

- `name` → Displayed as top text on label
- `code` → Displayed as secondary text
- `barcode` → Used to generate barcode

⚠️ **Important:**

- Column names must match exactly: `name`, `code`, `barcode`
- Changing column names will break the application

---

## 🧠 How It Works

1. Upload CSV file
2. Data is parsed using PapaParse
3. Each row is converted into a label
4. Barcode is generated using JsBarcode
5. Labels are rendered in preview grid
6. User can print or download as PDF

---

## 🖥️ Getting Started

### 1. Install dependencies

```
npm install
```

### 2. Start development server

```
npm start
```

Open in browser:

```
http://localhost:8080
```

---

## 🛠️ Build & Test

- Run tests:

  ```
  npm test
  ```

- Build for production:

  ```
  npm run build
  ```

---

## 🧩 Technologies Used

- **PapaParse** → CSV parsing
- **JsBarcode** → Barcode generation
- **Bootstrap 5** → Responsive UI
- **html2canvas** → Preview rendering
- **jsPDF** → PDF generation

---

## 📐 Label & Print Features

- Custom label dimensions (mm)
- Configurable rows and columns
- Supports:
  - A4 / A5 layouts
  - Custom label sheets
  - Sticker roll mode

- Layout designed to maintain alignment accuracy

---

## ⚠️ Limitations

- ❌ CSV column names are fixed (not dynamic)
- ❌ No field mapping UI
- ❌ Barcode width may vary between formats (e.g., Code128 vs Code39)

---

## 🔮 Future Improvements

- Dynamic CSV column mapping
- Barcode width normalization
- Zoom / fit preview option
- Advanced label customization

---

## 📌 Project

```
barcodes-printer
```

---

## 👨‍💻 Author

A browser-based barcode label generator focused on simplicity and print accuracy.
