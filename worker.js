let runtime;
self.onmessage=async e=>{let scope;try{
 if(!runtime){importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');runtime=await loadPyodide({indexURL:'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/'});}
 const code=String(e.data),output=[],plots=/\bmatplotlib\b/.test(code);runtime.setStdout({batched:s=>output.push(s)});runtime.setStderr({batched:s=>output.push(s)});
 await runtime.loadPackagesFromImports(code+(plots?'\nimport matplotlib\n':''));
 scope=runtime.toPy({});
 if(plots)await runtime.runPythonAsync('import matplotlib\nmatplotlib.use("Agg")\nimport matplotlib.pyplot as _bsl_plt\nimport io as _bsl_io, base64 as _bsl_b64\n_bsl_figures = []\ndef _bsl_capture(*args, **kwargs):\n    for n in list(_bsl_plt.get_fignums()):\n        if len(_bsl_figures) < 6:\n            fig = _bsl_plt.figure(n)\n            buf = _bsl_io.BytesIO()\n            fig.savefig(buf, format="png", dpi=110, bbox_inches="tight")\n            _bsl_figures.append(_bsl_b64.b64encode(buf.getvalue()).decode("ascii"))\n        _bsl_plt.close(n)\n_bsl_plt.show = _bsl_capture', {globals:scope});
 await runtime.runPythonAsync(code,{globals:scope});
 if(plots)await runtime.runPythonAsync('_bsl_capture()', {globals:scope});
 let result=runtime.runPython('import numbers as _bsl_numbers\nfloat(resultado) if isinstance(globals().get("resultado"), _bsl_numbers.Real) else None',{globals:scope});
 let figures=[];if(plots){let p=scope.get('_bsl_figures');figures=p.toJs();p.destroy();}
 self.postMessage({output:output.join('\n'),result:typeof result==='number'&&Number.isFinite(result)?result:null,figures});
 }catch(err){self.postMessage({error:String(err)});}finally{if(scope)scope.destroy();}
};