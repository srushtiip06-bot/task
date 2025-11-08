const fs = require('fs');
const path = require('path');

// Function to fix JSX files
function fixJsxFile(content) {
  // Fix broken forwardRef syntax: React.forwardRef ( to React.forwardRef((
  content = content.replace(/React\.forwardRef\s+\(/g, 'React.forwardRef((');
  
  // Fix forwardRef with missing parameters
  content = content.replace(/React\.forwardRef\(\(\s*<(\w+)/g, 'React.forwardRef(({ className, ...props }, ref) => (\n  <$1');
  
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
console.log('Starting final JSX files fix...');
processDirectory(componentsDir);
console.log('Fix complete!');
