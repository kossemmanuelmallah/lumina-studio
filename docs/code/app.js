/* ============================================================
   Lumina Code — éditeur de code 100 % dans le navigateur
   (c) Lumina Studio — fichiers stockés localement dans ce navigateur
   ============================================================ */
(function () {
'use strict';

var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function timeNow() { try { return new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }

var toastTimer = null;
function toast(msg) {
  var t = $('#toast'); if (!t) return;
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
}

/* ---------------- Langages ---------------- */
var LANGS = {
  html:      { label: 'HTML',       icon: '🌐', mode: 'htmlmixed' },
  css:       { label: 'CSS',        icon: '🎨', mode: 'css' },
  javascript:{ label: 'JavaScript', icon: '⚡', mode: { name: 'javascript' } },
  jsx:       { label: 'JSX',        icon: '⚡', mode: { name: 'javascript', jsx: true } },
  json:      { label: 'JSON',       icon: '🔧', mode: { name: 'javascript', json: true } },
  typescript:{ label: 'TypeScript', icon: '⚡', mode: { name: 'javascript', typescript: true } },
  markdown:  { label: 'Markdown',   icon: '📝', mode: { name: 'markdown' } },
  python:    { label: 'Python',     icon: '🐍', mode: 'python' },
  php:       { label: 'PHP',        icon: '🐘', mode: 'php' },
  sql:       { label: 'SQL',        icon: '🗄️', mode: 'sql' },
  xml:       { label: 'XML',        icon: '🏷️', mode: 'xml' },
  c:         { label: 'C',          icon: '⚙️', mode: 'text/x-csrc' },
  cpp:       { label: 'C++',        icon: '⚙️', mode: 'text/x-c++src' },
  java:      { label: 'Java',       icon: '☕', mode: 'text/x-java' },
  csharp:    { label: 'C#',         icon: '⚙️', mode: 'text/x-csharp' },
  shell:     { label: 'Shell',      icon: '⌨️', mode: 'shell' },
  yaml:      { label: 'YAML',       icon: '📄', mode: 'yaml' },
  go:        { label: 'Go',         icon: '🐹', mode: 'go' },
  rust:      { label: 'Rust',       icon: '🦀', mode: 'rust' },
  lua:       { label: 'Lua',        icon: '🌙', mode: 'lua' },
  text:      { label: 'Texte',      icon: '📄', mode: null }
};
var EXT_LANG = { html: 'html', htm: 'html', css: 'css', js: 'javascript', mjs: 'javascript', cjs: 'javascript', jsx: 'jsx', json: 'json', ts: 'typescript', tsx: 'typescript', md: 'markdown', markdown: 'markdown', py: 'python', php: 'php', sql: 'sql', xml: 'xml', svg: 'xml', c: 'c', h: 'c', cpp: 'cpp', cc: 'cpp', hpp: 'cpp', java: 'java', cs: 'csharp', sh: 'shell', bash: 'shell', yml: 'yaml', yaml: 'yaml', go: 'go', rs: 'rust', lua: 'lua', txt: 'text' };
var IMG_EXT = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'ico', 'avif'];
var ICONS = { html: '🌐', css: '🎨', javascript: '⚡', jsx: '⚡', json: '🔧', typescript: '⚡', markdown: '📝', python: '🐍', php: '🐘', sql: '🗄️', xml: '🏷️', c: '⚙️', cpp: '⚙️', java: '☕', csharp: '⚙️', shell: '⌨️', yaml: '📄', go: '🐹', rust: '🦀', lua: '🌙', text: '📄' };

function extOf(p) { var m = /\.([a-z0-9]+)$/i.exec(p || ''); return m ? m[1].toLowerCase() : ''; }
function isImage(p) { return IMG_EXT.indexOf(extOf(p)) >= 0; }
function langKey(p) { return EXT_LANG[extOf(p)] || 'text'; }
function langOf(p) { return LANGS[langKey(p)] || LANGS.text; }
function iconFor(p) { if (isImage(p)) return '🖼️'; return ICONS[langKey(p)] || '📄'; }
function baseName(p) { var i = p.lastIndexOf('/'); return i < 0 ? p : p.slice(i + 1); }
function parentOf(p) { var i = p.lastIndexOf('/'); return i < 0 ? '' : p.slice(0, i); }

var KEYWORDS = {
  javascript: 'const let var function return if else for while do switch case break continue new class extends super this import export default from async await try catch finally throw typeof instanceof null undefined true false delete in of yield static get set constructor console document window localStorage JSON Math Promise'.split(' '),
  jsx: 'const let var function return if else for while class extends this import export default from async await try catch finally null undefined true false useState useEffect console document window'.split(' '),
  typescript: 'const let var function return if else for while class extends this import export default from async await try catch finally interface type enum implements readonly public private protected string number boolean any void console document window'.split(' '),
  python: 'def class return if elif else for while break continue import from as pass try except finally raise with lambda None True False and or not in is global nonlocal yield assert del async await print len range open file'.split(' '),
  css: 'color background background-color display position top left right bottom width height max-width min-width margin padding border border-radius font-family font-size font-weight line-height text-align flex flex-direction justify-content align-items gap grid grid-template-columns box-shadow transition transform opacity overflow z-index cursor'.split(' '),
  html: 'html head body div span p a img link script style meta title h1 h2 h3 section main header footer nav article button input form label ul ol li class id href src alt'.split(' '),
  sql: 'SELECT FROM WHERE INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE PRIMARY KEY NOT NULL INT TEXT VARCHAR ORDER BY GROUP LIMIT JOIN LEFT RIGHT ON AS AND OR'.split(' '),
  php: 'echo if else elseif foreach for while function return class new public private protected static array isset empty count strlen str_replace'.split(' '),
  markdown: ['#', '##', '###', '- ', '1. ', '**gras**', '*italique*', '\u0060\u0060\u0060', '> ']
};

/* ---------------- Contenu du projet de démonstration ---------------- */
var DEMO_INDEX = '<!DOCTYPE html>\n<html lang="fr">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Mon premier site</title>\n  <link rel="stylesheet" href="css/style.css">\n</head>\n<body>\n  <main class="carte">\n    <p class="badge">Lumina Code</p>\n    <h1>Bonjour 👋</h1>\n    <p class="intro">Modifiez ce texte dans l\'éditeur, puis appuyez sur <strong>▶ Exécuter</strong>.</p>\n    <button id="bouton">Cliquez-moi</button>\n    <p id="message" class="message"></p>\n  </main>\n  <script src="js/app.js"><\/script>\n</body>\n</html>\n';

var DEMO_CSS = ':root {\n  --fond: #0f172a;\n  --texte: #e2e8f0;\n  --accent: #38bdf8;\n}\n\n* { box-sizing: border-box; }\n\nbody {\n  margin: 0;\n  min-height: 100vh;\n  display: grid;\n  place-items: center;\n  padding: 24px;\n  font-family: system-ui, sans-serif;\n  background: radial-gradient(circle at top, #1e293b, var(--fond));\n  color: var(--texte);\n}\n\n.carte {\n  width: min(420px, 100%);\n  padding: 32px 28px;\n  border-radius: 20px;\n  text-align: center;\n  background: rgba(255, 255, 255, 0.06);\n  border: 1px solid rgba(255, 255, 255, 0.12);\n  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.45);\n}\n\n.badge {\n  display: inline-block;\n  margin: 0;\n  padding: 4px 12px;\n  border-radius: 999px;\n  font-size: 12px;\n  letter-spacing: 0.08em;\n  text-transform: uppercase;\n  background: rgba(56, 189, 248, 0.15);\n  color: var(--accent);\n}\n\nh1 { margin: 14px 0 10px; font-size: 2.1rem; }\n.intro { margin: 0 0 22px; line-height: 1.55; color: #94a3b8; }\n\nbutton {\n  padding: 12px 24px;\n  border: none;\n  border-radius: 12px;\n  font-size: 1rem;\n  font-weight: 700;\n  color: #082f49;\n  background: var(--accent);\n  cursor: pointer;\n  transition: transform 0.15s ease, filter 0.15s ease;\n}\n\nbutton:hover { filter: brightness(1.1); }\nbutton:active { transform: scale(0.96); }\n\n.message { min-height: 1.4em; margin: 18px 0 0; font-weight: 600; color: var(--accent); }\n';

var DEMO_JS = '// Ce fichier est exécuté dans l\'aperçu.\n// Ouvrez l\'onglet « Console » pour voir les messages ci-dessous.\n\nconst bouton = document.getElementById("bouton");\nconst message = document.getElementById("message");\nlet clics = 0;\n\nbouton.addEventListener("click", () => {\n  clics = clics + 1;\n  message.textContent = "Vous avez cliqué " + clics + " fois 🎉";\n  console.log("Clic numéro " + clics);\n});\n\nconsole.log("Site chargé ! Modifiez ce code puis relancez l\'aperçu.");\n';

var DEMO_README = '# Mon premier site\n\nBienvenue dans **Lumina Code**, votre éditeur de code dans le navigateur.\n\n## Fichiers du projet\n\n- \u0060index.html\u0060 : la page (structure)\n- \u0060css/style.css\u0060 : le style (couleurs, tailles)\n- \u0060js/app.js\u0060 : le comportement (le bouton)\n\n## Essentiel\n\n- **▶ Exécuter** : lance la page dans l\'aperçu.\n- **Onglet Console** : affiche les messages de \u0060console.log()\u0060.\n- **☰** : ouvre l\'explorateur pour créer, renommer, supprimer des fichiers.\n- **⋯** : modèles, import/export ZIP, thème, taille du texte.\n- Tout est enregistré automatiquement dans ce navigateur.\n\n## Raccourcis (clavier)\n\n- Ctrl+S : enregistrer\n- Ctrl+F : rechercher\n- Ctrl+P : aller à un fichier\n- Ctrl+Espace : suggestions\n- Ctrl+/ : commenter\n';

var TEMPLATES = [
  { label: 'Page HTML', icon: '🌐', file: 'page.html', c: '<!DOCTYPE html>\n<html lang="fr">\n<head>\n  <meta charset="UTF-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1.0">\n  <title>Nouvelle page</title>\n</head>\n<body>\n  <h1>Ma nouvelle page</h1>\n  <p>Écrivez ici.</p>\n</body>\n</html>\n' },
  { label: 'Feuille de style CSS', icon: '🎨', file: 'style.css', c: 'body {\n  font-family: system-ui, sans-serif;\n  margin: 0;\n  padding: 24px;\n  background: #f8fafc;\n  color: #0f172a;\n}\n\nh1 {\n  color: #2563eb;\n}\n' },
  { label: 'Script JavaScript', icon: '⚡', file: 'script.js', c: '// Votre script\nconst message = "Bonjour depuis JavaScript !";\nconsole.log(message);\n' },
  { label: 'Page Markdown', icon: '📝', file: 'notes.md', c: '# Mon document\n\n## Introduction\n\n- Premier point\n- Deuxième point\n\n**Important** : ceci est une note.\n' },
  { label: 'Script Python', icon: '🐍', file: 'script.py', c: '# Votre script Python\nnom = "Lumina"\nprint("Bonjour " + nom + " !")\n' }
];

/* ---------------- État ---------------- */
var KEY = 'lumina_code_state_v1';
var PREF = 'lumina_code_prefs_v1';

function defaultState() {
  return {
    project: 'mon-premier-site',
    files: {
      'index.html': { t: 'text', c: DEMO_INDEX },
      'css/style.css': { t: 'text', c: DEMO_CSS },
      'js/app.js': { t: 'text', c: DEMO_JS },
      'README.md': { t: 'text', c: DEMO_README }
    },
    folders: ['css', 'js'],
    open: ['index.html'],
    active: 'index.html'
  };
}

var state = null;
var prefs = { theme: 'dark', fontSize: 14, wrap: true, autoPreview: false };
var docs = {};
var scrollMem = {};
var editor = null;
var curPath = '';
var swapping = false;
var saveTimer = null;
var runTimer = null;
var collapsed = {};
var dlgMode = null;
var dlgResolve = null;

function loadPrefs() {
  try { var p = JSON.parse(localStorage.getItem(PREF) || 'null'); if (p && typeof p === 'object') { if (p.theme) prefs.theme = p.theme; if (p.fontSize) prefs.fontSize = p.fontSize; if (typeof p.wrap === 'boolean') prefs.wrap = p.wrap; if (typeof p.autoPreview === 'boolean') prefs.autoPreview = p.autoPreview; } } catch (e) {}
}
function savePrefs() { try { localStorage.setItem(PREF, JSON.stringify(prefs)); } catch (e) {} }

function loadState() {
  var s = null;
  try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { s = null; }
  if (!s || typeof s !== 'object' || !s.files || typeof s.files !== 'object') s = defaultState();
  if (!Array.isArray(s.folders)) s.folders = [];
  if (!Array.isArray(s.open)) s.open = [];
  s.open = s.open.filter(function (p) { return !!s.files[p]; });
  if (!s.active || !s.files[s.active]) s.active = s.open[0] || Object.keys(s.files)[0] || '';
  if (s.active && s.open.indexOf(s.active) < 0) s.open.push(s.active);
  if (!s.project) s.project = 'mon-projet';
  state = s;
}
function saveState() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
  catch (e) { toast('Stockage du navigateur plein : exportez votre projet en ZIP.'); return false; }
}
function ensureFolder(path) {
  if (!path) return;
  var parts = path.split('/'); var cur = '';
  for (var i = 0; i < parts.length; i++) { cur = cur ? cur + '/' + parts[i] : parts[i]; if (state.folders.indexOf(cur) < 0) state.folders.push(cur); }
}


/* ---------------- Éditeur de code ---------------- */
function cmModeFor(path) { var l = langOf(path); return (l && l.mode) ? l.mode : null; }

function initEditor() {
  editor = CodeMirror($('#editorHost'), {
    value: '',
    lineNumbers: true,
    lineWrapping: !!prefs.wrap,
    indentUnit: 2,
    tabSize: 2,
    indentWithTabs: false,
    smartIndent: true,
    electricChars: true,
    autoCloseBrackets: true,
    matchBrackets: true,
    autoCloseTags: true,
    matchTags: { bothTags: true },
    styleActiveLine: true,
    foldGutter: true,
    gutters: ['CodeMirror-linenumbers', 'CodeMirror-foldgutter'],
    theme: prefs.theme === 'dark' ? 'dracula' : 'default',
    scrollbarStyle: 'native',
    hintOptions: { hint: luminaHint, completeSingle: false },
    extraKeys: {
      'Tab': function (cm) { if (cm.somethingSelected()) cm.indentSelection('add'); else cm.replaceSelection('  ', 'end'); },
      'Shift-Tab': function (cm) { cm.indentSelection('subtract'); },
      'Ctrl-Space': 'autocomplete',
      'Ctrl-/': 'toggleComment',
      'Cmd-/': 'toggleComment',
      'Ctrl-S': function (cm) { saveNow(); },
      'Cmd-S': function (cm) { saveNow(); },
      'Ctrl-Enter': function () { runPreview(); },
      'Cmd-Enter': function () { runPreview(); },
      'Ctrl-P': function () { openPalette('files'); },
      'Cmd-P': function () { openPalette('files'); },
      'Ctrl-Shift-P': function () { openPalette('commands'); },
      'Cmd-Shift-P': function () { openPalette('commands'); }
    }
  });
  editor.on('change', function () { if (swapping) return; onDocChange(); });
  editor.on('cursorActivity', updateCursor);
  editor.on('scroll', function () {
    if (!curPath) return;
    try { var i = editor.getScrollInfo(); if (!scrollMem[curPath]) scrollMem[curPath] = {}; scrollMem[curPath].left = i.left; scrollMem[curPath].top = i.top; } catch (e) {}
  });
}

function setSaveState(mode) {
  var el = $('#stSave'); if (!el) return;
  if (mode === 'dirty') { el.textContent = 'Modification…'; el.classList.add('dirty'); }
  else { el.textContent = 'Enregistré à ' + timeNow(); el.classList.remove('dirty'); }
}
function saveNow() {
  if (!curPath) return;
  if (saveState()) { setSaveState('saved'); toast('Enregistré dans le navigateur'); }
}
function onDocChange() {
  if (!curPath || !state.files[curPath]) return;
  if (state.files[curPath].t === 'img') return;
  state.files[curPath].c = editor.getValue();
  setSaveState('dirty');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(function () { if (saveState()) setSaveState('saved'); }, 500);
  updateStatus();
  if (prefs.autoPreview && $('#app').getAttribute('data-preview') === 'open') {
    var ext = extOf(curPath);
    if (ext === 'html' || ext === 'htm' || ext === 'css') { clearTimeout(runTimer); runTimer = setTimeout(renderPreview, 700); }
  }
}
function updateCursor() {
  if (curPath && state.files[curPath] && state.files[curPath].t === 'text') {
    try { var c = editor.getCursor(); $('#stPos').textContent = 'Ln ' + (c.line + 1) + ', Col ' + (c.ch + 1); } catch (e) {}
  } else { $('#stPos').textContent = ''; }
}
function updateStatus() {
  var f = curPath && state.files[curPath];
  $('#stFile').textContent = curPath ? curPath : '—';
  $('#stLang').textContent = f ? (f.t === 'img' ? 'Image' : langOf(curPath).label) : '—';
}

function renderTabs() {
  var bar = $('#tabbar');
  if (!state.open.length) { bar.innerHTML = '<div class="tab-empty">Aucun fichier ouvert</div>'; return; }
  var html = '';
  state.open.forEach(function (p) {
    if (!state.files[p]) return;
    html += '<div class="tab' + (p === curPath ? ' active' : '') + '" role="tab" data-path="' + esc(p) + '" title="' + esc(p) + '">'
      + '<span class="tab-ico">' + iconFor(p) + '</span><span class="tab-name">' + esc(baseName(p)) + '</span>'
      + '<button class="tab-close" data-close="' + esc(p) + '" aria-label="Fermer">✕</button></div>';
  });
  bar.innerHTML = html;
  var act = bar.querySelector('.tab.active');
  if (act && act.scrollIntoView) { try { act.scrollIntoView({ inline: 'nearest', block: 'nearest' }); } catch (e) {} }
}

function renderTree() {
  var root = { dirs: {}, files: [] };
  (state.folders || []).forEach(function (fp) {
    var cur = root;
    fp.split('/').filter(Boolean).forEach(function (seg) { cur.dirs[seg] = cur.dirs[seg] || { dirs: {}, files: [] }; cur = cur.dirs[seg]; });
  });
  Object.keys(state.files).forEach(function (p) {
    var parts = p.split('/'); var cur = root;
    for (var i = 0; i < parts.length - 1; i++) { cur.dirs[parts[i]] = cur.dirs[parts[i]] || { dirs: {}, files: [] }; cur = cur.dirs[parts[i]]; }
    cur.files.push(parts[parts.length - 1]);
  });
  var html = '';
  function walk(node, prefix, depth) {
    Object.keys(node.dirs).sort().forEach(function (name) {
      var path = prefix ? prefix + '/' + name : name;
      var isCol = !!collapsed[path];
      html += '<div class="row dir" data-dir="' + esc(path) + '" style="padding-left:' + (10 + depth * 14) + 'px">'
        + '<span class="chev">' + (isCol ? '▸' : '▾') + '</span><span class="fi">📁</span><span class="fname">' + esc(name) + '</span>'
        + '<button class="row-more" data-dir-more="' + esc(path) + '" aria-label="Options du dossier">⋯</button></div>';
      if (!isCol) walk(node.dirs[name], path, depth + 1);
    });
    node.files.sort().forEach(function (name) {
      var path = prefix ? prefix + '/' + name : name;
      html += '<div class="row file' + (path === curPath ? ' active' : '') + '" data-path="' + esc(path) + '" style="padding-left:' + (10 + depth * 14) + 'px">'
        + '<span class="fi">' + iconFor(path) + '</span><span class="fname">' + esc(name) + '</span>'
        + '<button class="row-more" data-more="' + esc(path) + '" aria-label="Options du fichier">⋯</button></div>';
    });
  }
  walk(root, '', 0);
  var tree = $('#fileTree');
  tree.innerHTML = html || '<div class="tree-empty">Aucun fichier.<br>Appuyez sur ＋ pour créer.</div>';
}

function toggleDir(path) { collapsed[path] = !collapsed[path]; renderTree(); }

function isSmallScreen() { try { return window.matchMedia('(max-width: 860px)').matches; } catch (e) { return false; } }

function openFile(path) {
  if (!state.files[path]) return;
  if (curPath && state.files[curPath] && state.files[curPath].t === 'text' && editor) {
    try {
      var info = editor.getScrollInfo();
      var cur = editor.getCursor();
      scrollMem[curPath] = { left: info.left, top: info.top, line: cur.line, ch: cur.ch };
    } catch (e) {}
  }
  curPath = path;
  if (state.open.indexOf(path) < 0) state.open.push(path);
  state.active = path;
  renderTabs(); renderTree(); updateStatus();
  var f = state.files[path];
  if (f.t === 'img') {
    $('#editorHost').style.visibility = 'hidden';
    $('#imageView').hidden = false;
    $('#imageEl').src = f.c;
    $('#stLang').textContent = 'Image';
    $('#stPos').textContent = '';
    saveState();
    if (isSmallScreen()) $('#app').setAttribute('data-sidebar', 'closed');
    return;
  }
  $('#imageView').hidden = true;
  $('#editorHost').style.visibility = 'visible';
  swapping = true;
  var d = docs[path];
  if (!d) { d = CodeMirror.Doc(f.c, cmModeFor(path) || undefined); docs[path] = d; }
  editor.setOption('readOnly', false);
  editor.swapDoc(d);
  swapping = false;
  var mem = scrollMem[path];
  requestAnimationFrame(function () {
    try {
      if (mem) { if (typeof mem.line === 'number') editor.setCursor({ line: mem.line, ch: mem.ch || 0 }); editor.scrollTo(mem.left || 0, mem.top || 0); }
      editor.refresh();
    } catch (e) {}
  });
  updateCursor(); updateStatus(); saveState();
  if (isSmallScreen()) $('#app').setAttribute('data-sidebar', 'closed');
}

function closeTab(path) {
  var i = state.open.indexOf(path);
  if (i < 0) return;
  state.open.splice(i, 1);
  delete docs[path];
  if (curPath === path) {
    curPath = '';
    state.active = '';
    var next = state.open[Math.min(i, state.open.length - 1)] || '';
    if (next) { openFile(next); }
    else {
      swapping = true;
      editor.swapDoc(CodeMirror.Doc('', null));
      swapping = false;
      editor.setOption('readOnly', 'nocursor');
      $('#stFile').textContent = '—'; $('#stLang').textContent = '—'; $('#stPos').textContent = '';
      renderTabs(); renderTree(); saveState();
    }
  } else { renderTabs(); renderTree(); saveState(); }
}


/* ---------------- Boîtes de dialogue ---------------- */
function ask(title, value, placeholder, okLabel, message) {
  return new Promise(function (resolve) {
    dlgMode = 'ask'; dlgResolve = resolve;
    $('#dlgTitle').textContent = title;
    var msg = $('#dlgMsg');
    if (message) { msg.hidden = false; msg.textContent = message; } else { msg.hidden = true; msg.textContent = ''; }
    var inp = $('#dlgInput'); inp.hidden = false; inp.value = value || ''; inp.placeholder = placeholder || '';
    $('#dlgOk').textContent = okLabel || 'Valider';
    $('#dlgOk').className = 'primary-btn';
    $('#dlgCancel').textContent = 'Annuler';
    $('#dialog').hidden = false;
    setTimeout(function () { try { inp.focus(); inp.select(); } catch (e) {} }, 90);
  });
}
function confirmBox(title, message, okLabel) {
  return new Promise(function (resolve) {
    dlgMode = 'confirm'; dlgResolve = resolve;
    $('#dlgTitle').textContent = title;
    var msg = $('#dlgMsg'); msg.hidden = false; msg.textContent = message || '';
    $('#dlgInput').hidden = true;
    $('#dlgOk').textContent = okLabel || 'Confirmer';
    $('#dlgOk').className = 'primary-btn danger-btn';
    $('#dlgCancel').textContent = 'Annuler';
    $('#dialog').hidden = false;
  });
}
function dlgFinish(ok) {
  var mode = dlgMode; $('#dialog').hidden = true;
  var r = dlgResolve; dlgResolve = null; dlgMode = null;
  if (!r) return;
  if (mode === 'ask') r(ok ? $('#dlgInput').value : null); else r(!!ok);
}

/* ---------------- Feuilles d'options (menu bas) ---------------- */
function openSheet(title, items) {
  $('#sheetTitle').textContent = title;
  var body = $('#sheetBody'); body.innerHTML = '';
  items.forEach(function (it) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'sheet-item' + (it.danger ? ' danger' : '');
    b.innerHTML = '<span class="si-ico">' + (it.icon || '•') + '</span><span class="si-label">' + esc(it.label) + '</span>' + (it.hint ? '<span class="si-hint">' + esc(it.hint) + '</span>' : '');
    b.addEventListener('click', function () { closeSheet(); setTimeout(function () { try { it.action(); } catch (e) { toast('Erreur : ' + e.message); } }, 30); });
    body.appendChild(b);
  });
  $('#sheet').hidden = false;
}
function openSheetHtml(title, html) {
  $('#sheetTitle').textContent = title;
  $('#sheetBody').innerHTML = html;
  $('#sheet').hidden = false;
}
function closeSheet() { $('#sheet').hidden = true; }

/* ---------------- Opérations sur les fichiers ---------------- */
function validName(v) {
  if (!v) return false;
  if (v.charAt(0) === '/' || v.charAt(v.length - 1) === '/') return false;
  var parts = v.split('/');
  for (var i = 0; i < parts.length; i++) {
    if (!parts[i] || parts[i] === '.' || parts[i] === '..') return false;
    if (/[\\:*?"<>|]/.test(parts[i])) return false;
  }
  return true;
}
function newFile() { newFileIn(''); }
function newFileIn(dir) {
  var pre = dir ? dir + '/' : '';
  ask('Nouveau fichier', pre, pre + 'ex. contact.html', 'Créer').then(function (v) {
    if (v === null) return;
    v = String(v).trim().replace(/\\/g, '/');
    if (!validName(v)) { toast('Nom invalide. Exemple : contact.html'); return; }
    if (state.files[v]) { toast('Ce fichier existe déjà.'); return; }
    state.files[v] = { t: 'text', c: '' };
    ensureFolder(parentOf(v));
    saveState(); renderTree(); openFile(v);
    toast('Fichier créé : ' + v);
  });
}
function newFolder() { newFolderIn(''); }
function newFolderIn(dir) {
  var pre = dir ? dir + '/' : '';
  ask('Nouveau dossier', pre, pre + 'ex. images', 'Créer').then(function (v) {
    if (v === null) return;
    v = String(v).trim().replace(/\\/g, '/');
    if (!validName(v)) { toast('Nom de dossier invalide.'); return; }
    if (state.folders.indexOf(v) >= 0) { toast('Ce dossier existe déjà.'); return; }
    ensureFolder(v); saveState(); renderTree();
    toast('Dossier créé : ' + v);
  });
}
function useTemplate(t) {
  ask('Nouveau fichier — ' + t.label, t.file, '', 'Créer').then(function (v) {
    if (v === null) return;
    v = String(v).trim().replace(/\\/g, '/');
    if (!validName(v)) { toast('Nom invalide.'); return; }
    if (state.files[v]) { toast('Ce fichier existe déjà.'); return; }
    state.files[v] = { t: 'text', c: t.c };
    ensureFolder(parentOf(v)); saveState(); renderTree(); openFile(v);
    toast(t.label + ' créé.');
  });
}
function openTemplates() {
  openSheet('Créer depuis un modèle', TEMPLATES.map(function (t) { return { icon: t.icon, label: t.label, hint: t.file, action: function () { useTemplate(t); } }; }));
}
function renameFile(path) {
  ask('Renommer le fichier', path, '', 'Renommer').then(function (v) {
    if (v === null) return;
    v = String(v).trim().replace(/\\/g, '/');
    if (v === path) return;
    if (!validName(v)) { toast('Nom invalide.'); return; }
    if (state.files[v]) { toast('Un fichier porte déjà ce nom.'); return; }
    state.files[v] = state.files[path]; delete state.files[path];
    state.open = state.open.map(function (p) { return p === path ? v : p; });
    delete docs[path];
    ensureFolder(parentOf(v));
    if (curPath === path) { curPath = ''; state.active = v; saveState(); openFile(v); }
    else { saveState(); renderTabs(); renderTree(); }
    toast('Renommé en ' + v);
  });
}
function duplicateFile(path) {
  var slash = path.lastIndexOf('/'); var dot = path.lastIndexOf('.');
  var hasExt = dot > slash;
  var base = hasExt ? path.slice(0, dot) : path; var ext = hasExt ? path.slice(dot) : '';
  var n = 1; var cand = base + '-copie' + ext;
  while (state.files[cand]) { n++; cand = base + '-copie-' + n + ext; }
  state.files[cand] = { t: state.files[path].t, c: state.files[path].c };
  saveState(); renderTree(); openFile(cand);
  toast('Copie créée : ' + cand);
}
function resetEditorBlank() {
  swapping = true; editor.swapDoc(CodeMirror.Doc('', null)); swapping = false;
  editor.setOption('readOnly', 'nocursor');
  $('#stFile').textContent = '—'; $('#stLang').textContent = '—'; $('#stPos').textContent = '';
}
function deleteFile(path) {
  confirmBox('Supprimer « ' + baseName(path) + ' » ?', 'Le fichier ' + path + ' sera supprimé de ce navigateur. Cette action est définitive.', 'Supprimer').then(function (ok) {
    if (!ok) return;
    var wasActive = curPath === path;
    var i = state.open.indexOf(path);
    delete state.files[path]; delete docs[path];
    if (i >= 0) state.open.splice(i, 1);
    if (wasActive) {
      curPath = ''; state.active = '';
      if (state.open.length) openFile(state.open[Math.min(i, state.open.length - 1)]);
      else { resetEditorBlank(); renderTabs(); renderTree(); }
    } else { renderTabs(); renderTree(); }
    saveState(); toast('Fichier supprimé.');
  });
}
function renameFolder(path) {
  ask('Renommer le dossier', path, '', 'Renommer').then(function (v) {
    if (v === null) return;
    v = String(v).trim().replace(/\\/g, '/');
    if (v === path) return;
    if (!validName(v)) { toast('Nom invalide.'); return; }
    var pre = path + '/';
    var conflict = Object.keys(state.files).some(function (p) { return p.indexOf(v + '/') === 0; });
    if (conflict) { toast('Un dossier porte déjà ce nom.'); return; }
    Object.keys(state.files).forEach(function (p) { if (p.indexOf(pre) === 0) { state.files[v + p.slice(path.length)] = state.files[p]; delete state.files[p]; delete docs[p]; } });
    state.folders = state.folders.map(function (f) { return f === path ? v : (f.indexOf(pre) === 0 ? v + f.slice(path.length) : f); });
    ensureFolder(parentOf(v));
    state.open = state.open.map(function (p) { return (p === path || p.indexOf(pre) === 0) ? v + p.slice(path.length) : p; });
    if (curPath && curPath.indexOf(pre) === 0) { var nc = v + curPath.slice(path.length); curPath = ''; state.active = nc; saveState(); openFile(nc); }
    else { saveState(); renderTabs(); renderTree(); }
    toast('Dossier renommé.');
  });
}
function deleteFolder(path) {
  var pre = path + '/';
  var count = Object.keys(state.files).filter(function (p) { return p.indexOf(pre) === 0; }).length;
  confirmBox('Supprimer le dossier « ' + path + ' » ?', count ? count + ' fichier(s) seront supprimés avec lui.' : 'Ce dossier est vide.', 'Supprimer').then(function (ok) {
    if (!ok) return;
    var wasActive = curPath.indexOf(pre) === 0;
    Object.keys(state.files).forEach(function (p) { if (p.indexOf(pre) === 0) { delete state.files[p]; delete docs[p]; } });
    state.open = state.open.filter(function (p) { return p.indexOf(pre) !== 0; });
    state.folders = state.folders.filter(function (f) { return f !== path && f.indexOf(pre) !== 0; });
    if (wasActive) { curPath = ''; state.active = ''; if (state.open.length) openFile(state.open[state.open.length - 1]); else { resetEditorBlank(); renderTabs(); renderTree(); } }
    else { renderTabs(); renderTree(); }
    saveState(); toast('Dossier supprimé.');
  });
}
function fileMenu(path) {
  openSheet(baseName(path), [
    { icon: '📂', label: 'Ouvrir', action: function () { openFile(path); } },
    { icon: '✏️', label: 'Renommer', action: function () { renameFile(path); } },
    { icon: '⧉', label: 'Dupliquer', action: function () { duplicateFile(path); } },
    { icon: '💾', label: 'Télécharger ce fichier', action: function () { downloadFile(path); } },
    { icon: '🗑️', label: 'Supprimer', danger: true, action: function () { deleteFile(path); } }
  ]);
}
function dirMenu(path) {
  openSheet('Dossier ' + path, [
    { icon: '＋', label: 'Nouveau fichier ici', action: function () { newFileIn(path); } },
    { icon: '📁', label: 'Nouveau sous-dossier', action: function () { newFolderIn(path); } },
    { icon: '✏️', label: 'Renommer le dossier', action: function () { renameFolder(path); } },
    { icon: '🗑️', label: 'Supprimer le dossier', danger: true, action: function () { deleteFolder(path); } }
  ]);
}

/* ---------------- Palette (fichiers + commandes) ---------------- */
var palMode = 'files', palItems = [], palSel = 0;
function openPalette(mode) {
  palMode = mode; palSel = 0;
  var inp = $('#paletteInput');
  inp.value = '';
  inp.placeholder = mode === 'files' ? 'Aller à un fichier…' : 'Taper une commande…';
  $('#palette').hidden = false;
  renderPalette('');
  setTimeout(function () { try { inp.focus(); } catch (e) {} }, 90);
}
function closePalette() { $('#palette').hidden = true; }
function renderPalette(q) {
  q = (q || '').toLowerCase();
  var listEl = $('#paletteList');
  if (palMode === 'files') palItems = Object.keys(state.files).filter(function (p) { return p.toLowerCase().indexOf(q) >= 0; }).sort();
  else palItems = COMMANDS.filter(function (c) { return c.label.toLowerCase().indexOf(q) >= 0; });
  if (palSel >= palItems.length) palSel = 0;
  if (!palItems.length) { listEl.innerHTML = '<div class="pal-empty">Aucun résultat</div>'; return; }
  var html = '';
  palItems.forEach(function (it, i) {
    if (typeof it === 'string') html += '<div class="pal-item' + (i === palSel ? ' sel' : '') + '" data-i="' + i + '"><span>' + iconFor(it) + ' ' + esc(it) + '</span></div>';
    else html += '<div class="pal-item' + (i === palSel ? ' sel' : '') + '" data-i="' + i + '"><span>' + esc(it.label) + '</span><span class="pal-hint">' + esc(it.hint || '') + '</span></div>';
  });
  listEl.innerHTML = html;
}
function palChoose(i) {
  var it = palItems[i]; if (it === undefined) return;
  closePalette();
  if (typeof it === 'string') openFile(it); else { try { it.run(); } catch (e) { toast('Erreur : ' + e.message); } }
}

/* ---------------- Téléchargement / ZIP ---------------- */
function downloadBlob(blob, filename) {
  var url = URL.createObjectURL(blob);
  var a = document.createElement('a');
  a.href = url; a.download = filename; document.body.appendChild(a); a.click();
  setTimeout(function () { try { URL.revokeObjectURL(url); a.remove(); } catch (e) {} }, 2000);
}
function downloadFile(path) {
  var f = state.files[path]; if (!f) { toast('Fichier introuvable.'); return; }
  if (f.t === 'img') {
    try {
      var parts = f.c.split(','); var mime = (parts[0].match(/data:([^;]+)/) || [])[1] || 'application/octet-stream';
      var bin = atob(parts[1] || ''); var arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      downloadBlob(new Blob([arr], { type: mime }), baseName(path));
    } catch (e) { toast('Téléchargement impossible.'); return; }
  } else downloadBlob(new Blob([f.c], { type: 'text/plain;charset=utf-8' }), baseName(path));
  toast('Téléchargement lancé : ' + baseName(path));
}
function downloadCurrentFile() { if (!curPath) { toast('Aucun fichier ouvert.'); return; } downloadFile(curPath); }
function exportZip() {
  if (typeof JSZip === 'undefined') { toast('Module ZIP non chargé.'); return; }
  try {
    var zip = new JSZip();
    Object.keys(state.files).forEach(function (p) {
      var f = state.files[p];
      if (f.t === 'img') zip.file(p, (f.c.split(',')[1] || ''), { base64: true });
      else zip.file(p, f.c);
    });
    zip.generateAsync({ type: 'blob' }).then(function (blob) {
      downloadBlob(blob, (state.project || 'lumina-code') + '.zip');
      toast('Projet exporté en ZIP.');
    }).catch(function (e) { toast('Export impossible : ' + e.message); });
  } catch (e) { toast('Export impossible.'); }
}
function doImportZip(file) {
  if (typeof JSZip === 'undefined') { toast('Module ZIP non chargé.'); return; }
  JSZip.loadAsync(file).then(function (zip) {
    var entries = [];
    zip.forEach(function (rel, entry) { if (!entry.dir) { if (rel.indexOf('__MACOSX') === 0) return; if (baseName(rel).charAt(0) === '.') return; entries.push(rel); } });
    if (!entries.length) { toast('ZIP vide.'); return; }
    var work = entries.map(function (rel) {
      var type = IMG_EXT.indexOf(extOf(rel)) >= 0 ? 'base64' : 'string';
      return zip.file(rel).async(type).then(function (data) { return { rel: rel.replace(/^\/+/, ''), data: data, type: type }; });
    });
    Promise.all(work).then(function (list) {
      var imported = 0; var firstHtml = '';
      list.forEach(function (item) {
        var rel = item.rel.replace(/\\/g, '/');
        if (item.type === 'base64') {
          var e = extOf(rel); var mime = e === 'jpg' ? 'jpeg' : e;
          state.files[rel] = { t: 'img', c: 'data:image/' + mime + ';base64,' + item.data };
        } else state.files[rel] = { t: 'text', c: String(item.data) };
        ensureFolder(parentOf(rel)); imported++;
        if (!firstHtml && /\.html?$/i.test(rel)) firstHtml = rel;
      });
      saveState(); renderTree(); renderTabs();
      toast(imported + ' fichier(s) importé(s).');
      if (firstHtml) openFile(firstHtml); else { var ks = Object.keys(state.files); if (ks.length) openFile(ks[0]); }
    });
  }).catch(function (e) { toast('ZIP illisible : ' + (e && e.message ? e.message : 'erreur')); });
}
function afterImportOne(name) { saveState(); renderTree(); renderTabs(); toast('« ' + name + ' » importé.'); if (/\.html?$/i.test(name)) openFile(name); }
function doImportFiles(files) {
  Array.prototype.slice.call(files || []).forEach(function (file) {
    var name = file.name.replace(/[\\/]/g, '_');
    var r = new FileReader();
    if (isImage(name)) { r.onload = function () { state.files[name] = { t: 'img', c: String(r.result) }; afterImportOne(name); }; r.readAsDataURL(file); }
    else { r.onload = function () { state.files[name] = { t: 'text', c: String(r.result) }; afterImportOne(name); }; r.readAsText(file); }
  });
}

/* ---------------- Préférences d'affichage ---------------- */
function applyPrefs() {
  document.documentElement.setAttribute('data-theme', prefs.theme);
  document.documentElement.style.setProperty('--code-size', prefs.fontSize + 'px');
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', prefs.theme === 'dark' ? '#0b0e14' : '#f3f5f9');
  if (editor) { editor.setOption('theme', prefs.theme === 'dark' ? 'dracula' : 'default'); editor.setOption('lineWrapping', !!prefs.wrap); editor.refresh(); }
  savePrefs();
}
function toggleTheme() { prefs.theme = prefs.theme === 'dark' ? 'light' : 'dark'; applyPrefs(); toast(prefs.theme === 'dark' ? 'Thème sombre' : 'Thème clair'); }
function setFontSize(n) { prefs.fontSize = Math.max(11, Math.min(24, n)); applyPrefs(); toast('Taille du texte : ' + prefs.fontSize + ' px'); }
function toggleWrap() { prefs.wrap = !prefs.wrap; applyPrefs(); toast('Retour à la ligne ' + (prefs.wrap ? 'activé' : 'désactivé')); }
function toggleAutoPreview() { prefs.autoPreview = !prefs.autoPreview; applyPrefs(); toast('Aperçu automatique ' + (prefs.autoPreview ? 'activé' : 'désactivé')); }
function renameProject() {
  ask('Nom du projet', state.project, '', 'Valider').then(function (v) {
    if (v === null) return; v = String(v).trim(); if (!v) return;
    state.project = v; saveState(); renderProject(); toast('Projet renommé.');
  });
}
function renderProject() { $('#projectName').textContent = state.project; document.title = state.project + ' — Lumina Code'; }
function resetDemo() {
  confirmBox('Réinitialiser le projet de démo ?', 'Vos fichiers actuels seront remplacés par les fichiers de démonstration. Exportez d abord le projet en ZIP pour le garder.', 'Réinitialiser').then(function (ok) {
    if (!ok) return;
    state = defaultState(); docs = {}; scrollMem = {}; curPath = '';
    saveState(); renderProject(); renderTree(); renderTabs(); openFile(state.active || 'index.html');
    toast('Projet de démo restauré.');
  });
}


/* ---------------- Aperçu en direct et console ---------------- */
var consoleCount = 0, consoleErr = false;

function captureScript() {
  return '<scr' + 'ipt>(function(){'
    + 'function ser(a){try{if(typeof a==="string")return a;if(a instanceof Error)return a.message;return JSON.stringify(a);}catch(e){return String(a);}}'
    + 'function send(lvl,args){try{var t=[];for(var i=0;i<args.length;i++)t.push(ser(args[i]));parent.postMessage({__lumina:true,lvl:lvl,text:t.join(" ")},"*");}catch(e){}}'
    + '["log","info","warn","error"].forEach(function(k){var o=console[k];console[k]=function(){send(k,Array.prototype.slice.call(arguments));try{o.apply(console,arguments);}catch(e){}};});'
    + 'window.onerror=function(m,s,l,c,e){send("error",[m+" (ligne "+l+")"]);};'
    + 'window.addEventListener("unhandledrejection",function(e){send("error",["Promesse rejetée : "+(e.reason&&e.reason.message||e.reason)]);});'
    + '})();</scr' + 'ipt>';
}
function updateConsoleBadge() {
  var b = $('#consoleBadge'); if (!b) return;
  if (!consoleCount) { b.hidden = true; b.textContent = ''; return; }
  b.hidden = false; b.textContent = String(consoleCount); b.className = 'badge' + (consoleErr ? ' err' : '');
}
function clearConsole() {
  consoleCount = 0; consoleErr = false;
  $('#consoleOut').innerHTML = '<div class="con-empty">Aucun message. Les appels à console.log() de votre code apparaîtront ici.</div>';
  updateConsoleBadge();
}
function addConsole(lvl, text) {
  var out = $('#consoleOut');
  var empty = out.querySelector('.con-empty'); if (empty && empty.parentNode) empty.parentNode.removeChild(empty);
  var line = document.createElement('div');
  line.className = 'con-line con-' + (lvl || 'log');
  var tag = lvl === 'error' ? '✕' : (lvl === 'warn' ? '⚠' : (lvl === 'info' ? 'ℹ' : '›'));
  line.innerHTML = '<span class="con-tag">' + tag + '</span><span class="con-txt">' + esc(text) + '</span>';
  out.appendChild(line);
  out.scrollTop = out.scrollHeight;
  consoleCount++; if (lvl === 'error') consoleErr = true;
  updateConsoleBadge();
}
function switchPvTab(tab) {
  $$('.pv-tab').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-pvt') === tab); });
  $('#previewFrame').style.display = tab === 'preview' ? 'block' : 'none';
  $('#consolePane').hidden = tab !== 'console';
  $('#terminalPane').hidden = tab !== 'terminal';
  if (tab === 'terminal') { setTimeout(function () { try { $('#termInput').focus(); } catch (e) {} }, 30); }
}

function getAttr(tag, name) {
  var re = new RegExp('(?:^|\\s)' + name + '\\s*=\\s*("([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i');
  var m = re.exec(tag);
  if (!m) return null;
  return m[2] !== undefined ? m[2] : (m[3] !== undefined ? m[3] : m[4]);
}
function resolveRef(base, ref) {
  if (!ref) return null;
  ref = String(ref).trim();
  if (/^[a-z][a-z0-9+.-]*:/i.test(ref) || ref.indexOf('//') === 0 || ref.charAt(0) === '#') return null;
  var clean = ref.split('#')[0].split('?')[0];
  try { clean = decodeURIComponent(clean); } catch (e) {}
  if (!clean) return null;
  var parts = (base + clean).split('/'); var out = [];
  for (var i = 0; i < parts.length; i++) { var s = parts[i]; if (!s || s === '.') continue; if (s === '..') { out.pop(); continue; } out.push(s); }
  return out.join('/');
}
function inlineCss(css, base) {
  return String(css).replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/gi, function (m, q, u) {
    var p = resolveRef(base, u);
    if (p && state.files[p] && state.files[p].t === 'img') return 'url("' + state.files[p].c + '")';
    return m;
  });
}
function htmlForEntry(entry) {
  var f = state.files[entry]; if (!f) return '';
  var html = f.c;
  var base = parentOf(entry) ? parentOf(entry) + '/' : '';
  html = html.replace(/<link\b[^>]*>/gi, function (tag) {
    var href = getAttr(tag, 'href'); var rel = (getAttr(tag, 'rel') || '').toLowerCase();
    if (!href || rel.indexOf('stylesheet') < 0) return tag;
    var p = resolveRef(base, href);
    if (p && state.files[p] && state.files[p].t === 'text') {
      return '<style data-lumina="' + esc(href) + '">\n' + inlineCss(state.files[p].c, parentOf(p) ? parentOf(p) + '/' : '') + '\n</style>';
    }
    return tag;
  });
  html = html.replace(/<script\b([^>]*\bsrc\s*=\s*[^>]*)>\s*<\/script>/gi, function (tag, attrs) {
    var src = getAttr(tag, 'src'); if (!src) return tag;
    var p = resolveRef(base, src);
    if (p && state.files[p] && state.files[p].t === 'text') {
      var clean = attrs.replace(/(\s)src\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/i, '$1').replace(/\s(defer|async)\b/ig, '');
      var code = state.files[p].c.replace(/<\/script/gi, '<\\/script');
      return '<script' + clean + '>\n' + code + '\n</script>';
    }
    return tag;
  });
  html = html.replace(/(<img\b[^>]*?\bsrc\s*=\s*)(["'])([^"']+)\2/gi, function (m, a, q, src) {
    var p = resolveRef(base, src);
    if (p && state.files[p] && state.files[p].t === 'img') return a + q + state.files[p].c + q;
    return m;
  });
  var cap = captureScript();
  if (/<head\b[^>]*>/i.test(html)) html = html.replace(/<head\b[^>]*>/i, function (m) { return m + '\n' + cap; });
  else if (/<html\b[^>]*>/i.test(html)) html = html.replace(/<html\b[^>]*>/i, function (m) { return m + '\n' + cap; });
  else html = cap + '\n' + html;
  return html;
}
function wrapScript(path) {
  var code = state.files[path].c.replace(/<\/script/gi, '<\\/script');
  return '<!DOCTYPE html><html><head><meta charset="utf-8">' + captureScript()
    + '<style>body{margin:0;padding:20px;font-family:system-ui;background:#0f172a;color:#e2e8f0;font-size:15px}.run-note{color:#94a3b8;font-size:13px;margin-bottom:14px}</style></head><body>'
    + '<p class="run-note">Exécution de ' + esc(baseName(path)) + ' — les messages console s\'affichent dans l\'onglet Console.</p>'
    + '<script>' + code + '</script></body></html>';
}
function wrapCss(path) {
  var css = inlineCss(state.files[path].c, parentOf(path) ? parentOf(path) + '/' : '');
  return '<!DOCTYPE html><html><head><meta charset="utf-8">' + captureScript()
    + '<style>' + css + '</style>'
    + '<style>body{margin:0;padding:24px;font-family:system-ui,sans-serif}.demo{max-width:560px;margin:0 auto}.demo p{line-height:1.5}</style>'
    + '</head><body><div class="demo"><h1>Titre de démonstration</h1><p>Ceci est un paragraphe de démonstration pour tester la feuille de style <strong>' + esc(baseName(path)) + '</strong>.</p><p><button>Un bouton</button> <a href="#">Un lien</a></p><div class="card" style="padding:16px;border:1px dashed #94a3b8;border-radius:10px"><h2>Sous-titre</h2><ul><li>Premier élément</li><li>Deuxième élément</li></ul><input placeholder="Champ de saisie"></div></div></body></html>';
}
function mdToHtml(md) {
  var lines = String(md).replace(/\r/g, '').split('\n');
  var out = []; var inCode = false; var inList = false; var listType = '';
  function inlineMd(s) {
    s = esc(s);
    s = s.replace(/\x60([^\x60]+)\x60/g, '<code>$1</code>');
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
    return s;
  }
  function closeList() { if (inList) { out.push(listType === 'ol' ? '</ol>' : '</ul>'); inList = false; listType = ''; } }
  lines.forEach(function (line) {
    if (/^\s*\x60\x60\x60/.test(line)) { if (inCode) { out.push('</code></pre>'); inCode = false; } else { closeList(); out.push('<pre><code>'); inCode = true; } return; }
    if (inCode) { out.push(esc(line)); return; }
    var h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) { closeList(); var n = h[1].length; out.push('<h' + n + '>' + inlineMd(h[2]) + '</h' + n + '>'); return; }
    if (/^\s*[-*+]\s+/.test(line)) { if (!inList || listType !== 'ul') { closeList(); out.push('<ul>'); inList = true; listType = 'ul'; } out.push('<li>' + inlineMd(line.replace(/^\s*[-*+]\s+/, '')) + '</li>'); return; }
    if (/^\s*\d+\.\s+/.test(line)) { if (!inList || listType !== 'ol') { closeList(); out.push('<ol>'); inList = true; listType = 'ol'; } out.push('<li>' + inlineMd(line.replace(/^\s*\d+\.\s+/, '')) + '</li>'); return; }
    if (/^>\s?/.test(line)) { closeList(); out.push('<blockquote>' + inlineMd(line.replace(/^>\s?/, '')) + '</blockquote>'); return; }
    if (/^\s*(---|\*\*\*)\s*$/.test(line)) { closeList(); out.push('<hr>'); return; }
    if (!line.trim()) { closeList(); return; }
    closeList(); out.push('<p>' + inlineMd(line) + '</p>');
  });
  closeList(); if (inCode) out.push('</code></pre>');
  return out.join('\n');
}
function wrapMarkdown(path) {
  return '<!DOCTYPE html><html><head><meta charset="utf-8">' + captureScript()
    + '<style>body{margin:0;padding:24px;font-family:system-ui,sans-serif;line-height:1.55;color:#1e293b;background:#fff}h1,h2,h3{line-height:1.25}code{background:#eef2f7;padding:1px 5px;border-radius:5px;font-size:.92em}pre{background:#0f172a;color:#e2e8f0;padding:14px;border-radius:10px;overflow:auto}pre code{background:none;padding:0;color:inherit}blockquote{border-left:4px solid #94a3b8;margin:0;padding:4px 12px;color:#475569}a{color:#2563eb}hr{border:none;border-top:1px solid #cbd5e1;margin:20px 0}</style></head><body>'
    + mdToHtml(state.files[path].c) + '</body></html>';
}
function wrapNotice() {
  return '<!DOCTYPE html><html><head><meta charset="utf-8">' + captureScript()
    + '<style>body{margin:0;padding:24px;font-family:system-ui;background:#0f172a;color:#e2e8f0}.n{max-width:420px;margin:6vh auto;text-align:center}.n h2{font-size:18px}.n p{color:#94a3b8;line-height:1.5;font-size:14px}</style></head><body><div class="n"><h2>Pas d\'aperçu pour ce fichier</h2><p>L\'aperçu fonctionne avec les fichiers HTML, CSS, JavaScript et Markdown. Pour tester un script Python ou autre, il faut son environnement d\'exécution.</p></div></body></html>';
}
function wrapImage(path) {
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0f172a}img{max-width:96vw;max-height:96vh;border-radius:10px}</style></head><body><img src="' + state.files[path].c + '"></body></html>';
}
function renderPreview() {
  var path = curPath;
  var kind = ''; var entry = null; var docHtml = '';
  if (path && isImage(path)) kind = 'img';
  else if (path && /\.html?$/i.test(path)) entry = path;
  else if (path && /\.css$/i.test(path)) kind = 'css';
  else if (path && /\.(md|markdown)$/i.test(path)) kind = 'md';
  else if (path && /\.(js|mjs|cjs|jsx|ts|tsx)$/i.test(path)) {
    var idx = state.files['index.html'];
    if (idx && idx.t === 'text' && idx.c.indexOf(baseName(path)) >= 0) entry = 'index.html'; else kind = 'js';
  }
  else if (state.files['index.html']) entry = 'index.html';
  else if (path && /\.[a-z0-9]+$/i.test(path)) kind = 'other';
  else if (state.files['index.html']) entry = 'index.html';
  else kind = 'other';

  if (entry && state.files[entry]) docHtml = htmlForEntry(entry);
  else if (kind === 'img') docHtml = wrapImage(path);
  else if (kind === 'css') docHtml = wrapCss(path);
  else if (kind === 'md') docHtml = wrapMarkdown(path);
  else if (kind === 'js') docHtml = wrapScript(path);
  else docHtml = wrapNotice();

  clearConsole();
  $('#previewFrame').srcdoc = docHtml;
  switchPvTab('preview');
}
function runPreview() {
  $('#app').setAttribute('data-preview', 'open');
  if (curPath && /\.py$/i.test(curPath)) { runPythonFile(curPath); return; }
  if (curPath && /\.php$/i.test(curPath)) { runPhpFile(curPath); return; }
  if (curPath && /\.(c|cc|cpp|cxx|h|hpp)$/i.test(curPath)) { runCFile(curPath); return; }
  if (curPath && /\.lua$/i.test(curPath)) { runLuaFile(curPath); return; }
  if (curPath && /\.js$/i.test(curPath)) { runJsFile(curPath); return; }
  if (curPath && /\.cs$/i.test(curPath)) { runCSharpFile(curPath); return; }
  renderPreview();
}

/* ---------------- Autocomplétion ---------------- */
function luminaHint(cm) {
  var cur = cm.getCursor();
  var line = cm.getLine(cur.line).slice(0, cur.ch);
  var m = /[A-Za-z_$][\w$]*$/.exec(line);
  if (!m) return null;
  var prefix = m[0]; var low = prefix.toLowerCase();
  var seen = {}; var list = [];
  var kws = KEYWORDS[langKey(curPath || '')] || [];
  for (var i = 0; i < kws.length; i++) { var k = kws[i]; if (k.length > prefix.length && k.toLowerCase().indexOf(low) === 0 && !seen[k]) { seen[k] = 1; list.push(k); } }
  var rx = /[A-Za-z_$][\w$]{1,}/g; var mm; var txt = cm.getValue(); var n = 0;
  while ((mm = rx.exec(txt)) && n < 30000) { n++; var w = mm[0]; if (w !== prefix && w.length > prefix.length && w.toLowerCase().indexOf(low) === 0 && !seen[w]) { seen[w] = 1; list.push(w); } }
  if (!list.length) return null;
  list.sort(function (a, b) { return a.length - b.length || a.localeCompare(b); });
  return { list: list.slice(0, 40), from: CodeMirror.Pos(cur.line, cur.ch - prefix.length), to: cur };
}

/* ============================================================
   Terminal intégré — shell virtuel du projet
   ============================================================ */
var termCwd = '';
var termHist = [];
var termHistPos = 0;
var termBooted = false;

function termPromptText() { return 'lumina ' + (termCwd ? '~/' + termCwd : '~') + ' $'; }
function termUpdatePrompt() { var el = $('#termPrompt'); if (el) el.textContent = termPromptText(); }
function termPrint(text, cls) {
  var out = $('#termOut'); if (!out) return;
  var d = document.createElement('div');
  d.className = 'term-line' + (cls ? ' ' + cls : '');
  d.textContent = text;
  out.appendChild(d);
  out.scrollTop = out.scrollHeight;
}
function termResolve(arg) {
  if (arg === undefined || arg === null || arg === '') return termCwd;
  var pth = String(arg).replace(/\\/g, '/').trim();
  if (pth === '~' || pth === '/') return '';
  if (pth.indexOf('~/') === 0) pth = pth.slice(2);
  var parts = (pth.charAt(0) === '/' ? pth.slice(1) : (termCwd ? termCwd + '/' + pth : pth)).split('/');
  var out = [];
  for (var i = 0; i < parts.length; i++) { var s = parts[i]; if (!s || s === '.') continue; if (s === '..') { out.pop(); continue; } out.push(s); }
  return out.join('/');
}
function termIsFolder(path) {
  if (path === '') return true;
  if (state.folders.indexOf(path) >= 0) return true;
  var pre = path + '/';
  return Object.keys(state.files).some(function (f) { return f.indexOf(pre) === 0; });
}
function termChildren(dir) {
  var dirs = []; var files = [];
  state.folders.forEach(function (f) { if (parentOf(f) === dir && dirs.indexOf(baseName(f)) < 0) dirs.push(baseName(f)); });
  Object.keys(state.files).forEach(function (fp) { if (parentOf(fp) === dir) files.push(baseName(fp)); });
  dirs.sort(); files.sort();
  return { dirs: dirs, files: files };
}
function termTokenize(line) {
  var out = []; var cur = ''; var q = null;
  for (var i = 0; i < line.length; i++) {
    var c = line.charAt(i);
    if (q) { if (c === q) q = null; else cur += c; }
    else if (c === '"' || c === "'") q = c;
    else if (c === ' ' || c === '\t') { if (cur !== '') { out.push(cur); cur = ''; } }
    else cur += c;
  }
  if (cur !== '') out.push(cur);
  return out;
}
function termTouchView(path) {
  if (docs[path]) { try { docs[path].setValue(state.files[path].c); } catch (e) {} }
}
function termRemoveFile(path) {
  var wasActive = curPath === path;
  var i = state.open.indexOf(path);
  delete state.files[path]; delete docs[path];
  if (i >= 0) state.open.splice(i, 1);
  if (wasActive) {
    curPath = ''; state.active = '';
    if (state.open.length) openFile(state.open[Math.min(i, state.open.length - 1)]);
    else { resetEditorBlank(); renderTabs(); renderTree(); }
  } else { renderTabs(); renderTree(); }
  saveState();
}
function termRemoveFolder(path) {
  var pre = path + '/';
  var wasActive = curPath.indexOf(pre) === 0;
  Object.keys(state.files).forEach(function (fp) { if (fp.indexOf(pre) === 0) { delete state.files[fp]; delete docs[fp]; } });
  state.open = state.open.filter(function (fp) { return fp.indexOf(pre) !== 0; });
  state.folders = state.folders.filter(function (f) { return f !== path && f.indexOf(pre) !== 0; });
  if (wasActive) { curPath = ''; state.active = ''; if (state.open.length) openFile(state.open[state.open.length - 1]); else { resetEditorBlank(); renderTabs(); renderTree(); } }
  else { renderTabs(); renderTree(); }
  saveState();
}
function termCopyFile(src, dest) {
  var f = state.files[src]; if (!f) return '';
  var target = termIsFolder(dest) ? (dest ? dest + '/' : '') + baseName(src) : dest;
  state.files[target] = { t: f.t, c: f.c };
  ensureFolder(parentOf(target));
  return target;
}
function termHelp() {
  var lines = [
    'Commandes disponibles :',
    '  ls [dossier]          lister le contenu du dossier',
    '  cd <dossier>          changer de dossier (.. pour remonter, ~ pour la racine)',
    '  pwd                   afficher le dossier courant',
    "  cat <fichier>         afficher le contenu d'un fichier texte",
    '  touch <fichier>       créer un fichier vide',
    '  mkdir <dossier>       créer un dossier',
    '  rm [-r] <chemin>      supprimer un fichier ou un dossier (-r pour un dossier)',
    '  cp <src> <dest>       copier un fichier',
    '  mv <src> <dest>       déplacer ou renommer',
    '  echo <texte> > f      écrire dans un fichier (>> pour ajouter à la fin)',
    "  tree [dossier]        afficher l'arborescence",
    '  wc <fichier>          compter les lignes et les caractères',
    "  open <fichier>        ouvrir le fichier dans l'éditeur",
    '  run [fichier]         exécuter : HTML → aperçu, .py → Python',
    '  python <fichier.py>   exécuter un fichier Python (moteur Skulpt)',
    '  php <fichier.php>     exécuter un fichier PHP (moteur php-wasm)',
    '  gcc <fichier.c>       exécuter un fichier C/C++ (interpréteur JSCPP)',
    '  lua <fichier.lua>     exécuter un fichier Lua (Fengari)',
    '  node <fichier.js>     exécuter un fichier JavaScript (sans DOM)',
    '  csc <fichier.cs>      exécuter un fichier C# (Roslyn + .NET WebAssembly)',
    '  git ...               init · status · add . · commit -m "..." · log · diff · branch · checkout · restore',
    '  theme [dark|light]    changer de thème',
    '  clear                 effacer le terminal',
    '  date · whoami         informations'
  ];
  lines.forEach(function (l) { termPrint(l); });
}

function termExec(line) {
  line = String(line || '').trim();
  if (!line) return;
  termPrint(termPromptText() + ' ' + line, 'term-cmd');
  var sp = line.indexOf(' ');
  var cmd = (sp < 0 ? line : line.slice(0, sp)).toLowerCase();
  var rest = sp < 0 ? '' : line.slice(sp + 1).trim();
  var a = termTokenize(rest);
  var i, t;

  if (cmd === 'help' || cmd === '?') { termHelp(); return; }
  if (cmd === 'clear' || cmd === 'cls') { $('#termOut').innerHTML = ''; return; }
  if (cmd === 'pwd') { termPrint('/' + termCwd); return; }
  if (cmd === 'whoami') { termPrint('lumina'); return; }
  if (cmd === 'date') { termPrint(new Date().toLocaleString('fr-FR')); return; }

  if (cmd === 'ls') {
    t = termResolve(a[0]);
    if (termIsFolder(t)) {
      var ch = termChildren(t);
      if (!ch.dirs.length && !ch.files.length) { termPrint('(dossier vide)', 'term-muted'); return; }
      var names = ch.dirs.map(function (d) { return d + '/'; }).concat(ch.files);
      termPrint(names.join('   '));
    } else if (state.files[t]) termPrint(baseName(t));
    else termPrint('ls: introuvable : ' + (a[0] || ''), 'term-err');
    return;
  }

  if (cmd === 'cd') {
    t = a[0] ? termResolve(a[0]) : '';
    if (termIsFolder(t)) { termCwd = t; termUpdatePrompt(); }
    else termPrint('cd: dossier introuvable : ' + (a[0] || ''), 'term-err');
    return;
  }

  if (cmd === 'cat') {
    if (!a[0]) { termPrint('cat: nom de fichier manquant', 'term-err'); return; }
    t = termResolve(a[0]);
    if (!state.files[t]) { termPrint('cat: fichier introuvable : ' + a[0], 'term-err'); return; }
    if (state.files[t].t === 'img') { termPrint('[image] ' + baseName(t), 'term-muted'); return; }
    String(state.files[t].c).split('\n').forEach(function (l) { termPrint(l); });
    return;
  }

  if (cmd === 'touch') {
    if (!a[0]) { termPrint('touch: nom de fichier manquant', 'term-err'); return; }
    t = termResolve(a[0]);
    if (!state.files[t]) { state.files[t] = { t: 'text', c: '' }; ensureFolder(parentOf(t)); saveState(); renderTree(); }
    return;
  }

  if (cmd === 'mkdir') {
    if (!a[0]) { termPrint('mkdir: nom de dossier manquant', 'term-err'); return; }
    t = termResolve(a[0]);
    if (!t) { termPrint('mkdir: nom invalide', 'term-err'); return; }
    if (termIsFolder(t)) { termPrint('mkdir: existe déjà : ' + t, 'term-err'); return; }
    ensureFolder(t); saveState(); renderTree();
    return;
  }

  if (cmd === 'rm') {
    var rec = false; var target = null;
    for (i = 0; i < a.length; i++) { if (a[i] === '-r' || a[i] === '-rf' || a[i] === '-R') rec = true; else target = a[i]; }
    if (!target) { termPrint('rm: chemin manquant', 'term-err'); return; }
    t = termResolve(target);
    if (state.files[t]) { termRemoveFile(t); return; }
    if (termIsFolder(t) && t !== '') {
      if (!rec) { termPrint('rm: ' + t + ' est un dossier (utilisez rm -r ' + t + ')', 'term-err'); return; }
      termRemoveFolder(t); return;
    }
    termPrint('rm: introuvable : ' + target, 'term-err');
    return;
  }

  if (cmd === 'cp') {
    if (a.length < 2) { termPrint('cp: usage : cp <source> <destination>', 'term-err'); return; }
    var s = termResolve(a[0]); var d = termResolve(a[1]);
    if (!state.files[s]) { termPrint('cp: fichier introuvable : ' + a[0], 'term-err'); return; }
    var created = termCopyFile(s, d);
    saveState(); renderTree();
    termPrint('copié vers ' + created, 'term-ok');
    return;
  }

  if (cmd === 'mv') {
    if (a.length < 2) { termPrint('mv: usage : mv <source> <destination>', 'term-err'); return; }
    var s2 = termResolve(a[0]); var d2 = termResolve(a[1]);
    if (!state.files[s2]) { termPrint('mv: fichier introuvable : ' + a[0], 'term-err'); return; }
    if (d2 === s2) return;
    var made = termCopyFile(s2, d2);
    if (made) { termRemoveFile(s2); renderTree(); }
    termPrint('déplacé vers ' + made, 'term-ok');
    return;
  }

  if (cmd === 'echo') {
    var red = -1;
    for (i = 0; i < a.length; i++) { if (a[i] === '>' || a[i] === '>>') { red = i; break; } }
    if (red < 0) { termPrint(a.join(' ')); return; }
    var txt = a.slice(0, red).join(' ');
    var file = a[red + 1];
    if (!file) { termPrint('echo: fichier manquant après ' + a[red], 'term-err'); return; }
    t = termResolve(file);
    var prev = state.files[t] && state.files[t].t === 'text' ? state.files[t].c : '';
    var nv = a[red] === '>>' ? prev + txt + '\n' : txt + '\n';
    state.files[t] = { t: 'text', c: nv };
    ensureFolder(parentOf(t));
    termTouchView(t);
    saveState(); renderTree(); updateStatus();
    return;
  }

  if (cmd === 'tree') {
    var rootT = a[0] ? termResolve(a[0]) : termCwd;
    if (!termIsFolder(rootT)) { termPrint('tree: dossier introuvable', 'term-err'); return; }
    termPrint('.' + (rootT ? '/' + rootT : ''), 'term-muted');
    (function walkT(dir, indent) {
      var c2 = termChildren(dir);
      c2.dirs.forEach(function (nm) { termPrint(indent + '├─ ' + nm + '/'); walkT(dir ? dir + '/' + nm : nm, indent + '│  '); });
      c2.files.forEach(function (nm) { termPrint(indent + '├─ ' + nm); });
    })(rootT, '');
    return;
  }

  if (cmd === 'wc') {
    if (!a[0]) { termPrint('wc: fichier manquant', 'term-err'); return; }
    t = termResolve(a[0]);
    if (!state.files[t] || state.files[t].t !== 'text') { termPrint('wc: fichier texte introuvable : ' + a[0], 'term-err'); return; }
    var c3 = String(state.files[t].c);
    termPrint(c3.split('\n').length + ' ligne(s), ' + c3.length + ' caractère(s), ' + baseName(t));
    return;
  }

  if (cmd === 'open') {
    if (!a[0]) { termPrint('open: nom de fichier manquant', 'term-err'); return; }
    t = termResolve(a[0]);
    if (!state.files[t]) { termPrint('open: fichier introuvable : ' + a[0], 'term-err'); return; }
    openFile(t);
    termPrint('ouvert : ' + t, 'term-ok');
    return;
  }

  if (cmd === 'run') {
    if (a[0]) { t = termResolve(a[0]); if (!state.files[t]) { termPrint('run: fichier introuvable : ' + a[0], 'term-err'); return; } openFile(t); }
    runPreview();
    termPrint("exécution lancée — voir l'onglet Aperçu ou Console", 'term-ok');
    return;
  }

  if (cmd === 'python' || cmd === 'python3' || cmd === 'py') {
    if (!a[0]) { termPrint('python: usage : python <fichier.py>', 'term-err'); return; }
    t = termResolve(a[0]);
    if (!state.files[t]) { termPrint('python: fichier introuvable : ' + a[0], 'term-err'); return; }
    openFile(t); runPythonFile(t);
    termPrint('exécution Python lancée — résultat dans la Console', 'term-ok');
    return;
  }

  if (cmd === 'php') {
    if (!a[0]) { termPrint('php: usage : php <fichier.php>', 'term-err'); return; }
    t = termResolve(a[0]);
    if (!state.files[t]) { termPrint('php: fichier introuvable : ' + a[0], 'term-err'); return; }
    openFile(t); runPhpFile(t);
    termPrint('exécution PHP lancée — résultat dans la Console', 'term-ok');
    return;
  }

  if (cmd === 'gcc' || cmd === 'g++' || cmd === 'cc' || cmd === 'clang' || cmd === 'clang++') {
    if (!a[0]) { termPrint(cmd + ': usage : ' + cmd + ' <fichier.c>', 'term-err'); return; }
    t = termResolve(a[0]);
    if (!state.files[t]) { termPrint(cmd + ': fichier introuvable : ' + a[0], 'term-err'); return; }
    openFile(t); runCFile(t);
    termPrint('exécution C/C++ lancée — résultat dans la Console', 'term-ok');
    return;
  }

  if (cmd === 'lua') {
    if (!a[0]) { termPrint('lua: usage : lua <fichier.lua>', 'term-err'); return; }
    t = termResolve(a[0]);
    if (!state.files[t]) { termPrint('lua: fichier introuvable : ' + a[0], 'term-err'); return; }
    openFile(t); runLuaFile(t);
    termPrint('exécution Lua lancée — résultat dans la Console', 'term-ok');
    return;
  }

  if (cmd === 'node' || cmd === 'js') {
    if (!a[0]) { termPrint(cmd + ': usage : ' + cmd + ' <fichier.js>', 'term-err'); return; }
    t = termResolve(a[0]);
    if (!state.files[t]) { termPrint(cmd + ': fichier introuvable : ' + a[0], 'term-err'); return; }
    openFile(t); runJsFile(t);
    termPrint('exécution JavaScript lancée — résultat dans la Console', 'term-ok');
    return;
  }

  if (cmd === 'csc' || cmd === 'csharp' || cmd === 'dotnet') {
    if (cmd === 'dotnet' && (!a[0] || !/\.cs$/i.test(a[a.length - 1]))) { termPrint('dotnet : ici seule l\'exécution d\'un fichier .cs est disponible (ex. dotnet prog.cs).', 'term-muted'); return; }
    if (!a[0]) { termPrint(cmd + ': usage : ' + cmd + ' <fichier.cs>', 'term-err'); return; }
    t = termResolve(a[a.length - 1]);
    if (!state.files[t]) { termPrint(cmd + ': fichier introuvable : ' + a[a.length - 1], 'term-err'); return; }
    openFile(t); runCSharpFile(t);
    termPrint('exécution C# lancée — résultat dans la Console', 'term-ok');
    return;
  }

  if (cmd === 'pip' || cmd === 'pip3') {
    termPrint("pip : impossible dans le navigateur — le Python intégré (Skulpt) a une bibliothèque standard limitée (math, random, json, time…).", 'term-muted');
    return;
  }

  if (cmd === 'npm' || cmd === 'npx' || cmd === 'apt' || cmd === 'sudo' || cmd === 'make' || cmd === 'java' || cmd === 'javac' || cmd === 'cargo' || cmd === 'go' || cmd === 'ruby' || cmd === 'perl') {
    termPrint(cmd + " : pas de système d'exploitation ici — le terminal est virtuel et limité aux fichiers du projet (HTML/CSS/JS, Python, PHP, C/C++, Lua).", 'term-muted');
    return;
  }

  if (cmd === 'git') { gitExec(a); return; }

  if (cmd === 'theme') {
    if (a[0] === 'dark' || a[0] === 'light') { prefs.theme = a[0]; applyPrefs(); } else toggleTheme();
    termPrint('thème : ' + prefs.theme, 'term-ok');
    return;
  }

  termPrint('commande inconnue : ' + cmd + ' — tapez help', 'term-err');
}

function openTerminal() {
  $('#app').setAttribute('data-preview', 'open');
  switchPvTab('terminal');
  termUpdatePrompt();
  if (!termBooted) {
    termBooted = true;
    termPrint('Lumina Code — terminal du projet (shell virtuel).', 'term-muted');
    termPrint('Tapez « help » pour la liste des commandes.', 'term-muted');
  }
  setTimeout(function () { try { $('#termInput').focus(); } catch (e) {} }, 60);
}

/* ============================================================
   Exécution Python (Skulpt, chargé à la demande)
   ============================================================ */
var skulptState = 0;
var skulptWaiters = [];
var pyBuffer = '';

function loadScriptOnce(src, cb) {
  var s = document.createElement('script');
  s.src = src; s.async = true;
  s.onload = function () { cb(null); };
  s.onerror = function () { cb('Échec du chargement de ' + src); };
  document.head.appendChild(s);
}
function ensureSkulpt(cb) {
  if (skulptState === 2) { cb(null); return; }
  skulptWaiters.push(cb);
  if (skulptState === 1) return;
  skulptState = 1;
  loadScriptOnce('vendor/skulpt.min.js', function (err) {
    if (err) { skulptState = 0; var w1 = skulptWaiters; skulptWaiters = []; w1.forEach(function (f) { f(err); }); return; }
    loadScriptOnce('vendor/skulpt-stdlib.js', function (err2) {
      if (err2) { skulptState = 0; var w2 = skulptWaiters; skulptWaiters = []; w2.forEach(function (f) { f(err2); }); return; }
      skulptState = 2; var w3 = skulptWaiters; skulptWaiters = []; w3.forEach(function (f) { f(null); });
    });
  });
}
function pyOut(text) {
  pyBuffer += text;
  if (pyBuffer.indexOf('\n') >= 0) {
    var parts = pyBuffer.split('\n');
    pyBuffer = parts.pop();
    parts.forEach(function (l) { addConsole('log', l); });
  }
}
function runPythonFile(path) {
  var f = state.files[path]; if (!f || f.t !== 'text') { toast('Fichier introuvable.'); return; }
  $('#app').setAttribute('data-preview', 'open');
  switchPvTab('console');
  clearConsole();
  pyBuffer = '';
  addConsole('info', '▶ Exécution Python de ' + baseName(path) + '…');
  ensureSkulpt(function (err) {
    if (err) { addConsole('error', 'Moteur Python indisponible : ' + err); return; }
    try {
      if (typeof Sk === 'undefined') throw new Error('Skulpt non chargé.');
      Sk.configure({
        output: pyOut,
        read: function (x) {
          if (Sk.builtinFiles === undefined || Sk.builtinFiles['files'][x] === undefined) throw new Error("Module introuvable : '" + x + "'");
          return Sk.builtinFiles['files'][x];
        },
        __future__: Sk.python3,
        execLimit: 8000
      });
      Sk.importMainWithBody('<stdin>', false, f.c, false);
      if (pyBuffer) { addConsole('log', pyBuffer); pyBuffer = ''; }
      addConsole('info', '✓ Exécution terminée.');
    } catch (e) {
      if (pyBuffer) { addConsole('log', pyBuffer); pyBuffer = ''; }
      addConsole('error', (e && e.toString) ? e.toString() : String(e));
    }
  });
}

/* ============================================================
   Exécution PHP (php-wasm, chargé à la demande depuis jsDelivr)
   ============================================================ */
var phpState = 0;
var phpWaiters = [];
var phpInstance = null;
var phpLineBuf = '';

function phpFeed(text, isErr) {
  phpLineBuf += text;
  var parts = phpLineBuf.split('\n');
  phpLineBuf = parts.pop();
  parts.forEach(function (l) { addConsole(isErr ? 'error' : 'log', l); });
}
function ensurePhp(cb) {
  if (phpState === 2) { cb(null); return; }
  phpWaiters.push(cb);
  if (phpState === 1) return;
  phpState = 1;
  (async function () {
    try {
      var mod = await import('https://cdn.jsdelivr.net/npm/php-wasm/PhpWeb.mjs');
      var php = new mod.PhpWeb();
      php.addEventListener('output', function (e) { phpFeed(String(e.detail), false); });
      php.addEventListener('error', function (e) { phpFeed(String(e.detail), true); });
      await new Promise(function (res, rej) {
        var done = false;
        var timer = setTimeout(function () { if (!done) { done = true; rej(new Error('délai de chargement dépassé (php-wasm)')); } }, 240000);
        php.addEventListener('ready', function () { if (!done) { done = true; clearTimeout(timer); res(); } });
      });
      phpInstance = php; phpState = 2;
      var w = phpWaiters; phpWaiters = [];
      w.forEach(function (f) { f(null); });
    } catch (err) {
      phpState = 0;
      var w2 = phpWaiters; phpWaiters = [];
      w2.forEach(function (f) { f(err); });
    }
  })();
}
function runPhpFile(path) {
  var f = state.files[path]; if (!f || f.t !== 'text') { toast('Fichier introuvable.'); return; }
  $('#app').setAttribute('data-preview', 'open');
  switchPvTab('console');
  clearConsole();
  phpLineBuf = '';
  addConsole('info', '▶ Exécution PHP de ' + baseName(path) + '…');
  ensurePhp(function (err) {
    if (err) { addConsole('error', 'Moteur PHP indisponible : ' + (err && err.message ? err.message : err)); return; }
    var code = f.c;
    if (!/<\?(php|=)/i.test(code)) code = '<?php\n' + code;
    Promise.resolve(phpInstance.run(code)).then(function (ret) {
      if (phpLineBuf) { addConsole('log', phpLineBuf); phpLineBuf = ''; }
      addConsole('info', '✓ Exécution PHP terminée' + (ret === undefined || ret === null ? '.' : ' (code ' + ret + ').'));
    }).catch(function (e) {
      if (phpLineBuf) { addConsole('log', phpLineBuf); phpLineBuf = ''; }
      addConsole('error', (e && e.toString) ? e.toString() : String(e));
    });
  });
}

/* ============================================================
   Git simplifié (dépôt local au navigateur, stocké dans localStorage)
   ============================================================ */
var GIT_KEY = 'lumina_code_git_v1';
function gitRead() {
  try { var g = JSON.parse(localStorage.getItem(GIT_KEY) || 'null'); if (g && g.v === 1) return g; } catch (e) {}
  return { v: 1, inited: false, head: 'main', branches: {}, commits: [], staged: [] };
}
function gitWrite(g) { try { localStorage.setItem(GIT_KEY, JSON.stringify(g)); return true; } catch (e) { return false; } }
function gitHash(s) { var h = 5381; for (var i = 0; i < s.length; i++) { h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; } return ('0000000' + h.toString(16)).slice(-7); }
function gitHead(g) { if (!g.inited) return null; var b = g.branches[g.head] || []; return b.length ? g.commits[b[b.length - 1]] : null; }
function gitFilesNow() { var out = {}; Object.keys(state.files).forEach(function (k) { out[k] = { t: state.files[k].t, c: state.files[k].c }; }); return out; }
function gitChanges(g) {
  var head = gitHead(g); var base = head ? head.files : {};
  var added = [], modified = [], deleted = [];
  Object.keys(state.files).forEach(function (k) { if (!base[k]) added.push(k); else if (base[k].c !== state.files[k].c) modified.push(k); });
  Object.keys(base).forEach(function (k) { if (!state.files[k]) deleted.push(k); });
  return { added: added, modified: modified, deleted: deleted, count: added.length + modified.length + deleted.length };
}
function gitRestoreFiles(files) {
  state.files = {};
  Object.keys(files).forEach(function (k) { state.files[k] = { t: files[k].t, c: files[k].c }; });
  state.folders = [];
  Object.keys(state.files).forEach(function (pp) { ensureFolder(parentOf(pp)); });
  state.open = []; state.active = ''; docs = {}; curPath = '';
  saveState(); renderTree(); renderTabs(); resetEditorBlank(); updateStatus();
}
function gitExec(args) {
  var g = gitRead(); var sub = (args[0] || '').toLowerCase();
  if (sub === '' || sub === 'help') { termPrint('git : init · status · add . · commit -m "message" · log · diff · branch [nom] · checkout <branche> · restore <fichier>'); return; }
  if (sub === 'init') { if (g.inited) { termPrint('git: dépôt déjà initialisé.', 'term-muted'); return; } g = { v: 1, inited: true, head: 'main', branches: { main: [] }, commits: [], staged: [] }; gitWrite(g); termPrint('Dépôt Git initialisé dans ~ (branche main).', 'term-ok'); termPrint('Étapes : git add .  puis  git commit -m "mon message"', 'term-muted'); return; }
  if (!g.inited) { termPrint('git: dépôt non initialisé — tapez « git init »', 'term-err'); return; }
  if (sub === 'status') {
    var ch = gitChanges(g);
    termPrint('Sur la branche ' + g.head, 'term-ok');
    if (g.staged.length) termPrint('À valider : ' + g.staged.join(', '), 'term-ok');
    if (!ch.count) { termPrint('Rien à signaler : le dossier de travail est propre.', 'term-muted'); return; }
    ch.modified.forEach(function (f) { termPrint('  modifié : ' + f, 'term-warn'); });
    ch.added.forEach(function (f) { termPrint('  non suivi : ' + f, 'term-warn'); });
    ch.deleted.forEach(function (f) { termPrint('  supprimé : ' + f, 'term-warn'); });
    return;
  }
  if (sub === 'add') {
    var what = args.slice(1);
    if (!what.length) { termPrint('git add: usage : git add . | git add <fichier>', 'term-err'); return; }
    if (what.indexOf('.') >= 0 || what.indexOf('-A') >= 0 || what.indexOf('--all') >= 0) { g.staged = Object.keys(state.files); }
    else { what.forEach(function (pp) { var r = termResolve(pp); if (state.files[r] && g.staged.indexOf(r) < 0) g.staged.push(r); }); }
    gitWrite(g);
    termPrint(g.staged.length + ' fichier(s) prêt(s) à être validé(s).', 'term-muted');
    return;
  }
  if (sub === 'commit') {
    var msg = '';
    if (args[1] === '-m' || args[1] === '--message') msg = args.slice(2).join(' ');
    if (!msg) { termPrint('git commit: usage : git commit -m "message"', 'term-err'); return; }
    if (!g.staged.length) { termPrint("git commit: rien dans l'index (faites git add .).", 'term-err'); return; }
    var snap = gitFilesNow();
    var prev = gitHead(g);
    var id = gitHash(JSON.stringify(snap) + Date.now() + msg);
    g.commits.push({ id: id, msg: msg, date: new Date().toISOString(), files: snap, parent: prev ? prev.id : null });
    if (!g.branches[g.head]) g.branches[g.head] = [];
    g.branches[g.head].push(g.commits.length - 1);
    g.staged = [];
    if (!gitWrite(g)) { termPrint('git: stockage local plein — impossible d\'enregistrer ce commit.', 'term-err'); return; }
    termPrint('[' + g.head + ' ' + id + '] ' + msg, 'term-ok');
    return;
  }
  if (sub === 'log') {
    var br = g.branches[g.head] || [];
    if (!br.length) { termPrint('git log: aucun commit pour le moment.', 'term-muted'); return; }
    for (var i = br.length - 1; i >= 0; i--) { var c = g.commits[br[i]]; termPrint(c.id + '  ' + c.date.slice(0, 16).replace('T', ' ') + '  ' + c.msg); }
    return;
  }
  if (sub === 'diff') {
    var hd = gitHead(g); if (!hd) { termPrint('git diff: aucun commit à comparer.', 'term-muted'); return; }
    var changed = 0;
    Object.keys(state.files).forEach(function (k) {
      var old = hd.files[k]; if (old && old.c === state.files[k].c) return;
      changed++;
      if (!old) { termPrint('+++ nouveau fichier : ' + k, 'term-ok'); return; }
      var o = String(old.c).split('\n'), n = String(state.files[k].c).split('\n');
      var plus = 0, minus = 0; var max = Math.max(o.length, n.length);
      for (var j = 0; j < max; j++) { if (o[j] !== n[j]) { if (j < o.length) minus++; if (j < n.length) plus++; } }
      termPrint('fichier modifié : ' + k + '  (+' + plus + ' / -' + minus + ' lignes)', 'term-warn');
    });
    Object.keys(hd.files).forEach(function (k) { if (!state.files[k]) { changed++; termPrint('--- supprimé : ' + k, 'term-err'); } });
    if (!changed) termPrint('git diff: aucune différence avec le dernier commit.', 'term-muted');
    return;
  }
  if (sub === 'branch') {
    var nm = args[1];
    if (!nm) { Object.keys(g.branches).forEach(function (b) { termPrint((b === g.head ? '* ' : '  ') + b); }); return; }
    if (g.branches[nm]) { termPrint('git branch: existe déjà : ' + nm, 'term-err'); return; }
    g.branches[nm] = (g.branches[g.head] || []).slice();
    gitWrite(g); termPrint('Branche « ' + nm + ' » créée.', 'term-ok');
    return;
  }
  if (sub === 'restore' || (sub === 'checkout' && args[1] === '--')) {
    var fp = termResolve(sub === 'restore' ? args[1] : args[2]);
    var hd2 = gitHead(g);
    if (!fp || !hd2 || !hd2.files[fp]) { termPrint('git restore: fichier absent du dernier commit.', 'term-err'); return; }
    state.files[fp] = { t: hd2.files[fp].t, c: hd2.files[fp].c };
    if (docs[fp]) docs[fp].setValue(state.files[fp].c);
    saveState(); renderTree(); updateStatus();
    termPrint('« ' + fp + ' » restauré depuis le dernier commit.', 'term-ok');
    return;
  }
  if (sub === 'checkout') {
    var target = args[1];
    if (!target) { termPrint('git checkout: usage : git checkout <branche>', 'term-err'); return; }
    if (!g.branches[target]) { termPrint('git checkout: branche inconnue : ' + target, 'term-err'); return; }
    g.head = target; gitWrite(g);
    var br2 = g.branches[target] || [];
    if (br2.length) { var c2 = g.commits[br2[br2.length - 1]]; gitRestoreFiles(c2.files); termPrint('Basculé sur la branche « ' + target + ' » (' + c2.id + ').', 'term-ok'); }
    else termPrint('Basculé sur la branche « ' + target + ' » (aucun commit).', 'term-ok');
    return;
  }
  if (sub === 'push' || sub === 'pull' || sub === 'fetch' || sub === 'clone' || sub === 'remote') {
    termPrint('git ' + sub + ' : les dépôts distants (GitHub…) demandent un compte et un jeton — ce dépôt reste local à ce navigateur.', 'term-err');
    return;
  }
  termPrint('git ' + sub + ' : non pris en charge ici. Commandes : init, status, add, commit, log, diff, branch, checkout, restore.', 'term-err');
}

/* ============================================================
   Exécution C / C++ (JSCPP, interpréteur en JavaScript, CDN jsDelivr)
   ============================================================ */
var cppState = 0;
var cppWaiters = [];
var JSCPP_CDN = 'https://cdn.jsdelivr.net/gh/felixhao28/JSCPP@gh-pages/dist/JSCPP.es5.min.js';

function ensureJscpp(cb) {
  if (cppState === 2) { cb(null); return; }
  cppWaiters.push(cb);
  if (cppState === 1) return;
  cppState = 1;
  loadScriptOnce(JSCPP_CDN, function (err) {
    if (err || typeof JSCPP === 'undefined') { cppState = 0; var w = cppWaiters; cppWaiters = []; w.forEach(function (f) { f(err || 'JSCPP non chargé'); }); return; }
    cppState = 2; var w2 = cppWaiters; cppWaiters = []; w2.forEach(function (f) { f(null); });
  });
}
function flushLines(text) {
  if (!text) return;
  String(text).replace(/\r/g, '').split('\n').forEach(function (l) { addConsole('log', l); });
}
function runCFile(path) {
  var f = state.files[path]; if (!f || f.t !== 'text') { toast('Fichier introuvable.'); return; }
  $('#app').setAttribute('data-preview', 'open');
  switchPvTab('console');
  clearConsole();
  addConsole('info', '▶ Exécution C/C++ de ' + baseName(path) + ' (interpréteur JSCPP)…');
  ensureJscpp(function (err) {
    if (err) { addConsole('error', 'Interpréteur C/C++ indisponible : ' + err); return; }
    var out = '';
    try {
      var exitCode = JSCPP.run(f.c, '', { stdio: { write: function (s) { out += s; } }, unsigned_overflow: 'warn' });
      flushLines(out);
      addConsole('info', '✓ Exécution C/C++ terminée' + (exitCode === undefined ? '.' : ' (code ' + exitCode + ').'));
    } catch (e) {
      flushLines(out);
      addConsole('error', (e && e.message) ? e.message : String(e));
    }
  });
}

/* ============================================================
   Exécution Lua (Fengari, VM Lua en JavaScript, CDN jsDelivr)
   ============================================================ */
var luaState = 0;
var luaWaiters = [];
var FENGARI_CDN = 'https://cdn.jsdelivr.net/npm/fengari-web@0.1.4/dist/fengari-web.js';

function ensureLua(cb) {
  if (luaState === 2) { cb(null); return; }
  luaWaiters.push(cb);
  if (luaState === 1) return;
  luaState = 1;
  loadScriptOnce(FENGARI_CDN, function (err) {
    if (err || typeof fengari === 'undefined') { luaState = 0; var w = luaWaiters; luaWaiters = []; w.forEach(function (f) { f(err || 'Fengari non chargé'); }); return; }
    luaState = 2; var w2 = luaWaiters; luaWaiters = []; w2.forEach(function (f) { f(null); });
  });
}
function runLuaFile(path) {
  var f = state.files[path]; if (!f || f.t !== 'text') { toast('Fichier introuvable.'); return; }
  $('#app').setAttribute('data-preview', 'open');
  switchPvTab('console');
  clearConsole();
  addConsole('info', '▶ Exécution Lua de ' + baseName(path) + ' (Fengari)…');
  ensureLua(function (err) {
    if (err) { addConsole('error', 'Moteur Lua indisponible : ' + err); return; }
    var oldLog = console.log;
    console.log = function () { addConsole('log', Array.prototype.slice.call(arguments).map(String).join('\t')); };
    try {
      var chunk = fengari.load(f.c, baseName(path));
      chunk();
      addConsole('info', '✓ Exécution Lua terminée.');
    } catch (e) {
      addConsole('error', (e && e.message) ? e.message : String(e));
    } finally {
      console.log = oldLog;
    }
  });
}

/* ============================================================
   Exécution JavaScript (sans DOM) : console.log capturé
   ============================================================ */
function runJsFile(path) {
  var f = state.files[path]; if (!f || f.t !== 'text') { toast('Fichier introuvable.'); return; }
  $('#app').setAttribute('data-preview', 'open');
  switchPvTab('console');
  clearConsole();
  addConsole('info', '▶ Exécution JavaScript de ' + baseName(path) + '…');
  var fmt = function (args) { return Array.prototype.slice.call(args).map(function (x) { try { return typeof x === 'object' ? JSON.stringify(x) : String(x); } catch (e) { return String(x); } }).join(' '); };
  var fake = {
    log: function () { addConsole('log', fmt(arguments)); },
    info: function () { addConsole('log', fmt(arguments)); },
    warn: function () { addConsole('warn', fmt(arguments)); },
    error: function () { addConsole('error', fmt(arguments)); }
  };
  try {
    var fn = new Function('console', f.c);
    fn(fake);
    addConsole('info', '✓ Exécution JavaScript terminée (sans DOM : pas de document ni d\'alert).');
  } catch (e) {
    addConsole('error', (e && e.stack) ? e.stack : String(e));
  }
}

/* ============================================================
   Exécution C# (csharp-wasm-runner : Roslyn + .NET en WebAssembly, CDN jsDelivr)
   ============================================================ */
var csState = 0;
var csWaiters = [];
var csCompiler = null;
var CS_ESM = 'https://cdn.jsdelivr.net/npm/csharp-wasm-runner@0.0.3-a/dist/csharp-wasm-runner.esm.js';
var CS_RT = 'https://cdn.jsdelivr.net/npm/csharp-wasm-runner@0.0.3-a/runtime/';

function ensureCSharp(cb) {
  if (csState === 2) { cb(null); return; }
  csWaiters.push(cb);
  if (csState === 1) return;
  csState = 1;
  (async function () {
    try {
      var mod = await import(CS_ESM);
      var CS = mod.default || window.CSharpBrowserCompiler;
      var comp = new CS({ runtimePath: CS_RT, basePath: CS_RT, monoConfig: 'vendor/cs-mono-config.js', autoInit: false });
      await Promise.race([
        comp.init(),
        new Promise(function (_, rej) { setTimeout(function () { rej(new Error('délai de chargement dépassé (moteur C#)')); }, 240000); })
      ]);
      csCompiler = comp; csState = 2;
      var w = csWaiters; csWaiters = []; w.forEach(function (f) { f(null); });
    } catch (err) {
      csState = 0;
      var w2 = csWaiters; csWaiters = [];
      w2.forEach(function (f) { f(err && err.message ? err.message : err); });
    }
  })();
}
var cboxPromise = null;
function getClientBox() {
  if (!cboxPromise) {
    cboxPromise = import('https://cdn.jsdelivr.net/npm/clientbox@0.2.2/dist/index.js').then(function (m) { return new m.ClientBox(); });
    cboxPromise.catch(function () { cboxPromise = null; });
  }
  return cboxPromise;
}
function runCSharpFile(path) {
  var f = state.files[path]; if (!f || f.t !== 'text') { toast('Fichier introuvable.'); return; }
  $('#app').setAttribute('data-preview', 'open');
  switchPvTab('console');
  clearConsole();
  addConsole('info', '▶ Exécution C# de ' + baseName(path) + ' (mode simplifié : transpileur C# → JavaScript)…');
  getClientBox().then(function (box) {
    return box.run('csharp', { files: { '/Program.cs': f.c }, entryPoint: '/Program.cs' });
  }).then(function (res) {
    if (res && res.stdout) flushLines(res.stdout);
    if (res && res.stderr) { String(res.stderr).split('\n').forEach(function (l) { if (l.trim()) addConsole('error', l); }); }
    if (res && res.error) addConsole('error', String(res.error));
    else addConsole('info', '✓ Exécution C# terminée (mode simplifié).');
  }).catch(function (e) { addConsole('error', 'Moteur C# indisponible : ' + (e && e.message ? e.message : e)); });
}

/* ---------------- Commandes (palette) ---------------- */
function gotoLine() {
  ask('Aller à la ligne', '', 'numéro de ligne', 'Aller').then(function (v) {
    if (v === null) return;
    var n = parseInt(v, 10); if (isNaN(n) || n < 1) return;
    var total = editor.lineCount(); if (n > total) n = total;
    editor.setCursor({ line: n - 1, ch: 0 }); editor.scrollIntoView(null, 60); editor.focus();
  });
}

var COMMANDS = [
  { label: 'Ouvrir le terminal', hint: 'shell du projet', run: openTerminal },
  { label: 'Exécuter le fichier Python', hint: '.py', run: function () { if (curPath && /\.py$/i.test(curPath)) runPreview(); else toast('Ouvrez un fichier .py'); } },
  { label: 'Exécuter l\'aperçu', hint: 'Ctrl+Entrée', run: function () { runPreview(); } },
  { label: 'Rechercher dans le fichier', hint: 'Ctrl+F', run: function () { editor.execCommand('findPersistent'); } },
  { label: 'Remplacer dans le fichier', hint: 'Ctrl+H', run: function () { editor.execCommand('replace'); } },
  { label: 'Aller à la ligne…', hint: 'Ctrl+G', run: gotoLine },
  { label: 'Suggestions (autocomplétion)', hint: 'Ctrl+Espace', run: function () { editor.execCommand('autocomplete'); } },
  { label: 'Commenter / décommenter', hint: 'Ctrl+/', run: function () { editor.execCommand('toggleComment'); } },
  { label: 'Nouveau fichier', run: newFile },
  { label: 'Nouveau dossier', run: newFolder },
  { label: 'Nouveau depuis un modèle…', run: openTemplates },
  { label: 'Renommer le fichier actif', run: function () { if (curPath) renameFile(curPath); } },
  { label: 'Télécharger le fichier actif', run: downloadCurrentFile },
  { label: 'Exporter le projet en ZIP', run: exportZip },
  { label: 'Importer un ZIP', run: function () { $('#fileZip').click(); } },
  { label: 'Importer un fichier', run: function () { $('#fileAny').click(); } },
  { label: 'Basculer le thème clair / sombre', run: toggleTheme },
  { label: 'Augmenter la taille du texte', run: function () { setFontSize(prefs.fontSize + 1); } },
  { label: 'Réduire la taille du texte', run: function () { setFontSize(prefs.fontSize - 1); } },
  { label: 'Basculer le retour à la ligne', run: toggleWrap },
  { label: 'Basculer l\'aperçu automatique', run: toggleAutoPreview },
  { label: 'Aide et raccourcis', run: showAbout },
  { label: 'Réinitialiser le projet de démo', run: resetDemo }
];

function showAbout() {
  openSheetHtml('Lumina Code — aide', '<div class="about">'
    + '<p><strong>Lumina Code</strong> est votre éditeur de code dans le navigateur. Tout reste sur votre appareil : rien n\'est envoyé sur Internet.</p>'
    + '<h4>Démarrer</h4>'
    + '<ul><li>Ouvrez <code>index.html</code> puis appuyez sur <strong>▶ Exécuter</strong>.</li><li>Modifiez : la sauvegarde est automatique.</li><li>Exportez en ZIP pour sauvegarder ou publier.</li></ul>'
    + '<h4>Raccourcis clavier</h4>'
    + '<ul><li>Ctrl+S : enregistrer</li><li>Ctrl+F / Ctrl+H : rechercher / remplacer</li><li>Ctrl+P et Ctrl+Maj+P : fichiers, commandes</li><li>Ctrl+Espace : suggestions</li><li>Ctrl+/ : commenter</li><li>Ctrl+Entrée : exécuter l\'aperçu</li></ul>'
    + '<h4>Langages reconnus</h4><p>HTML, CSS, JavaScript, JSX, TypeScript, JSON, Markdown, Python, PHP, SQL, XML, C, C++, Java, C#, Shell, YAML, Go, Rust, Lua.</p>'
    + '<h4>Bon à savoir</h4><p>L\'aperçu exécute HTML, CSS, JavaScript et Markdown ; un fichier .py s\'exécute avec Python (moteur Skulpt chargé à la demande, bibliothèques limitées). PHP s\'exécute aussi (moteur php-wasm en WebAssembly, téléchargé au premier lancement). Un Git simplifié est intégré au terminal (git init, add, commit, log, diff, branch, checkout, restore) : dépôt local à ce navigateur, sans dépôt distant. C/C++ s\'exécutent avec l\'interpréteur JSCPP (programmes courants ; pas tout le C++), Lua avec Fengari, et JavaScript seul avec node fichier.js. C# s\'exécute avec Roslyn et .NET WebAssembly (csc fichier.cs). Le terminal (onglet Terminal) pilote les fichiers du projet : ls, cd, cat, mkdir, touch, echo, rm, mv, cp, tree, open, run, help.</p>'
    + '</div>');
}

function openMainMenu() {
  openSheet('Options', [
    { icon: '✨', label: 'Nouveau depuis un modèle', hint: 'HTML, CSS, JS…', action: openTemplates },
    { icon: '📄', label: 'Nouveau fichier', action: newFile },
    { icon: '📁', label: 'Nouveau dossier', action: newFolder },
    { icon: '💾', label: 'Télécharger ce fichier', action: downloadCurrentFile },
    { icon: '📦', label: 'Exporter le projet en ZIP', action: exportZip },
    { icon: '📥', label: 'Importer un ZIP', action: function () { $('#fileZip').click(); } },
    { icon: '📥', label: 'Importer un fichier', action: function () { $('#fileAny').click(); } },
    { icon: '💡', label: 'Autocomplétion', hint: 'Ctrl+Espace', action: function () { editor.execCommand('autocomplete'); } },
    { icon: '🔍', label: 'Rechercher dans le fichier', hint: 'Ctrl+F', action: function () { editor.execCommand('findPersistent'); } },
    { icon: '⌨️', label: 'Ouvrir le terminal', hint: 'shell du projet', action: openTerminal },
    { icon: prefs.theme === 'dark' ? '☀️' : '🌙', label: prefs.theme === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre', action: toggleTheme },
    { icon: 'A−', label: 'Réduire le texte', action: function () { setFontSize(prefs.fontSize - 1); } },
    { icon: 'A+', label: 'Agrandir le texte', action: function () { setFontSize(prefs.fontSize + 1); } },
    { icon: '↩️', label: 'Retour à la ligne : ' + (prefs.wrap ? 'activé' : 'désactivé'), action: toggleWrap },
    { icon: '⚡', label: 'Aperçu auto : ' + (prefs.autoPreview ? 'activé' : 'désactivé'), action: toggleAutoPreview },
    { icon: 'ℹ️', label: 'Aide et raccourcis', action: showAbout },
    { icon: '♻️', label: 'Réinitialiser le projet de démo', danger: true, action: resetDemo }
  ]);
}

/* ---------------- Barre de caractères (mobile) ---------------- */
var KEYBAR = ['⇥', '←', '→', '{', '}', '[', ']', '(', ')', '<', '>', ';', ':', '=', '+', '-', '/', '*', '#', '"', "'", '\u0060', '_', '$'];
function buildKeybar() {
  var bar = $('#keybar'); bar.innerHTML = '';
  KEYBAR.forEach(function (k) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'key-btn'; b.textContent = k;
    b.setAttribute('aria-label', k === '⇥' ? 'Tabulation' : k);
    b.addEventListener('mousedown', function (e) { e.preventDefault(); });
    b.addEventListener('click', function () {
      if (!curPath || !state.files[curPath] || state.files[curPath].t !== 'text') return;
      if (k === '⇥') editor.replaceSelection('  ', 'end');
      else if (k === '←') editor.execCommand('goCharLeft');
      else if (k === '→') editor.execCommand('goCharRight');
      else editor.replaceSelection(k);
      editor.focus();
    });
    bar.appendChild(b);
  });
}

/* ---------------- Événements et démarrage ---------------- */
function bindEvents() {
  document.addEventListener('click', function (ev) {
    var t = ev.target; if (!t || !t.closest) return;
    var closeBtn = t.closest('[data-close]');
    if (closeBtn) { ev.stopPropagation(); closeTab(closeBtn.getAttribute('data-close')); return; }
    var rowMore = t.closest('.row-more');
    if (rowMore) { ev.stopPropagation(); if (rowMore.hasAttribute('data-dir-more')) dirMenu(rowMore.getAttribute('data-dir-more')); else fileMenu(rowMore.getAttribute('data-more')); return; }
    var dirRow = t.closest('.row.dir');
    if (dirRow) { toggleDir(dirRow.getAttribute('data-dir')); return; }
    var fileRow = t.closest('.row.file');
    if (fileRow) { openFile(fileRow.getAttribute('data-path')); return; }
    var pvTab = t.closest('.pv-tab');
    if (pvTab) { switchPvTab(pvTab.getAttribute('data-pvt')); return; }
    var palItem = t.closest('.pal-item');
    if (palItem) { palChoose(parseInt(palItem.getAttribute('data-i'), 10)); return; }
    var tab = t.closest('.tab');
    if (tab) { openFile(tab.getAttribute('data-path')); return; }
    if (t.id === 'sheet') closeSheet();
    if (t.id === 'palette') closePalette();
    if (t.id === 'dialog') dlgFinish(false);
  });

  $('#btnMenu').addEventListener('click', function () {
    var app = $('#app'); var isOpen = app.getAttribute('data-sidebar') === 'open';
    app.setAttribute('data-sidebar', isOpen ? 'closed' : 'open');
  });
  $('#scrim').addEventListener('click', function () { $('#app').setAttribute('data-sidebar', 'closed'); });
  $('#btnMore').addEventListener('click', openMainMenu);
  $('#btnRun').addEventListener('click', runPreview);
  $('#btnReload').addEventListener('click', renderPreview);
  $('#btnClosePreview').addEventListener('click', function () { $('#app').setAttribute('data-preview', 'closed'); });
  $('#btnClearConsole').addEventListener('click', clearConsole);
  $('#btnNewFile').addEventListener('click', newFile);
  $('#btnNewFolder').addEventListener('click', newFolder);
  $('#btnImportFile').addEventListener('click', function () { $('#fileAny').click(); });
  $('#btnImportZip').addEventListener('click', function () { $('#fileZip').click(); });
  $('#btnExportZip').addEventListener('click', exportZip);
  $('#projectName').addEventListener('click', renameProject);
  $('#btnUndo').addEventListener('click', function () { editor.undo(); editor.focus(); });
  $('#btnRedo').addEventListener('click', function () { editor.redo(); editor.focus(); });
  $('#btnPalette').addEventListener('click', function () { openPalette('files'); });

  $('#dlgOk').addEventListener('click', function () { dlgFinish(true); });
  $('#dlgCancel').addEventListener('click', function () { dlgFinish(false); });
  $('#dlgInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); dlgFinish(true); } if (e.key === 'Escape') dlgFinish(false); });

  $('#paletteInput').addEventListener('input', function () { palSel = 0; renderPalette(this.value); });
  $('#paletteInput').addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') { e.preventDefault(); if (palItems.length) { palSel = (palSel + 1) % palItems.length; renderPalette(this.value); } }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (palItems.length) { palSel = (palSel - 1 + palItems.length) % palItems.length; renderPalette(this.value); } }
    else if (e.key === 'Enter') { e.preventDefault(); palChoose(palSel); }
    else if (e.key === 'Escape') closePalette();
  });

  $('#fileZip').addEventListener('change', function (e) { var f = e.target.files && e.target.files[0]; if (f) doImportZip(f); e.target.value = ''; });
  $('#fileAny').addEventListener('change', function (e) { if (e.target.files && e.target.files.length) doImportFiles(e.target.files); e.target.value = ''; });

  var termInput = $('#termInput');
  if (termInput) {
    termInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        var v = this.value; this.value = '';
        if (v.trim()) { termHist.push(v); termHistPos = termHist.length; }
        termExec(v);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (termHistPos > 0) { termHistPos--; this.value = termHist[termHistPos] || ''; }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (termHistPos < termHist.length - 1) { termHistPos++; this.value = termHist[termHistPos] || ''; }
        else { termHistPos = termHist.length; this.value = ''; }
      }
    });
  }
  var termOut = $('#termOut');
  if (termOut) termOut.addEventListener('click', function () { try { $('#termInput').focus(); } catch (e) {} });

  window.addEventListener('message', function (e) { var dd = e.data; if (!dd || dd.__lumina !== true) return; addConsole(dd.lvl, dd.text); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { if (!$('#sheet').hidden) closeSheet(); if (!$('#palette').hidden) closePalette(); if (!$('#dialog').hidden) dlgFinish(false); }
  });
}

function init() {
  loadPrefs(); loadState();
  applyPrefs(); renderProject();
  initEditor(); buildKeybar(); clearConsole(); termUpdatePrompt();
  renderTree(); renderTabs();
  if (state.active && state.files[state.active]) openFile(state.active);
  else if (Object.keys(state.files).length) openFile(Object.keys(state.files)[0]);
  else resetEditorBlank();
  $('#app').setAttribute('data-sidebar', isSmallScreen() ? 'closed' : 'open');
  bindEvents();
  if (location.hash === '#terminal') { try { openTerminal(); } catch (e) {} }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();

})();
