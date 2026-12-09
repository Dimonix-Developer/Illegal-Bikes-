const fs=require('fs');
const path=require('path');
const files=['index.html','game.js','three.min.js','manifest.webmanifest','sw.js'];
const out=path.join(__dirname,'www');
fs.rmSync(out,{recursive:true,force:true});
fs.mkdirSync(out,{recursive:true});
for(const file of files){if(!fs.existsSync(path.join(__dirname,file)))throw new Error('Missing web file: '+file);fs.copyFileSync(path.join(__dirname,file),path.join(out,file));}
console.log('Prepared Capacitor web assets in www/');
