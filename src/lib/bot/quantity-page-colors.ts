import type { Button, ButtonStyle } from "@/lib/telegram.server";

/**
 * Colour rule for the bot's quantity page.
 *
 * Telegram inline buttons accept only four native styles:
 * primary (blue), success (green), danger (red) and default
 * (Telegram's normal, unhighlighted button colour).
 *
 * Rule: a row that holds a single button is blue — "Buy on Website",
 * "Custom quantity" and "Back". A row that holds two or more buttons is
 * green — the quantity shortcuts (1/2/3, 5/10) and the add-to-cart pair.
 * Rows with no buttons (no linked website, for example) are dropped so
 * Telegram never receives an empty keyboard row.
 */

/** The two colours this page ever uses. */
export type QuantityPageColor = Extract<ButtonStyle, "primary" | "success">;

/** Native Telegram style for one quantity-page row, by how many buttons it holds. */
export function quantityRowStyle(rowLength: number): QuantityPageColor {
  return rowLength <= 1 ? "primary" : "success";
}

/** Apply the rule to every row of the quantity keyboard, dropping empty rows. */
export function styleQuantityPageRows(rows: Button[][]): Button[][] {
  return rows
    .filter((row) => row.length > 0)
    .map((row) => {
      const style = quantityRowStyle(row.length);
      return row.map((button) => ({ ...button, style }));
    });
}
