const fs = require('fs');
const path = require('path');

// Function to convert TSX to JSX
function convertTsxToJsx(content) {
  // Fix import * from "react" to import * as React from "react"
  content = content.replace(/import\s+\*\s+"react"/g, 'import * as React from "react"');
  
  // Remove type imports
  content = content.replace(/import\s+type\s+\{[^}]+\}\s+from\s+['"][^'"]+['"];?\s*/g, '');
  content = content.replace(/,\s*type\s+\w+/g, '');
  
  // Remove interface declarations
  content = content.replace(/interface\s+\w+\s*\{[^}]*\}/gs, '');
  content = content.replace(/export\s+interface\s+\w+\s*\{[^}]*\}/gs, '');
  
  // Remove React.forwardRef generic types
  content = content.replace(/React\.forwardRef<[^>]+>/g, 'React.forwardRef');
  
  // Remove generic type parameters from function calls
  content = content.replace(/(\w+)<[^>]+>\(/g, '$1(');
  
  // Remove type annotations from function parameters
  content = content.replace(/(\w+)\s*:\s*[\w<>[\]|&\s,{}()\.]+(?=\s*[,)])/g, '$1');
  
  // Remove return type annotations
  content = content.replace(/\):\s*[\w<>[\]|&\s\.]+\s*=>/g, ') =>');
  content = content.replace(/\):\s*[\w<>[\]|&\s\.]+\s*\{/g, ') {');
  
  // Remove type assertions
  content = content.replace(/as\s+[\w<>[\]|&\s\.]+/g, '');
  
  // Remove React.FC and similar type annotations
  content = content.replace(/:\s*React\.FC<[^>]+>/g, '');
  content = content.replace(/:\s*FC<[^>]+>/g, '');
  
  // Remove type annotations from variable declarations
  content = content.replace(/(const|let|var)\s+(\w+)\s*:\s*[\w<>[\]|&\s\.]+\s*=/g, '$1 $2 =');
  
  // Remove satisfies keyword
  content = content.replace(/satisfies\s+[\w<>[\]|&\s\.]+/g, '');
  
  // Remove VariantProps and similar type utilities
  content = content.replace(/&\s*VariantProps<[^>]+>/g, '');
  
  return content;
}

// Function to process a directory recursively
function processDirectory(dirPath) {
  const files = fs.readdirSync(dirPath);
  
  files.forEach(file => {
    const filePath = path.join(dirPath, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      processDirectory(filePath);
    } else if (file.endsWith('.tsx')) {
      const content = fs.readFileSync(filePath, 'utf8');
      const jsxContent = convertTsxToJsx(content);
      const jsxPath = filePath.replace('.tsx', '.jsx');
      
      fs.writeFileSync(jsxPath, jsxContent, 'utf8');
      fs.unlinkSync(filePath);
      
      console.log(`Converted: ${filePath} -> ${jsxPath}`);
    }
  });
}

// Start conversion
const componentsDir = path.join(__dirname, 'src', 'components');
console.log('Starting TSX to JSX conversion...');
processDirectory(componentsDir);
console.log('Conversion complete!');
