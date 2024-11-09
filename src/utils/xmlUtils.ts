// utils/xmlUtils.ts

/**
 * Escapes special characters in a string for safe insertion into XML.
 * @param str The string to escape.
 * @returns The escaped string.
 */
export const escapeXml = (str: string): string => {
  return str.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case "&":
        return "&amp;";
      case "'":
        return "&apos;";
      case '"':
        return "&quot;";
      default:
        return c;
    }
  });
};
