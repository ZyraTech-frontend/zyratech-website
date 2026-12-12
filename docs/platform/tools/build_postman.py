# Rebuild the Postman collection from extract_routes.py output, keeping request bodies from the current collection.
# Usage: python build_postman.py backend_eps.json <current-collection.json> <out-collection.json>
import json, re, sys, datetime
eps = json.load(open(sys.argv[1], encoding='utf-8'))
old = json.load(open(sys.argv[2], encoding='utf-8'))
out_path = sys.argv[3]

def walk(items):
    for i in items:
        if 'item' in i: yield from walk(i['item'])
        else: yield i
def key(method, path):
    return method + ' ' + re.sub(r'\{\{\w+\}\}|:\w+', ':x', path).rstrip('/')
bodies = {}
for it in walk(old.get('item', [])):
    r = it.get('request', {}); url = r.get('url', {})
    raw = url.get('raw', '') if isinstance(url, dict) else url
    p = re.sub(r'^\{\{\w+\}\}', '', raw).split('?')[0]
    if r.get('body'): bodies[key(r.get('method', ''), p)] = r['body']

FOLDERS = ['auth', 'users', 'training-courses', 'training-applications', 'payments', 'jobs', 'partnerships', 'contact',
           'messages', 'newsletter', 'blog', 'gallery', 'projects', 'project-requests', 'faq', 'testimonials', 'impact',
           'content', 'settings', 'email-addresses', 'email-templates', 'analytics', 'logs', 'webhooks']
TITLES = ['Auth', 'Admin users', 'Training courses', 'Training applications', 'Payments & transactions', 'Jobs',
          'Partnerships', 'Contact inquiries', 'Messages', 'Newsletter', 'Blog', 'Gallery', 'Projects', 'Project requests',
          'FAQ', 'Testimonials', 'Impact', 'CMS content', 'Settings', 'Email addresses', 'Email templates', 'Analytics',
          'Activity logs', 'Webhooks & tracking']
def folder(e):
    s = e['src'].replace('\\', '/')
    if s.startswith('modules/'): m = s.split('/')[1]
    elif 'webhooks' in s or 'tracking' in s: m = 'webhooks'
    else: m = 'training-courses'
    return FOLDERS.index(m) if m in FOLDERS else len(FOLDERS) - 1
groups = [[] for _ in FOLDERS]
for e in eps: groups[folder(e)].append(e)

def request(e):
    path = e['path'][4:]
    segs = [s for s in path.split('/') if s]
    access = 'Public' if not e['auth'] else ('Super admin' if e['super'] else
             (f"Admin + permission `{e['perm']}`" if e['perm'] else 'Any logged-in admin'))
    r = {'method': e['method'], 'header': [],
         'url': {'raw': '{{baseUrl}}' + path, 'host': ['{{baseUrl}}'], 'path': segs,
                 'variable': [{'key': s[1:], 'value': ''} for s in segs if s.startswith(':')]},
         'description': f"Access: {access}\nHandler: {e['handler']} ({e['src']})"}
    if not e['auth']: r['auth'] = {'type': 'noauth'}
    b = bodies.get(key(e['method'], path))
    if b: r['body'] = b
    elif e['method'] in ('POST', 'PUT', 'PATCH'):
        r['body'] = {'mode': 'raw', 'raw': '{}', 'options': {'raw': {'language': 'json'}}}
    item = {'name': f"{e['method']} {path}", 'request': r, 'response': []}
    if path == '/auth/login':
        item['event'] = [{'listen': 'test', 'script': {'type': 'text/javascript', 'exec': [
            "const d = pm.response.json().data || {};",
            "if (d.token) pm.collectionVariables.set('accessToken', d.token);",
            "if (d.refreshToken) pm.collectionVariables.set('refreshToken', d.refreshToken);"]}}]
    return item

items = [{'name': '00 Health', 'item': [{'name': 'GET /health', 'request': {'method': 'GET', 'auth': {'type': 'noauth'},
          'url': {'raw': '{{hostUrl}}/health', 'host': ['{{hostUrl}}'], 'path': ['health']}}, 'response': []}]}]
for i, (t, g) in enumerate(zip(TITLES, groups), 1):
    if g: items.append({'name': f'{i:02d} {t}', 'item': [request(e) for e in g]})
coll = {'info': {'name': f'ZyraTech Hub API (generated {datetime.date.today()})',
                 'schema': 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
                 'description': 'Generated from the backend routes by docs/platform/tools/build_postman.py. Do not edit by hand.'},
        'auth': {'type': 'bearer', 'bearer': [{'key': 'token', 'value': '{{accessToken}}', 'type': 'string'}]},
        'variable': [{'key': 'baseUrl', 'value': 'https://api.zyratechhub.com/api'},
                     {'key': 'hostUrl', 'value': 'https://api.zyratechhub.com'},
                     {'key': 'accessToken', 'value': ''}, {'key': 'refreshToken', 'value': ''}],
        'item': items}
json.dump(coll, open(out_path, 'w', encoding='utf-8'), indent=2)
print(sum(len(f['item']) for f in items), 'requests in', len(items), 'folders ->', out_path)
