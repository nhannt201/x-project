import { LayoutSetting } from "@/types/settings";

export const DEFAULT_CONFIG: {
  layoutSettings: LayoutSetting;
} = {
  layoutSettings: {
    layoutColor: "#ffffff",
    layoutHeight: 1811,
  },
};

export const DEFAULT_LG_WIDTH = 1280;
export const DEFAULT_SM_WIDTH = 770;
export const DEFAULT_XS_WIDTH = 320;

export const DEFAULT_COLS = 120;
export const DEFAULT_ROWS_HEIGHT = 3;

export const LIST_FONTS = [
  { label: "Alegreya", value: "Alegreya" },
  { label: "Arimo", value: "Arimo" },
  { label: "Inter", value: "Inter" },
  { label: "Itim", value: "Itim" },
  { label: "Josefin Sans", value: "Josefin_Sans" },
  { label: "Merriweather Sans", value: "Merriweather_Sans" },
  { label: "Montserrat", value: "Montserrat" },
  { label: "Mulish", value: "Mulish" },
  { label: "Noto Sans", value: "Noto_Sans" },
  { label: "Nunito", value: "Nunito" },
  { label: "Nunito Sans", value: "Nunito_Sans" },
  { label: "Open Sans", value: "Open_Sans" },
  { label: "Oswald", value: "Oswald" },
  { label: "Playfair Display", value: "Playfair_Display" },
  { label: "Quicksand", value: "Quicksand" },
  { label: "Raleway", value: "Raleway" },
  { label: "Roboto Condensed", value: "Roboto_Condensed" },
  { label: "Roboto Mono", value: "Roboto_Mono" },
  { label: "Source Code Pro", value: "Source_Code_Pro" },
];
