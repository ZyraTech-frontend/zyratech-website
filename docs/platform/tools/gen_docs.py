# Regenerate API-REFERENCE.md and sections 4-5 of 05-data-contract.md from the backend code.
# Usage (from docs/platform/tools):  python gen_docs.py backend_eps.json <path-to-ServersideZyraTech>
import json, re, sys, os, datetime
eps = json.load(open(sys.argv[1], encoding='utf-8'))
backend = sys.argv[2]
DOCS = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
today = datetime.date.today()

FOLDER = {'auth': 'Auth', 'users': 'Admin users (super admin)', 'training-courses': 'Training courses',
          'training-applications': 'Training applications & enrollments', 'payments': 'Payments & transactions',
          'jobs': 'Jobs & job applications', 'partnerships': 'Partnerships', 'contact': 'Contact inquiries',
          'messages': 'Messages', 'newsletter': 'Newsletter', 'blog': 'Blog', 'gallery': 'Gallery', 'projects': 'Projects',
          'project-requests': 'Project requests', 'faq': 'FAQ', 'testimonials': 'Testimonials', 'impact': 'Impact',
          'content': 'CMS content', 'settings': 'Settings', 'email-addresses': 'Email addresses',
          'email-templates': 'Email templates', 'analytics': 'Analytics', 'logs': 'Activity logs'}
def group(e):
    s = e['src'].replace('\\', '/')
    if s.startswith('modules/'): return FOLDER.get(s.split('/')[1], s.split('/')[1])
    if s == 'routes/index.ts': return 'Training courses'
    return 'Webhooks & tracking'
def access(e):
    if not e['auth']: return 'Public'
    if e['super'] or 'super_admin' in e['perm']: return 'Super admin'
    return 'Admin · `%s`' % e['perm'] if e['perm'] else 'Any admin'
order = list(dict.fromkeys(list(FOLDER.values()) + ['Webhooks & tracking']))
groups = {k: [] for k in order}
for e in eps: groups.setdefault(group(e), []).append(e)

ref = os.path.join(DOCS, 'API-REFERENCE.md')
old = open(ref, encoding='utf-8').read() if os.path.exists(ref) else ''
tail = old[old.index('## Known route issues'):] if '## Known route issues' in old else ''
L = ['# API reference — every endpoint, generated from the backend code', '',
     f'Generated on {today} by `tools/gen_docs.py` from `src/routes/index.ts` and `src/modules/*/routes.ts`.',
     f'**{len(eps)} endpoints** + `GET /health`. Base URL: `https://api.zyratechhub.com/api`. The Postman collection',
     '`zyratech-postman-collection.json` (both repos) has the same list. **Regenerate both when routes change**',
     '(`09-handover-and-checks.md` §4). Do not edit the tables by hand; the "Known route issues" section is kept.', '',
     '**Access:** Public = no token · Any admin = valid JWT · Admin · `key` = JWT + that permission key (super admins always',
     'pass, see `02-users-roles.md`) · Super admin = role `super_admin` only.', '',
     'Response envelope for every endpoint: `05-data-contract.md` §1.', '', '## Contents', '']
for g in order:
    if groups.get(g):
        L.append(f'- [{g}](#{re.sub(r"[^a-z0-9 -]", "", g.lower()).replace(" ", "-")}) ({len(groups[g])})')
L.append('')
for g in order:
    if not groups.get(g): continue
    L += ['## ' + g, '', '| Method | Path | Access | Handler |', '| --- | --- | --- | --- |']
    for e in groups[g]:
        L.append(f"| {e['method']} | `{e['path'][4:]}` | {access(e)} | `{e['handler'].split('.')[-1]}` |")
    L.append('')
L += ['## Outside `/api`', '', '| Method | Path | Access | Notes |', '| --- | --- | --- | --- |',
      '| GET | `/health` | Public | Liveness check; use after each deploy |', '']
open(ref, 'w', encoding='utf-8').write('\n'.join(L) + '\n' + tail)

s = open(os.path.join(backend, 'prisma', 'schema.prisma'), encoding='utf-8', errors='ignore').read()
models = re.findall(r'^model (\w+) \{(.*?)^\}', s, re.M | re.S)
enums = re.findall(r'^enum (\w+) \{(.*?)^\}', s, re.M | re.S)
D = ['## 4. Enums', '']
for n, b in enums:
    vals = [l.strip().split()[0] for l in b.splitlines() if l.strip() and not l.strip().startswith('//')]
    D.append(f'- **{n}**: ' + ', '.join(f'`{v}`' for v in vals))
D += ['', '## 5. Models (fields)', '', f'Generated {today}. Type ending `?` = optional. Attributes shortened.', '']
for n, b in models:
    D += [f'### {n}', '', '| Field | Type | Notes |', '| --- | --- | --- |']
    for l in b.splitlines():
        l = l.strip()
        if not l or l.startswith('//') or l.startswith('@@'): continue
        p = l.split()
        if len(p) >= 2: D.append(f"| `{p[0]}` | `{p[1]}` | {' '.join(p[2:])[:80].replace('|', chr(92) + '|')} |")
    D.append('')
dc = os.path.join(DOCS, '05-data-contract.md')
t = open(dc, encoding='utf-8').read()
t = t[:t.index('## 4. Enums')] + '\n'.join(D) + '\n'
t = re.sub(r'from it on [0-9-]+ — \*\*\d+ models, \d+ enums\*\*', f'from it on {today} — **{len(models)} models, {len(enums)} enums**', t)
open(dc, 'w', encoding='utf-8').write(t)
print(f'API-REFERENCE: {len(eps)} endpoints; data contract: {len(models)} models, {len(enums)} enums')
