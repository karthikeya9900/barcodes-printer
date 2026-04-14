const usb = require("usb");
const fs = require("fs");
const csv = require("csv-parser");

const LABEL_WIDTH_MM = 50; //
const LABEL_HEIGHT_MM = 25;
const DPI = 8;

const labelWidth = LABEL_WIDTH_MM * DPI;

// positions
const LEFT_X = 55;
const RIGHT_X = labelWidth + 45;

const BARCODE_Y = 60;
const TEXT_TOP_Y = 30;
const TEXT_BOTTOM_Y = 80;

// Read CSV
const rows = [];

fs.createReadStream("data.csv")
  .pipe(csv())
  .on("data", (data) => rows.push(data))
  .on("end", () => {
    printLabels(rows);
  });

function printLabels(data) {
  let cmds = [
    "GAPDETECT",
    `SIZE ${LABEL_WIDTH_MM * 2} mm, ${LABEL_HEIGHT_MM} mm`,
    "GAP 3 mm, 0",
  ];

  // Process 2 records per print (left + right)
  for (let i = 0; i < data.length; i += 2) {
    cmds.push("CLS");

    const left = data[i];
    const right = data[i + 1];

    // LEFT LABEL
    if (left) {
      cmds.push(
        `TEXT ${LEFT_X},${TEXT_TOP_Y},"3",0,1,1,"${left.name}"`,
        `TEXT ${LEFT_X + 200},${TEXT_TOP_Y},"3",0,1,1,"${left.code}"`,
        `BARCODE ${LEFT_X},${BARCODE_Y},"128",70,2,0,3,2,"${left.barcode}"`,
        `TEXT ${LEFT_X},${TEXT_BOTTOM_Y},"0",0,1,2,"${left.barcode}"`,
      );
    }

    // RIGHT LABEL
    if (right) {
      cmds.push(
        `TEXT ${RIGHT_X},${TEXT_TOP_Y},"3",0,1,1,"${right.name}"`,
        `TEXT ${RIGHT_X + 200},${TEXT_TOP_Y},"3",0,1,1,"${right.code}"`,
        `BARCODE ${RIGHT_X},${BARCODE_Y},"128",70,2,0,3,2,"${right.barcode}"`,
        `TEXT ${RIGHT_X},${TEXT_BOTTOM_Y},"0",0,1,2,"${right.barcode}"`,
      );
    }

    cmds.push("PRINT 1");
  }

  cmds.push("END");

  sendToPrinter(cmds);
}

function sendToPrinter(cmds) {
  let device = usb.findByIds(11652, 35898);

  device.open();
  device.interfaces[0].claim();

  const outEndpoint = device.interfaces[0].endpoints.find(
    (e) => e.direction === "out",
  );

  outEndpoint.transferType = 2;

  outEndpoint.transfer(Buffer.from(cmds.join("\r\n")), (err) => {
    if (err) console.error("Print error:", err);
    device.close();
  });
}
