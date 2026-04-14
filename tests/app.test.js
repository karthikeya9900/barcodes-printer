// tests/app.test.js - Unit tests for app.js

const { JSDOM } = require("jsdom");

// Setup JSDOM
const dom = new JSDOM(
  '<!DOCTYPE html><html><body><input id="csvFileInput"><div id="preview"></div></body></html>',
);
global.document = dom.window.document;
global.window = dom.window;

// Mock JsBarcode
global.JsBarcode = jest.fn();

// Import the functions
const { createLabel } = require("../src/js/app.js");

describe("createLabel", () => {
  test("creates a label div with correct content", () => {
    const item = {
      name: "Test Name",
      code: "Test Code",
      barcode: "123456",
    };
    const posX = 55;

    const label = createLabel(item, posX);

    expect(label.className).toBe("label");
    expect(label.querySelectorAll("div")).toHaveLength(2); // top row, bottom
    expect(label.querySelector("svg")).toBeTruthy();

    // Check JsBarcode was called
    expect(global.JsBarcode).toHaveBeenCalledWith(
      expect.any(Object),
      "123456",
      expect.objectContaining({ format: "CODE39" }),
    );
  });
});
