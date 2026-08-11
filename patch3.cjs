const fs = require('fs');
let code = fs.readFileSync('src/components/VirtualFretboard.tsx', 'utf8');

// replace the outer div to have 'relative'
code = code.replace(
  '<div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 sm:p-5 shadow-xl text-white select-none w-full">',
  '<div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 sm:p-5 shadow-xl text-white select-none w-full relative">'
);

// move overlayContent to the top of the outer div
code = code.replace('{overlayContent}\n          ', '');
code = code.replace(
  '<div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 sm:p-5 shadow-xl text-white select-none w-full relative">',
  '<div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 sm:p-5 shadow-xl text-white select-none w-full relative">\n      {overlayContent}'
);

fs.writeFileSync('src/components/VirtualFretboard.tsx', code);
console.log("Patched VirtualFretboard");
