import type { BotButtonStyle } from "./shop-layout";

/**
 * Profile screen buttons, in the order they are drawn: the top row holds the
 * first two, the bottom row holds the last one.
 */
export const PROFILE_BUTTON_SLOTS = ["orders", "refer", "share", "tiers", "back"] as const;

export type ProfileButtonSlot = (typeof PROFILE_BUTTON_SLOTS)[number];

/**
 * Profile screen colours: the two buttons at the top (Orders, Refer & Earn)
 * and the single Back button at the bottom are blue; the rows in between keep
 * the green menu colour.
 */
export const PROFILE_BUTTON_COLORS: Record<ProfileButtonSlot, BotButtonStyle> = {
  orders: "primary",
  refer: "primary",
  share: "success",
  tiers: "success",
  back: "primary",
};

type Styleable = { style?: BotButtonStyle };

/**
 * Colour the profile keyboard by button position. Rows and labels are never
 * touched, and an unexpected layout is returned untouched so a future edit
 * cannot mis-colour a button.
 */
export function styleProfileRows<T extends Styleable>(rows: T[][]): T[][] {
  if (rows.flat().length !== PROFILE_BUTTON_SLOTS.length) return rows;
  let i = 0;
  return rows.map((row) =>
    row.map((b) => {
      const slot = PROFILE_BUTTON_SLOTS[i++]!;
      return { ...b, style: PROFILE_BUTTON_COLORS[slot] } as T;
    }),
  );
}
