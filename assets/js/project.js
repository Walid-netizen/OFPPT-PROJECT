(function(){
  const code = document.getElementById('code');
  const lang = document.getElementById('language');
  const out = document.getElementById('output');
  const runBtn = document.getElementById('runBtn');
  const clearBtn = document.getElementById('clearBtn');
  if(!code || !lang || !out) return;

  const presets = {
    python: 'print("Bonjour OFPPT !")\nfor i in range(3):\n    print("i =", i)',
    cpp: '#include <iostream>\nusing namespace std;\nint main(){\n  cout << "Bonjour OFPPT !" << endl;\n  for(int i=0;i<3;i++) cout << "i=" << i << endl;\n  return 0;\n}',
    go: 'package main\nimport "fmt"\nfunc main(){\n  fmt.Println("Bonjour OFPPT !")\n  for i:=0; i<3; i++ { fmt.Println("i =", i) }\n}'
  };

  // Initialize editor with Python preset
  if(!code.value) code.value = presets.python;

  function writeLine(text, cls){
    const span = document.createElement('span');
    span.className = 'token ' + (cls||'out');
    span.textContent = text + '\n';
    out.appendChild(span);
    out.scrollTop = out.scrollHeight;
  }

  function clearConsole(){
    out.textContent = '';
  }

  function simulatePython(src){
    // Very small interpreter: support print("...") and print with variables
    const lines = src.split(/\r?\n/);
    for(const rawLine of lines){
      const line = rawLine.trim();
      if(!line) continue;
      if(/^#/.test(line)) continue; // comment
      const m = line.match(/^print\((.*)\)$/);
      if(m){
        let inside = m[1].trim();
        if(/^".*"$/.test(inside) || /^'.*'$/.test(inside)){
          writeLine(inside.slice(1,-1));
        } else if(/,/.test(inside)){
          const parts = inside.split(',').map(s=>s.trim().replace(/^"|"$/g,''));
          writeLine(parts.join(' '));
        } else {
          writeLine(inside);
        }
        continue;
      }
      const forMatch = line.match(/^for\s+(\w+)\s+in\s+range\((\d+)\):$/);
      if(forMatch){
        // naive block handling: next indented line must be a print(...)
        const idx = lines.indexOf(rawLine);
        const body = lines[idx+1] ? String(lines[idx+1]) : '';
        const bodyTrim = body.replace(/^\s+/, '');
        const count = parseInt(forMatch[2],10);
        const varName = forMatch[1];
        const printBody = bodyTrim.match(/^print\((.*)\)$/);
        if(printBody){
          for(let i=0;i<count;i++){
            let inside = printBody[1].replaceAll(varName, String(i)).trim();
            if(/^".*"$/.test(inside) || /^'.*'$/.test(inside)) writeLine(inside.slice(1,-1));
            else if(/,/.test(inside)){
              const parts = inside.split(',').map(s=>s.trim().replaceAll(varName, String(i)).replace(/^"|"$/g,''));
              writeLine(parts.join(' '));
            } else writeLine(inside);
          }
        }
        continue;
      }
      writeLine(`[interpréteur] Instruction non prise en charge: ${line}`, 'info');
    }
  }

  function simulateCpp(src){
    // Recognize cout << "..." and for(int i=0;i<N;i++)
    const lines = src.split(/\r?\n/).map(l=>l.trim());
    let i = 0, N = 0;
    for(const line of lines){
      const forM = line.match(/^for\s*\(int\s+\w+\s*=\s*0;\s*\w+\s*<\s*(\d+);/);
      if(forM){
        N = parseInt(forM[1],10);
        continue;
      }
      const coutM = line.match(/^cout\s*<<\s*(.*)\s*<<\s*endl;?$/);
      if(coutM){
        let inside = coutM[1];
        inside = inside.replace(/\s*<<\s*/g,'\n');
        const parts = inside.split('\n').map(s=>s.trim());
        let outLine = parts.map(p=>{
          const s = p.replace(/^"|"$/g,'');
          if(/i\s*$/.test(p)) return String(i);
          return s;
        }).join('');
        writeLine(outLine);
        continue;
      }
      if(/return\s+0;/.test(line)) continue;
      if(/#include|using\s+namespace|int\s+main\s*\(\)/.test(line)) continue;
      if(/^\}$|^\{$/.test(line)) continue;
    }
    for(i=1;i<N;i++){
      // produce additional loop outputs if any cout inside loop was found previously
    }
  }

  function simulateGo(src){
    // Recognize fmt.Println("...") and for i:=0; i<N; i++
    const lines = src.split(/\r?\n/).map(l=>l.trim());
    let N = 0;
    for(const line of lines){
      const forM = line.match(/^for\s+\w+:=0;\s*\w+<\s*(\d+);/);
      if(forM){ N = parseInt(forM[1],10); continue; }
      const p = line.match(/^fmt\.Println\((.*)\)$/);
      if(p){
        const inside = p[1].split(',').map(s=>s.trim().replace(/^"|"$/g,''));
        writeLine(inside.join(' '));
      }
    }
    if(N>0){
      for(let i=0;i<N;i++){
        // best-effort emulate: print lines that contained i during loop
        for(const line of lines){
          const p = line.match(/^fmt\.Println\((.*)\)$/);
          if(p){
            const inside = p[1]
              .split(',')
              .map(s=>s.trim().replace(/^"|"$/g,'').replace(/\bi\b/g, String(i)));
            writeLine(inside.join(' '));
          }
        }
      }
    }
  }

  function run(){
    clearConsole();
    const src = code.value;
    const l = lang.value;
    const start = performance.now();
    try{
      writeLine(`$ ${l} ▶`, 'info');
      if(l==='python') simulatePython(src);
      else if(l==='cpp') simulateCpp(src);
      else if(l==='go') simulateGo(src);
      const dt = Math.max(1, Math.round(performance.now()-start));
      writeLine(`[terminé en ${dt} ms]`, 'info');
    }catch(err){
      writeLine(String(err), 'err');
    }
  }

  runBtn && runBtn.addEventListener('click', run);
  clearBtn && clearBtn.addEventListener('click', clearConsole);
  lang && lang.addEventListener('change', (e)=>{
    const v = e.target.value;
    if(presets[v]) code.value = presets[v];
    clearConsole();
  });
})();


