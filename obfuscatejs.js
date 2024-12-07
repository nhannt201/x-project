const fs = require("fs");
const path = require("path");
const javascriptObfuscator = require("javascript-obfuscator");

// Đường dẫn đến thư mục chứa mã JavaScript đã build
const buildDir = path.join(__dirname, "/.next"); // hoặc thư mục build của bạn

// Danh sách các thư mục cần bỏ qua
const excludeDirs = ["cache", "server"]; // Thay thế bằng tên các thư mục bạn muốn bỏ qua

// Danh sách các tiền tố của file cần bỏ qua
const excludeFilePrefixes = [
  "8004-",
  "0e762574.",
  "3308-",
  "7295-",
  "c15bf2b0-",
  "f5e865f6-",
  "8173-",
]; // Thay thế bằng các tiền tố bạn muốn bỏ qua

// Hàm kiểm tra xem file có cần bỏ qua hay không
const shouldExcludeFile = (fileName) => {
  return excludeFilePrefixes.some((prefix) => fileName.startsWith(prefix));
};

// Hàm obfuscate mã JavaScript
const obfuscateFiles = (dir) => {
  fs.readdirSync(dir).forEach((file) => {
    const filePath = path.join(dir, file);

    if (fs.statSync(filePath).isDirectory()) {
      if (excludeDirs.includes(file)) {
        // Nếu thư mục nằm trong danh sách bỏ qua, thì bỏ qua
        console.log(`Bỏ qua thư mục ${filePath}`);
      } else {
        // Nếu là thư mục, đệ quy vào trong
        obfuscateFiles(filePath);
      }
    } else if (file.endsWith(".js")) {
      if (shouldExcludeFile(file)) {
        // Nếu file cần bỏ qua, thì bỏ qua
        console.log(`Bỏ qua file ${filePath}`);
      } else {
        // Nếu là file JavaScript, tiến hành mã hóa
        console.log(`Mã hóa ${filePath}`);

        const code = fs.readFileSync(filePath, "utf8");
        const obfuscatedCode = javascriptObfuscator
          .obfuscate(code, {
            compact: true,
            controlFlowFlattening: false,
            deadCodeInjection: false,
            debugProtection: false,
            debugProtectionInterval: 0,
            disableConsoleOutput: true,
            identifierNamesGenerator: "hexadecimal",
            log: false,
            numbersToExpressions: false,
            renameGlobals: false,
            selfDefending: true,
            simplify: true,
            splitStrings: false,
            stringArray: true,
            stringArrayCallsTransform: false,
            stringArrayEncoding: [],
            stringArrayIndexShift: true,
            stringArrayRotate: true,
            stringArrayShuffle: true,
            stringArrayWrappersCount: 1,
            stringArrayWrappersChainedCalls: true,
            stringArrayWrappersParametersMaxCount: 2,
            stringArrayWrappersType: "variable",
            stringArrayThreshold: 0.75,
            unicodeEscapeSequence: false,
          })
          .getObfuscatedCode();

        fs.writeFileSync(filePath, obfuscatedCode, "utf8");
      }
    }
  });
};

obfuscateFiles(buildDir);
