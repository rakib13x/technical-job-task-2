import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";
import { fileURLToPath } from "url";
import { dirname } from "path";
import process from "process";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const csvFilePath = path.join(__dirname, "../website.csv");
const buildDir = path.join(__dirname, "../build");

if (!fs.existsSync(buildDir)) {
  fs.mkdirSync(buildDir);
}

try {
  const csvContent = fs.readFileSync(csvFilePath, "utf-8");
  const records = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
  });

  records.forEach((record) => {
    const domainFolder = path.join(buildDir, record.domain);

    if (!fs.existsSync(domainFolder)) {
      fs.mkdirSync(domainFolder);
    }

    copyTemplateFiles(domainFolder, record);
  });

  console.log("Website generation completed successfully!");
} catch (error) {
  console.error("Error generating websites:", error);
  process.exit(1);
}

function getRandomWord(words) {
  return words[Math.floor(Math.random() * words.length)];
}

function processDynamicText(text, websiteData = {}) {
  const randomPattern = /\[\[(.*?)\]\]/g;
  const dataPattern = /\{\{\s*(\w+)\s*\}\}/g;

  let processedText = text.replace(randomPattern, (match, content) => {
    const words = content.split("|").map((word) => word.trim());
    return getRandomWord(words);
  });

  processedText = processedText.replace(dataPattern, (match, fieldName) => {
    return websiteData[fieldName] || match;
  });

  return processedText;
}

function copyTemplateFiles(targetDir, websiteData) {
  const packageJson = {
    name: websiteData.domain,
    private: true,
    version: "0.0.0",
    type: "module",
    scripts: {
      dev: "npx --no-install vite --config ../../vite.config.js",
      build: "npx --no-install vite build --config ../../vite.config.js",
      preview: "npx --no-install vite preview --config ../../vite.config.js",
    },
  };

  fs.writeFileSync(
    path.join(targetDir, "package.json"),
    JSON.stringify(packageJson, null, 2)
  );

  const configFiles = ["vite.config.js", "eslint.config.js", "index.html"];
  configFiles.forEach((file) => {
    const content = fs.readFileSync(path.join(__dirname, "..", file), "utf-8");
    fs.writeFileSync(path.join(targetDir, file), content);
  });

  const srcDir = path.join(targetDir, "src");
  fs.mkdirSync(srcDir, { recursive: true });

  const componentsDir = path.join(srcDir, "components");
  fs.mkdirSync(componentsDir, { recursive: true });

  const assetsDir = path.join(srcDir, "assets");
  fs.mkdirSync(assetsDir, { recursive: true });
  fs.copyFileSync(
    path.join(__dirname, "../src/assets/react.svg"),
    path.join(assetsDir, "react.svg")
  );

  const publicDir = path.join(targetDir, "public");
  fs.mkdirSync(publicDir, { recursive: true });
  fs.copyFileSync(
    path.join(__dirname, "../public/vite.svg"),
    path.join(publicDir, "vite.svg")
  );

  const heroTemplate = "[[Quick | Fast | Speedy]] delivery service in dhaka";
  const processedHeroText = processDynamicText(heroTemplate);

  const headingComponentContent = `import React from "react";

export default function Heading() {
  return (
    <div className="hero-section">
      <h2>${processedHeroText}</h2>
    </div>
  );
}`;

  const contactComponentContent = `import React from "react";

export default function Contact() {
  return (
    <>
      <p>Phone: ${websiteData.phone}</p>
      <p>Address: ${websiteData.address}</p>
    </>
  );
}`;

  fs.writeFileSync(
    path.join(componentsDir, "Heading.jsx"),
    headingComponentContent
  );
  fs.writeFileSync(
    path.join(componentsDir, "Contact.jsx"),
    contactComponentContent
  );

  const appJsxContent = `import Heading from './components/Heading'
import Contact from './components/Contact'
import './App.css'

function App() {
  return (
    <>
      <h1>${websiteData.title}</h1>
      <Heading />
      <p>${websiteData.description}</p>
      <Contact />
    </>
  )
}

export default App`;

  fs.writeFileSync(path.join(srcDir, "App.jsx"), appJsxContent);

  ["main.jsx", "App.css", "index.css"].forEach((file) => {
    const content = fs.readFileSync(
      path.join(__dirname, "../src", file),
      "utf-8"
    );
    fs.writeFileSync(path.join(srcDir, file), content);
  });

  console.log(
    `Generated complete React app for ${websiteData.domain} with modular components`
  );
}
