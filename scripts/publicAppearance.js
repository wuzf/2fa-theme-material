import { hostAppearance } from "../src/hostAppearance.js";
import { theme } from "../theme.config.js";

// All 4 Morandi seed palettes transform public sign-in & OTP page surfaces.
const publicSettings = ["palette"];

/** Build-time data only: the sign-in page, first-time setup and public OTP
    pages use these colours without loading the theme's JavaScript or CSS. */
export function createPublicAppearance() {
  const defaults = Object.fromEntries(
    theme.settings.map(({ key, default: value }) => [key, value]),
  );
  const baseline = {
    light: hostAppearance(defaults, false),
    dark: hostAppearance(defaults, true),
  };
  const variants = publicSettings.map((key) => {
    const field = theme.settings.find((setting) => setting.key === key);
    if (!field || !["boolean", "select"].includes(field.type))
      throw new Error(`Unsupported public appearance setting: ${key}`);
    const values =
      field.type === "boolean"
        ? [false, true]
        : field.options.map(({ value }) => value);
    return {
      setting: key,
      values: Object.fromEntries(
        values.map((value) => [
          String(value),
          Object.fromEntries(
            ["light", "dark"].map((mode) => [
              mode,
              Object.fromEntries(
                Object.entries(
                  hostAppearance(
                    { ...defaults, [key]: value },
                    mode === "dark",
                  ),
                ).filter(
                  ([token, next]) =>
                    JSON.stringify(next) !==
                    JSON.stringify(baseline[mode][token]),
                ),
              ),
            ]),
          ),
        ]),
      ),
    };
  });
  return {
    formatVersion: 1,
    ...baseline,
    fonts: [],
    variants,
  };
}
