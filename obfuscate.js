const fs = require("fs");
const path = require("path");
const javascriptObfuscator = require("javascript-obfuscator");

// Đường dẫn đến thư mục chứa mã JavaScript đã build
const buildDir = path.join(__dirname, "/.next"); // hoặc thư mục build của bạn

// Hàm obfuscate mã JavaScript
const obfuscateFiles = (dir) => {
  fs.readdirSync(dir).forEach((file) => {
    const filePath = path.join(dir, file);

    if (fs.statSync(filePath).isDirectory()) {
      // Nếu là thư mục, đệ quy vào trong
      obfuscateFiles(filePath);
    } else if (filePath.endsWith(".js")) {
      // Nếu là file JavaScript, obfuscate
      console.log(`Obfuscating ${filePath}`);

      const code = fs.readFileSync(filePath, "utf8");
      const obfuscatedCode = javascriptObfuscator
        .obfuscate(code, {
          compact: true,
          controlFlowFlattening: true,
        })
        .getObfuscatedCode();

      fs.writeFileSync(filePath, obfuscatedCode, "utf8");
    }
  });
};

obfuscateFiles(buildDir);
