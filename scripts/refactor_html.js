const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, '../pages');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(file));
        } else if (file.endsWith('.html')) {
            results.push(file);
        }
    });
    return results;
}

const htmlFiles = walk(pagesDir);

htmlFiles.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    
    // Remove nav block (handling multi-line)
    content = content.replace(/<nav[\s\S]*?<\/nav>/g, '');
    
    // Remove footer block
    content = content.replace(/<footer[\s\S]*?<\/footer>/g, '');
    
    // If not already in JS, we need to ensure JS adds it, but we can just remove the HTML for now 
    // since the JS files will be updated to call Components.renderNavbar()
    
    fs.writeFileSync(file, content);
    console.log(`Refactored ${file}`);
});
