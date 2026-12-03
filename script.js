const textbox = document.getElementById('textbox');
const counter = document.getElementById('counter');
const buttons = document.getElementById('buttons');
const expandBtn = document.getElementById('expand');
const invertBtn = document.getElementById('invert');
const alignBtn = document.getElementById('align');
const fontBtn = document.getElementById('font');
const openBtn = document.getElementById('open');
const saveBtn = document.getElementById('save');
const qrBtn = document.getElementById('qr');
const ttsBtn = document.getElementById('tts');
const leftElements = document.querySelectorAll('.left');

const alignments = ['left', 'center', 'right', 'justify'];
const alignIcons = ['format_align_left', 'format_align_center', 'format_align_right', 'format_align_justify'];
const fonts = ['monospace', 'sans-serif', 'serif', 'cursive'];

// Parse URL query parameters
const urlParams = new URLSearchParams(window.location.search);
const customFontName = urlParams.get('font') ? urlParams.get('font').trim() : null;
let customBg = urlParams.get('bg') ? urlParams.get('bg').trim() : null;
let customFg = urlParams.get('fg') ? urlParams.get('fg').trim() : null;

// Ensure hex colors without hash symbol parse cleanly
if (customBg && /^[0-9A-Fa-f]{3,8}$/.test(customBg)) customBg = '#' + customBg;
if (customFg && /^[0-9A-Fa-f]{3,8}$/.test(customFg)) customFg = '#' + customFg;

// Handle custom Google Font variable
if (customFontName) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(customFontName).replace(/%20/g, '+')}:wght@400;700&display=swap`;
  document.head.appendChild(link);

  textbox.style.fontFamily = `"${customFontName}", sans-serif`;
  fontBtn.classList.add('disabled');
  fontBtn.title = "Font locked via URL variable";
}

// Convert arbitrary CSS color into standard RGB channels
function getRgb(colorStr) {
  const temp = document.createElement('div');
  temp.style.color = colorStr;
  document.body.appendChild(temp);
  const computed = window.getComputedStyle(temp).color;
  document.body.removeChild(temp);
  const match = computed.match(/\d+/g);
  return match ? match.slice(0, 3).map(Number) : [0, 0, 0];
}

function getBrightness(colorStr) {
  const [r, g, b] = getRgb(colorStr);
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

// Handle theme locking via bg/fg variables
const themeLocked = Boolean(customBg || customFg);
let isInverted = false;

if (themeLocked) {
  invertBtn.classList.add('disabled');
  invertBtn.title = 'Theme locked via URL variable';

  if (customBg) {
    isInverted = getBrightness(customBg) > 127.5;
  } else if (customFg) {
    isInverted = getBrightness(customFg) <= 127.5;
  }
} else {
  isInverted = localStorage.getItem('notes_inverted') === 'true';
}

let fontSize = localStorage.getItem('notes_fontsize') ? parseInt(localStorage.getItem('notes_fontsize'), 10) : 16;
let padding = localStorage.getItem('notes_padding') ? parseInt(localStorage.getItem('notes_padding'), 10) : 20;
let spacing = localStorage.getItem('notes_spacing') ? parseInt(localStorage.getItem('notes_spacing'), 10) : 16;
let alignIndex = localStorage.getItem('notes_alignIndex') ? parseInt(localStorage.getItem('notes_alignIndex'), 10) : 0;
let fontIndex = localStorage.getItem('notes_fontIndex') ? parseInt(localStorage.getItem('notes_fontIndex'), 10) : 0;
let isExpanded = localStorage.getItem('notes_expanded') === 'true';

if (localStorage.getItem('notes_content')) {
  textbox.value = localStorage.getItem('notes_content');
}

textbox.style.fontSize = fontSize + 'pt';
textbox.style.padding = padding + 'px';
textbox.style.lineHeight = spacing + 'pt';
textbox.style.textAlign = alignments[alignIndex];

if (!customFontName) {
  textbox.style.fontFamily = fonts[fontIndex];
  if (counter) {
    counter.style.fontFamily = fonts[fontIndex];
  }
} else if (counter) {
  counter.style.fontFamily = `"${customFontName}", sans-serif`;
}

alignBtn.innerHTML = '<span class="material-symbols-outlined">' + alignIcons[alignIndex] + '</span>';

if (isInverted) {
  document.body.classList.add('active-invert');
  invertBtn.classList.add('active');
  invertBtn.innerHTML = '<span class="material-symbols-outlined">dark_mode</span>';
} else {
  invertBtn.innerHTML = '<span class="material-symbols-outlined">light_mode</span>';
}

// Apply explicitly supplied colors over defaults
if (customBg) {
  document.body.style.backgroundColor = customBg;
  textbox.style.backgroundColor = customBg;

  document.querySelectorAll('#buttons div div').forEach(function(btn) {
    btn.style.borderColor = customBg;
  });

  if (counter) {
    counter.style.backgroundColor = customBg;
    counter.style.borderImage = `linear-gradient(to right, ${customFg || '#0f0'}, ${customBg}) 1`;
  }
}
if (customFg) {
  textbox.style.color = customFg;

  if (counter) {
    counter.style.color = customFg;
    counter.style.borderImage = `linear-gradient(to right, ${customFg}, ${customBg || '#000'}) 1`;
  }
}

const settingsDiv = document.getElementById('settings');
const fileDiv     = document.getElementById('file');
const sizeDiv     = document.getElementById('size');
const otherDiv    = document.getElementById('other');
const paddingDiv  = document.getElementById('padding');
const spacingDiv  = document.getElementById('spacing');
const extraDiv    = document.getElementById('extra');

function setExpandedState(expanded, animate) {
  if (animate === undefined) animate = true;

  if (!animate) {
    settingsDiv.style.transition = 'none';
    sizeDiv.style.transition = 'none';
    otherDiv.style.transition = 'none';
    paddingDiv.style.transition = 'none';
    spacingDiv.style.transition = 'none';
    buttons.style.transition = 'none';
    leftElements.forEach(function(el) {
      el.style.transition = 'none';
    });
  }

  if (expanded) {
    settingsDiv.style.top = '0px';
    fileDiv.style.top = '30px';
    sizeDiv.style.top = '60px';
    otherDiv.style.top = '90px';
    paddingDiv.style.top = '120px';
    spacingDiv.style.top = '150px';
    extraDiv.style.top = '180px';
    expandBtn.classList.add('active');
    expandBtn.innerHTML = '<span class="material-symbols-outlined">close</span>';
    leftElements.forEach(function(el) {
      el.style.left = '0px';
    });
  } else {
    settingsDiv.style.top = '0px';
    fileDiv.style.top = '0px';
    sizeDiv.style.top = '0px';
    otherDiv.style.top = '0px';
    paddingDiv.style.top = '0px';
    spacingDiv.style.top = '0px';
    extraDiv.style.top = '0px';
    expandBtn.classList.remove('active');
    expandBtn.innerHTML = '<span class="material-symbols-outlined">settings</span>';
    leftElements.forEach(function(el) {
      el.style.left = '31px';
    });
  }

  if (!animate) {
    void buttons.offsetHeight;
    buttons.style.transition = '';

    void settingsDiv.offsetHeight;
    void sizeDiv.offsetHeight;
    void otherDiv.offsetHeight;
    void paddingDiv.offsetHeight;
    void spacingDiv.offsetHeight;

    settingsDiv.style.transition = '';
    sizeDiv.style.transition = '';
    otherDiv.style.transition = '';
    paddingDiv.style.transition = '';
    spacingDiv.style.transition = '';

    leftElements.forEach(function(el) {
      el.style.transition = '';
    });
  }
}

setExpandedState(isExpanded, false);

function updateStyle(type, delta) {
  if (type === 'size') {
    fontSize = Math.max(1, fontSize + delta);
    textbox.style.fontSize = fontSize + 'pt';
    localStorage.setItem('notes_fontsize', fontSize.toString());
  } else if (type === 'padding') {
    padding = Math.max(0, padding + delta);
    textbox.style.padding = padding + 'px';
    localStorage.setItem('notes_padding', padding.toString());
  } else if (type === 'spacing') {
    spacing = Math.max(0, spacing + delta);
    textbox.style.lineHeight = spacing + 'pt';
    localStorage.setItem('notes_spacing', spacing.toString());
  }
}

expandBtn.addEventListener('click', function() {
  isExpanded = !isExpanded;
  localStorage.setItem('notes_expanded', isExpanded.toString());
  setExpandedState(isExpanded, true);
});

invertBtn.addEventListener('click', function() {
  if (themeLocked) return;
  document.body.classList.toggle('active-invert');
  invertBtn.classList.toggle('active');

  isInverted = document.body.classList.contains('active-invert');
  localStorage.setItem('notes_inverted', isInverted.toString());
  invertBtn.innerHTML = isInverted
    ? '<span class="material-symbols-outlined">dark_mode</span>'
    : '<span class="material-symbols-outlined">light_mode</span>';

  syncCounterAlignment();
});

alignBtn.addEventListener('click', function() {
  alignIndex = (alignIndex + 1) % alignments.length;
  textbox.style.textAlign = alignments[alignIndex];
  alignBtn.innerHTML = '<span class="material-symbols-outlined">' + alignIcons[alignIndex] + '</span>';
  localStorage.setItem('notes_alignIndex', alignIndex.toString());
  syncCounterAlignment();
});

fontBtn.addEventListener('click', function() {
  if (customFontName) return;
  fontIndex = (fontIndex + 1) % fonts.length;
  textbox.style.fontFamily = fonts[fontIndex];
  if (counter) {
    counter.style.fontFamily = fonts[fontIndex];
  }
  localStorage.setItem('notes_fontIndex', fontIndex.toString());
});

document.getElementById('size-p').addEventListener('click', function() {
  updateStyle('size', 1);
  updateStyle('spacing', 1);
});

document.getElementById('size-m').addEventListener('click', function() {
  updateStyle('size', -1);
  updateStyle('spacing', -1);
});

document.getElementById('padding-p').addEventListener('click', function() {
  updateStyle('padding', 5);
});

document.getElementById('padding-m').addEventListener('click', function() {
  updateStyle('padding', -5);
});

document.getElementById('more-height').addEventListener('click', function() {
  updateStyle('spacing', 1);
});

document.getElementById('less-height').addEventListener('click', function() {
  updateStyle('spacing', -1);
});

// --- Merged fcnp functionality ---

const charCount = document.getElementById('char-count');
const wordCount = document.getElementById('word-count');
const lineCount = document.getElementById('line-count');

// Hidden file input created dynamically since #FileInput is not in index.html
const hiddenInput = document.createElement('input');
hiddenInput.type = 'file';
hiddenInput.accept = '.txt,text/*';
hiddenInput.style.display = 'none';
document.body.appendChild(hiddenInput);

// Date Variables for autofilled save filename: notes-<MonDD>.txt
const dateToday = new Date();
const dateFormatterS = new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit' });
const datePartsS = dateFormatterS.formatToParts(dateToday);
const dateMonthS = datePartsS.find(p => p.type === 'month').value;
const dateDayS = datePartsS.find(p => p.type === 'day').value;
const todayDateS = `${dateMonthS}${dateDayS}`;

// Character, Word, and Line Counter (line-number backdrop syncing omitted)
function updateCounters() {
  const raw = textbox.value;
  const trimmed = raw.trim();
  const words = trimmed === '' ? 0 : trimmed.split(/\s+/).length;
  const hardLines = raw === '' ? 0 : raw.split(/\r\n|\r|\n/).length;

  charCount.textContent = raw.length;
  wordCount.textContent = words;
  lineCount.textContent = hardLines;
}

textbox.addEventListener('input', function() {
  localStorage.setItem('notes_content', textbox.value);
  updateCounters();
});

// QR Code Generation (expects qrcode.js QRCode constructor)
const qrContainer = document.getElementById('qrcode');
let qr = null;
let currentCorrectLevel = null;

function closeQR() {
  qrContainer.classList.remove('active');
  textbox.focus();
}

qrContainer.addEventListener('click', closeQR);
if (qrBtn) {
  qrBtn.addEventListener('click', generateQR);
}

const MAX_QR_CHAR_LIMIT = 2930;
const HIGH_RECOVERY_LIMIT = 535;

function generateQR() {
  if (typeof QRCode === 'undefined') {
    alert('QR library is not loaded yet.');
    return;
  }

  const text = textbox.value;

  if (!text || text.trim() === '') {
    alert('Cannot generate a QR code for empty text.\nPlease enter some text first.');
    return;
  }

  if (text.length > MAX_QR_CHAR_LIMIT) {
    alert(`Cannot create a QR code for text longer than about ${MAX_QR_CHAR_LIMIT.toLocaleString()}* characters.\nIf you cannot shorten it, please use a service like decimen.app\n\n*QR code exact maximum character limit is dependent upon contents.`);
    return;
  }

  const targetLevel = (text.length > HIGH_RECOVERY_LIMIT)
    ? QRCode.CorrectLevel.L
    : QRCode.CorrectLevel.H;

  if (!qr || currentCorrectLevel !== targetLevel) {
    qrContainer.innerHTML = '';
    qr = new QRCode(qrContainer, {
      width: 256,
      height: 256,
      correctLevel: targetLevel
    });
    currentCorrectLevel = targetLevel;
  }

  try {
    qr.clear();
    qr.makeCode(text);
    qrContainer.classList.add('active');
  } catch (err) {
    alert('The text is slightly too long to encode into a single QR code.\nIf you cannot shorten it, please use a service like decimen.app');
    console.error('QR Generation Error:', err);
  }
}

// Find & Replace DOM Elements
const frOverlay = document.getElementById('find-replace-overlay');
const frBox = document.getElementById('find-replace-box');
const findInput = document.getElementById('find-input');
const replaceInput = document.getElementById('replace-input');
const frCount = document.getElementById('fr-count');
const frCancelBtn = document.getElementById('fr-cancel-btn');
const frReplaceBtn = document.getElementById('fr-replace-btn');

function showFindReplace() {
  const start = textbox.selectionStart;
  const end = textbox.selectionEnd;
  const selectedText = textbox.value.substring(start, end);

  if (selectedText.length > 0) {
    findInput.value = selectedText;
    replaceInput.value = '';
    updateInstanceCount();
    frOverlay.style.display = 'flex';
    replaceInput.focus();
  } else {
    findInput.value = '';
    replaceInput.value = '';
    updateInstanceCount();
    frOverlay.style.display = 'flex';
    findInput.focus();
  }
}

function closeFindReplace() {
  frOverlay.style.display = 'none';
  textbox.focus();
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function updateInstanceCount() {
  const query = findInput.value;
  if (!query) {
    frCount.textContent = '0 Instances will be replaced\nThis operation cannot be undone';
    return;
  }

  const regex = new RegExp(escapeRegExp(query), 'g');
  const matches = textbox.value.match(regex);
  const count = matches ? matches.length : 0;

  frCount.textContent = `${count} ${count === 1 ? 'Instance' : 'Instances'} will be replaced\nThis operation cannot be undone`;
}

function performReplaceAll() {
  const query = findInput.value;
  if (!query) {
    closeFindReplace();
    return;
  }

  const regex = new RegExp(escapeRegExp(query), 'g');
  textbox.value = textbox.value.replace(regex, replaceInput.value);
  localStorage.setItem('notes_content', textbox.value);
  updateCounters();
  closeFindReplace();
}

findInput.addEventListener('input', updateInstanceCount);
frCancelBtn.addEventListener('click', closeFindReplace);
frReplaceBtn.addEventListener('click', performReplaceAll);

frOverlay.addEventListener('click', (event) => {
  if (!frBox.contains(event.target)) {
    closeFindReplace();
  }
});

// Save & Load File Handlers
function saveFile() {
  const blob = new Blob([textbox.value], { type: 'text/plain' });
  const fileUrl = URL.createObjectURL(blob);

  const downloadLink = document.createElement('a');
  downloadLink.href = fileUrl;
  downloadLink.download = 'notes-' + todayDateS + '.txt';
  downloadLink.style.display = 'none';

  document.body.appendChild(downloadLink);
  downloadLink.click();
  document.body.removeChild(downloadLink);

  URL.revokeObjectURL(fileUrl);
  textbox.focus();
}

if (saveBtn) {
  saveBtn.addEventListener('click', saveFile);
}

if (openBtn) {
  openBtn.addEventListener('click', () => hiddenInput.click());
}

hiddenInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  if (textbox.value.trim() !== '') {
    const userConfirmed = window.confirm('Any text on the page will be lost.\nProceed anyways?');
    if (!userConfirmed) {
      hiddenInput.value = '';
      return;
    }
  }

  const reader = new FileReader();
  reader.onload = function(event) {
    textbox.value = event.target.result;
    localStorage.setItem('notes_content', textbox.value);
    updateCounters();
    textbox.focus();
  };
  reader.readAsText(file);

  hiddenInput.value = '';
});

// Text-to-Speech Handler
function speak() {
  const btnLabelEl = ttsBtn ? ttsBtn.querySelector('.tts-label') : null;

  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    if (btnLabelEl) btnLabelEl.textContent = 'Generate Speech';
  } else {
    const text = textbox.value.trim();

    if (text !== '') {
      const utterance = new SpeechSynthesisUtterance(text);

      utterance.onend = () => {
        if (btnLabelEl) btnLabelEl.textContent = 'Generate Speech';
      };

      utterance.onerror = () => {
        if (btnLabelEl) btnLabelEl.textContent = 'Generate Speech';
      };

      if (btnLabelEl) btnLabelEl.textContent = 'Stop Speech';
      window.speechSynthesis.speak(utterance);
    }
  }
}

if (ttsBtn) {
  ttsBtn.addEventListener('click', speak);
}

// Text Editing Helpers
function insertTextAtCursor(targetTextarea, text) {
  targetTextarea.focus();
  if (!document.execCommand('insertText', false, text)) {
    targetTextarea.setRangeText(text, targetTextarea.selectionStart, targetTextarea.selectionEnd, 'end');
    targetTextarea.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

function wrapSelection(targetTextarea, prefix, suffix) {
  targetTextarea.focus();

  const start = targetTextarea.selectionStart;
  const end = targetTextarea.selectionEnd;
  const selectedText = targetTextarea.value.substring(start, end);
  const replacement = prefix + selectedText + suffix;

  if (!document.execCommand('insertText', false, replacement)) {
    targetTextarea.setRangeText(replacement, start, end, 'end');
    targetTextarea.dispatchEvent(new Event('input', { bubbles: true }));
  }

  if (selectedText.length > 0) {
    const newCursorPosition = start + replacement.length;
    targetTextarea.setSelectionRange(newCursorPosition, newCursorPosition);
  } else {
    const insidePosition = start + prefix.length;
    targetTextarea.setSelectionRange(insidePosition, insidePosition);
  }
}

function changeSelectionCase(targetTextarea, targetCase) {
  targetTextarea.focus();
  const start = targetTextarea.selectionStart;
  const end = targetTextarea.selectionEnd;
  const selectedText = targetTextarea.value.substring(start, end);

  if (selectedText.length === 0) return;

  let replacement = '';
  if (targetCase === 'upper') {
    replacement = selectedText.toUpperCase();
  } else if (targetCase === 'lower') {
    replacement = selectedText.toLowerCase();
  } else if (targetCase === 'sentence') {
    const lowerBase = selectedText.toLowerCase();
    replacement = lowerBase.replace(/(?:^|[.!?]\s+)([a-z])/g, (match) => {
      return match.toUpperCase();
    });
  } else if (targetCase === 'title') {
    replacement = selectedText.replace(/\w\S*/g, (txt) => {
      return txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase();
    });
  }

  if (!document.execCommand('insertText', false, replacement)) {
    targetTextarea.setRangeText(replacement, start, end, 'end');
    targetTextarea.dispatchEvent(new Event('input', { bubbles: true }));
  }

  targetTextarea.setSelectionRange(start, start + replacement.length);
}

// Unified Global Keydown Listener
document.addEventListener('keydown', (e) => {
  const isMac = /Mac|iPod|iPhone|iPad/i.test(navigator.userAgent || navigator.platform);
  const isControlKey = isMac ? e.metaKey : e.ctrlKey;
  const key = e.key.toLowerCase();

  if (qrContainer.classList.contains('active')) {
    if (!['Control', 'Alt', 'Shift', 'Meta'].includes(e.key)) {
      closeQR();
      return;
    }
  }

  // 1. ESCAPE KEY HANDLER
  if (e.key === 'Escape') {
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
      const btnLabelEl = ttsBtn ? ttsBtn.querySelector('.tts-label') : null;
      if (btnLabelEl) btnLabelEl.textContent = 'Generate Speech';
      return;
    }

    if (qrContainer.classList.contains('active')) {
      closeQR();
    } else if (frOverlay.style.display === 'flex') {
      closeFindReplace();
    }
    return;
  }

  // 2a. ENTER KEY INSIDE FIND & REPLACE MODAL
  if (e.key === 'Enter' && frOverlay.style.display === 'flex') {
    e.preventDefault();
    performReplaceAll();
    return;
  }

  // 2b. TAB KEY INSIDE FIND & REPLACE MODAL
  if (e.key === 'Tab' && frOverlay.style.display === 'flex') {
    e.preventDefault();
    if (document.activeElement === findInput) {
      replaceInput.focus();
    } else {
      findInput.focus();
    }
    return;
  }

  // 3. SHORTCUT COMMANDS
  if (e.key === 'Tab' && document.activeElement === textbox) {
    e.preventDefault();
    insertTextAtCursor(textbox, '    ');
    return;
  } else if (isControlKey && e.altKey && e.code === 'KeyS') {
    e.preventDefault();
    saveFile();
  } else if (isControlKey && !e.altKey && key === 's') {
    e.preventDefault();
    wrapSelection(textbox, '<s>', '</s>');
  } else if (isControlKey && key === 'p') {
    e.preventDefault();
    wrapSelection(textbox, '<p>', '</p>');
  } else if (isControlKey && key === 'o') {
    e.preventDefault();
    hiddenInput.click();
  } else if (isControlKey && e.key === 'Enter') {
    e.preventDefault();
    insertTextAtCursor(textbox, '<br>');
  } else if (isControlKey && key === 'b') {
    e.preventDefault();
    wrapSelection(textbox, '<b>', '</b>');
  } else if (isControlKey && key === 'u') {
    e.preventDefault();
    wrapSelection(textbox, '<u>', '</u>');
  } else if (isControlKey && key === 'i') {
    e.preventDefault();
    wrapSelection(textbox, '<i>', '</i>');
  } else if (isControlKey && key === 'l') {
    e.preventDefault();
    wrapSelection(textbox, '<li>', '</li>');
  } else if (isControlKey && key === '1') {
    e.preventDefault();
    wrapSelection(textbox, '<h1>', '</h1>');
  } else if (isControlKey && key === '2') {
    e.preventDefault();
    wrapSelection(textbox, '<h2>', '</h2>');
  } else if (isControlKey && key === '3') {
    e.preventDefault();
    wrapSelection(textbox, '<h3>', '</h3>');
  } else if (isControlKey && key === '4') {
    e.preventDefault();
    wrapSelection(textbox, '<h4>', '</h4>');
  } else if (isControlKey && key === '5') {
    e.preventDefault();
    wrapSelection(textbox, '<h5>', '</h5>');
  } else if (isControlKey && key === '6') {
    e.preventDefault();
    wrapSelection(textbox, '<h6>', '</h6>');
  } else if (isControlKey && key === 'h') {
    e.preventDefault();
    showFindReplace();
  } else if (isControlKey && e.altKey && e.code === 'KeyK') {
    e.preventDefault();

    let textToInsert = 'target="_blank"';
    const start = textbox.selectionStart;

    const charBefore = textbox.value.slice(start - 1, start);
    const charAfter = textbox.value.slice(start, start + 1);

    if (charBefore && charBefore !== ' ' && charBefore !== '\n') {
      textToInsert = ' ' + textToInsert;
    }

    if (charAfter && charAfter !== ' ' && charAfter !== '\n' && charAfter !== '>') {
      textToInsert = textToInsert + ' ';
    }

    insertTextAtCursor(textbox, textToInsert);
  } else if (isControlKey && key === 'q') {
    e.preventDefault();
    generateQR();
  } else if (isControlKey && key === 'k') {
    e.preventDefault();
    const insertLink = prompt('Enter URL to link to selected text:', '');
    if (insertLink === null) {
      console.log('Linking Cancelled');
    } else if (insertLink.trim() === '') {
      wrapSelection(textbox, '<a href="#">', '</a>');
    } else {
      wrapSelection(textbox, '<a href="' + insertLink.trim() + '">', '</a>');
    }
  } else if (isControlKey && e.altKey) {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      changeSelectionCase(textbox, 'upper');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      changeSelectionCase(textbox, 'lower');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      changeSelectionCase(textbox, 'sentence');
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      changeSelectionCase(textbox, 'title');
    }
  }
});

// Curly-brace symbol & HTML entity auto-replacer
(() => {
  const symbolMap = {
    '{0/3}': '↉',
    '{1/2}': '½',
    '{1/3}': '⅓',
    '{1/4}': '¼',
    '{1/5}': '⅕',
    '{1/6}': '⅙',
    '{1/7}': '⅐',
    '{1/8}': '⅛',
    '{1/9}': '⅑',
    '{1/10}': '⅒',
    '{2/3}': '⅔',
    '{2/5}': '⅖',
    '{3/4}': '¾',
    '{3/5}': '⅗',
    '{3/8}': '⅜',
    '{4/5}': '⅘',
    '{5/6}': '⅚',
    '{5/8}': '⅝',
    '{7/8}': '⅞',
    '{c}': '¢',
    '{cent}': '¢',
    '{pound}': '£',
    '{gbp}': '£',
    '{L}': '£',
    '{yen}': '¥',
    '{jpy}': '¥',
    '{Y}': '¥',
    '{euro}': '€',
    '{E}': '€',
    '{copy}': '©',
    '{reg}': '®',
    '{tm}': '™',
    '{trade}': '™',
    '{+-}': '±',
    '{>=}': '≥',
    '{<=}': '≤',
    '{~~}': '≈',
    '{aprox}': '≈',
    '{/=}': '≠',
    '{deg}': '°',
    '{^o}': '°',
    '{^0}': 'º',
    '{^1}': '¹',
    '{^2}': '²',
    '{^3}': '³',
    '{<<}': '«',
    '{laquo}': '«',
    '{>>}': '»',
    '{raquo}': '»',
    '{THORN}': 'Þ',
    '{thorn}': 'þ',
    '{ae}': 'æ',
    '{AE}': 'Æ',
    '{<-}': '←',
    '{<--}': '←',
    '{left}': '←',
    '{up}': '↑',
    '{->}': '→',
    '{-->}': '→',
    '{right}': '→',
    '{down}': '↓',
    '{<->}': '↔',
    '{<-->}': '↔',
    '{<|>}': '↕',
    '{<\\}': '↖',
    '{/>}': '↗',
    '{\\>}': '↘',
    '{</}': '↙',
    '{check}': '✓',
    '{checkbold}': '✔',
    '{boldcheck}': '✔',
    '{checkbox}': '☑',
    '{checkboxempty}': '☐',
    '{emptycheckbox}': '☐',
    '{x}': '✗',
    '{times}': '×',
    '{bull}': '•',
    '{bullet}': '•',
    '{peen}': '𓂸',
    '{pee}': '𓂺 '
  };

  const braceRegex = /\{[^{}]+\}/g;
  const domParser = new DOMParser();

  function decodeHtmlEntity(entity) {
    try {
      const doc = domParser.parseFromString(entity, 'text/html');
      return doc.documentElement.textContent || entity;
    } catch {
      return entity;
    }
  }

  document.addEventListener('input', (event) => {
    const target = event.target;

    if (
      !(target instanceof HTMLElement) ||
      (target.tagName !== 'INPUT' && target.tagName !== 'TEXTAREA')
    ) {
      return;
    }

    const originalText = target.value;

    const updatedText = originalText.replace(braceRegex, (match) => {
      if (symbolMap.hasOwnProperty(match)) {
        return symbolMap[match];
      }

      if (match.startsWith('{&') && match.endsWith(';}')) {
        const entity = match.slice(1, -1);
        const decoded = decodeHtmlEntity(entity);

        if (decoded !== entity && decoded !== '') {
          return decoded;
        }
      }

      return match;
    });

    if (originalText !== updatedText) {
      const start = target.selectionStart;
      const diff = originalText.length - updatedText.length;
      target.value = updatedText;
      target.setSelectionRange(start - diff, start - diff);
      if (target === textbox) {
        localStorage.setItem('notes_content', textbox.value);
        updateCounters();
      }
    }
  });
})();

function getCounterColors() {
  const isLight = document.body.classList.contains('active-invert');
  const defaultFg = isLight ? '#000' : '#fff';
  const defaultBg = isLight ? '#fff' : '#000';

  return {
    fg: customFg || defaultFg,
    bg: customBg || defaultBg
  };
}

function getCounterGradient(alignment, fg, bg) {
  switch (alignment) {
    case 'center':
      return `linear-gradient(to right, ${bg}, ${fg}, ${bg}) 1`;
    case 'right':
      return `linear-gradient(to right, ${bg}, ${fg}) 1`;
    case 'justify':
      return `linear-gradient(to right, ${fg}, ${fg}) 1`;
    case 'left':
    default:
      return `linear-gradient(to right, ${fg}, ${bg}) 1`;
  }
}

function syncCounterAlignment() {
  if (!counter) return;
  const currentAlign = alignments[alignIndex];
  const { fg, bg } = getCounterColors();

  counter.style.textAlign = currentAlign;
  counter.style.borderImage = getCounterGradient(currentAlign, fg, bg);
}

function syncTextareaBottomClearance() {
  if (!textbox || !counter) return;
  const counterHeight = counter.offsetHeight;
  textbox.style.height = `calc(100% - ${counterHeight}px)`;
}

if (textbox && counter) {
  syncTextareaBottomClearance();
  syncCounterAlignment();
  
  if (typeof ResizeObserver !== 'undefined') {
    const counterResizeObserver = new ResizeObserver(() => {
      syncTextareaBottomClearance();
    });
    counterResizeObserver.observe(counter);
  }
}

function syncCounterToKeyboard() {
  const vv = window.visualViewport;
  if (!counter || !vv) return;

  const bottomOffset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
  counter.style.transform = `translateY(${-bottomOffset}px)`;

  if (textbox) {
    if (bottomOffset > 0) {
      const counterHeight = counter.offsetHeight || 0;
      const visibleHeight = Math.max(80, vv.height - counterHeight);
      textbox.style.height = `${visibleHeight}px`;
    } else {
      syncTextareaBottomClearance();
    }
  }
}

if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', syncCounterToKeyboard, { passive: true });
  window.visualViewport.addEventListener('scroll', syncCounterToKeyboard, { passive: true });
}
window.addEventListener('resize', syncCounterToKeyboard, { passive: true });
syncCounterToKeyboard();

// Initialize counters on page load
updateCounters();
