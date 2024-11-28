// next-css-obfuscator.config.cjs
module.exports = {
  enable: true,
  mode: "random",
  refreshClassConversionJson: true,
  classIgnore: [
    "vsc-initialized",
    /font*/,
    /animation*/,
    /layout*/,
    /react-grid-item*/,
  ],
  allowExtensions: [".jsx", ".tsx", ".js", ".ts", ".html", ".rsc"],
  blackListedFolderPaths: [
    "./.next/cache",
    /\.next\/server\/pages\/api/,
    /_document..*js/,
    /_app-.*/,
    /__.*/, // <= helpful for Local Fonts
  ],
  classLength: 6,
  classPrefix: "uyu_",
  enableMarkers: true, // Enable or disable the obfuscate marker classes.
  markers: ["obs"], // Classes that indicate component(s) need to obfuscate.
  removeMarkersAfterObfuscated: true, // Remove the obfuscation markers from HTML elements after obfuscation.
  removeOriginalCss: false, // Delete original CSS from CSS files if it has a obfuscated version.
};
