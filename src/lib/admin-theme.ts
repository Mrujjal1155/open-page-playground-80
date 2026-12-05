export type AdminTheme = "black";
export const ADMIN_THEME_STORAGE_KEY = "resellio-admin-theme";

export function resolveAdminTheme(_value: string | null): AdminTheme {
  return "black";
}

export function adminThemeClass(_theme: AdminTheme): string {
  return "dark admin-theme admin-deep-black";
}
