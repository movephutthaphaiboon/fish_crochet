// Catalog data: yarn colors, button colors, default designs.
// Codes (Y01, B1...) appear in the saved image so the shop can read the order.

window.YARN = [
  { code: "Y01", name: "ขาวครีม",      hex: "#efe6d2" },
  { code: "Y02", name: "เบจ",          hex: "#dcc39a" },
  { code: "Y03", name: "น้ำตาลอ่อน",    hex: "#b07d4f" },
  { code: "Y04", name: "น้ำตาลเข้ม",    hex: "#6b3f24" },
  { code: "Y05", name: "เขียวหม่น",     hex: "#b4b99a" },
  { code: "Y06", name: "เขียวเทา",      hex: "#8c9c84" },
  { code: "Y07", name: "เขียวมะนาว",    hex: "#a6cc3a" },
  { code: "Y08", name: "เขียวมรกต",     hex: "#0f7a3e" },
  { code: "Y09", name: "เขียวขี้ม้า",     hex: "#6f7d2b" },
  { code: "Y10", name: "เขียวเข้ม",     hex: "#2e5226" },
  { code: "Y11", name: "เขียวหัวเป็ด",   hex: "#1f4a45" },
  { code: "Y12", name: "ฟ้าพาสเทล",     hex: "#a9cbe0" },
  { code: "Y13", name: "ชมพูพาสเทล",    hex: "#efb8c4" },
  { code: "Y14", name: "ม่วงลาเวนเดอร์", hex: "#c3b1dc" },
  { code: "Y15", name: "เหลืองมัสตาร์ด", hex: "#d9a53a" },
  { code: "Y16", name: "ส้มอิฐ",        hex: "#c0643a" },
];

window.BUTTONS = [
  { code: "B1", name: "ฟ้าใส",  hex: "#cfe0ea" },
  { code: "B2", name: "ดำ",     hex: "#26221f" },
  { code: "B3", name: "ขาว",    hex: "#f4f1ea" },
  { code: "B4", name: "น้ำตาล", hex: "#6b4a30" },
];

// Colorable parts of each fish. kind = which palette the part uses.
window.FISH_TYPES = {
  layer: {
    label: "ปลาลายชั้น",
    parts: [
      { id: "head",  name: "หัว",     kind: "yarn" },
      { id: "band1", name: "ชั้น 1",  kind: "yarn" },
      { id: "band2", name: "ชั้น 2",  kind: "yarn" },
      { id: "band3", name: "ชั้น 3",  kind: "yarn" },
      { id: "band4", name: "ชั้น 4",  kind: "yarn" },
      { id: "band5", name: "ชั้น 5",  kind: "yarn" },
      { id: "eye",   name: "ตากระดุม", kind: "button" },
    ],
    // Default = the green fish in our signature photo
    defaults: { head: "Y11", band1: "Y05", band2: "Y08", band3: "Y07", band4: "Y10", band5: "Y06", eye: "B1" },
  },
  classic: {
    label: "ปลาคลาสสิก",
    parts: [
      { id: "body",   name: "ตัว",     kind: "yarn" },
      { id: "stripe", name: "แถบลาย",  kind: "yarn" },
      { id: "fin",    name: "ครีบ",    kind: "yarn" },
      { id: "tail",   name: "หาง",     kind: "yarn" },
      { id: "eye",    name: "ตากระดุม", kind: "button" },
    ],
    // Default = the cream/brown fish in our photo
    defaults: { body: "Y02", stripe: "Y04", fin: "Y02", tail: "Y02", eye: "B2" },
  },
};

// Look up a color entry by code. Custom colors are stored as "#rrggbb".
window.colorOf = function (code) {
  if (code && code[0] === "#") return { code: code.toUpperCase(), name: "สีพิเศษ", hex: code };
  return window.YARN.concat(window.BUTTONS).find(function (c) { return c.code === code; });
};
