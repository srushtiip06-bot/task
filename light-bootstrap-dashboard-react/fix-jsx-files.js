const fs = require('fs');
const path = require('path');

// Function to fix JSX files
function fixJsxFile(content) {
  // Fix import * "react" to import * as React from "react"
  content = content.replace(/import\s+\*\s+"react"/g, 'import * as React from "react"');
  
  // Remove type keyword from imports
  content = content.replace(/import\s+\{([^}]*),\s*type\s+(\w+)([^}]*)\}\s+from/g, 'import {$1$3} from');
  content = content.replace(/import\s+\{\s*type\s+(\w+)\s*\}\s+from\s+['"][^'"]+['"];?\s*/g, '');
  
  // Remove interface declarations
  content = content.replace(/export\s+interface\s+\w+\s*\{[^}]*\}/gs, '');
  content = content.replace(/export\s+interface\s+\w+[\s\S]*?(?=\n\nexport|$)/g, '');
  
  // Remove React.forwardRef generic types
  content = content.replace(/React\.forwardRef<[^>]+,\s*[^>]+>/g, 'React.forwardRef');
  
  // Remove type annotations from function parameters in forwardRef
  content = content.replace(/\(\s*\{\s*([^}]+)\s*\}\s*:\s*[^,)]+,\s*ref\s*\)/g, '({ $1 }, ref)');
  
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
    } else if (file.endsWith('.jsx')) {
      const content = fs.readFileSync(filePath, 'utf8');
      const fixedContent = fixJsxFile(content);
      
      if (content !== fixedContent) {
        fs.writeFileSync(filePath, fixedContent, 'utf8');
        console.log(`Fixed: ${filePath}`);
      }
    }
  });
}

// Start fixing
const componentsDir = path.join(__dirname, 'src', 'components');
console.log('Starting JSX files fix...');
processDirectory(componentsDir);
console.log('Fix complete!');
