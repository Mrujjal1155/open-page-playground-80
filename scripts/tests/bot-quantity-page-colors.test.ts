import { expect, test } from "bun:test";
import {
  quantityRowStyle,
  styleQuantityPageRows,
} from "../../src/lib/bot/quantity-page-colors";

test("a row with one button is blue", () => {
  expect(quantityRowStyle(1)).toBe("primary");
});

test("a row with two or more buttons is green", () => {
  expect(quantityRowStyle(2)).toBe("success");
  expect(quantityRowStyle(3)).toBe("success");
  expect(quantityRowStyle(4)).toBe("success");
});

test("the quantity keyboard colours single rows blue and quantity rows green", () => {
  const kb = styleQuantityPageRows([
    [{ text: "🌐 Buy on Website ↗", url: "https://resellio.store" }],
    [
      { text: "1×", callback_data: "buy:p:1" },
      { text: "2×", callback_data: "buy:p:2" },
      { text: "3×", callback_data: "buy:p:3" },
    ],
    [
      { text: "5×", callback_data: "buy:p:5" },
      { text: "10×", callback_data: "buy:p:10" },
    ],
    [{ text: "🏷️ Custom quantity", callback_data: "cq:p" }],
    [
      { text: "➕ Add 1 to cart", callback_data: "cadd:p:1" },
      { text: "➕ Add 5", callback_data: "cadd:p:5" },
    ],
    [{ text: "⬅️ Back", callback_data: "p:p", style: "danger" }],
  ]);

  expect(kb.map((row) => row.map((b) => b.style))).toEqual([
    ["primary"],
    ["success", "success", "success"],
    ["success", "success"],
    ["primary"],
    ["success", "success"],
    ["primary"],
  ]);
});

test("a row with no buttons is dropped instead of sent to telegram", () => {
  const kb = styleQuantityPageRows([[], [{ text: "⬅️ Back", callback_data: "p:p" }]]);
  expect(kb.length).toBe(1);
  expect(kb[0]![0]!.style).toBe("primary");
});
