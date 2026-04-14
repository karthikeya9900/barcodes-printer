# Barcode Webapp

A web application that reads a CSV file and generates barcode previews in the browser.

## Features

- Upload CSV file with columns: name, code, barcode
- Generates Code 39 barcodes
- Previews labels in pairs (left and right) as per thermal printer layout
- Browser-only rendering, no server required

## Getting Started

1. Install dependencies:
   ```
   npm install
   ```

2. Start the development server:
   ```
   npm start
   ```
   Open http://localhost:8080 in your browser.

3. Upload a CSV file with the following format:
   ```
   name,code,barcode
   Item1,Code1,123456
   Item2,Code2,789012
   ```

## Build and Test

- Run tests: `npm test`
- Build for production: `npm run build`

## Dependencies

- PapaParse: CSV parsing
- JsBarcode: Barcode generation"# barcodes-printer" 
