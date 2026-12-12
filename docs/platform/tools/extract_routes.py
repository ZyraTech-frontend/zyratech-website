# Extract every API route from the backend into JSON.
# Usage: python extract_routes.py <path-to-ServersideZyraTech> [out.json]
import re, os, json
import sys
S=os.path.join(sys.argv[1] if len(sys.argv)>1 else '../ServersideZyraTech','src')
OUT=sys.argv[2] if len(sys.argv)>2 else 'backend_eps.json'
def rd(p): return open(p,encoding='utf-8-sig',errors='ignore').read()
idx='\n'.join(l for l in rd(S+'/routes/index.ts').splitlines() if not l.strip().startswith('//'))
# import map: name -> (file, exportname)
imports={}
for m in re.finditer(r"import\s+(\w+)?\s*,?\s*(?:\{([^}]*)\})?\s*from\s*'\.\./(modules/[\w-]+|shared/routes/[\w.-]+)/?(routes)?'",idx):
    default, named, path,_ = m.groups()
    f=S+'/'+path+('/routes.ts' if path.startswith('modules') else '.ts')
    if default: imports[default]=(f,'default')
    if named:
        for n in named.split(','):
            n=n.strip()
            if n: imports[n]=(f,n)
mounts=[]
for m in re.finditer(r"router\.use\(\s*'([^']+)'\s*,([^;]*)\);",idx):
    prefix,rest=m.groups(); name=rest.split(',')[-1].strip()
    if name in imports: mounts.append((prefix,)+imports[name])
eps=[]
# inline routes in index
for m in re.finditer(r"router\.(get|post|put|patch|delete)\(\s*'([^']+)'\s*,([^;]*?)\);",idx,re.S):
    eps.append(dict(method=m.group(1).upper(),path='/api'+m.group(2),mw=re.sub(r'\s+',' ',m.group(3))[:160],src='routes/index.ts'))
for prefix,f,exp in mounts:
    src='\n'.join(l for l in rd(f).splitlines() if not l.strip().startswith('//'))
    if exp=='default':
        dm=re.search(r'export default (\w+)',src); var=dm.group(1)
    else:
        var=exp
    for m in re.finditer(r"\b%s\.(get|post|put|patch|delete)\(\s*['\"]([^'\"]+)['\"]\s*,([^;]*?)\);"%re.escape(var),src,re.S):
        p=m.group(2); full=('/api'+prefix+('' if p=='/' else p))
        filemw=' '.join(re.findall(r"\b%s\.use\((\w+)\)"%re.escape(var),src))
        eps.append(dict(method=m.group(1).upper(),path=full,mw=filemw+' '+re.sub(r'\s+',' ',m.group(3))[:200],src=os.path.relpath(f,S)))
for e in eps:
    mw=e['mw']; e['auth']='authMiddleware' in mw or 'authenticate' in mw
    pm=re.findall(r"""checkPermission\(\s*['"]([^'"]+)['"]""",mw); e['perm']=','.join(pm)
    e['super']='superAdminOnly' in mw
    e['handler']=mw.split(',')[-1].strip()
json.dump(eps,open(OUT,'w'),indent=1)
print(len(eps),'endpoints;', len(mounts),'mounts')
