/**
 * Page Scanner — Injects JS into WebView to extract form fields
 * Enhanced: extracts dropdown options, radio groups, checkboxes, and field ordering.
 */

/** Script injected into WebView to scan page content */
export const pageContentScript = `
  (function() {
    try {
      var fields = [];
      var position = 0;

      // Text inputs, textareas
      document.querySelectorAll('input, textarea').forEach(function(el) {
        if (el.type === 'hidden' || el.type === 'submit' || el.type === 'button') return;

        var lbl = '';
        if (el.id) {
          var labelEl = document.querySelector('label[for="' + el.id + '"]');
          if (labelEl) lbl = labelEl.innerText;
        }
        if (!lbl && el.closest) {
          var parentLabel = el.closest('label');
          if (parentLabel) lbl = parentLabel.innerText;
        }
        if (!lbl) lbl = el.placeholder || el.name || el.id || '';

        fields.push({
          type: el.tagName.toLowerCase(),
          inputType: el.type || '',
          label: lbl.trim().substring(0, 100),
          name: el.name || '',
          id: el.id || '',
          required: el.required || el.getAttribute('aria-required') === 'true',
          value: el.value || '',
          position: position++,
          dropdownOptions: []
        });
      });

      // Select dropdowns — extract options
      document.querySelectorAll('select').forEach(function(el) {
        var lbl = '';
        if (el.id) {
          var labelEl = document.querySelector('label[for="' + el.id + '"]');
          if (labelEl) lbl = labelEl.innerText;
        }
        if (!lbl) lbl = el.name || el.id || '';

        var options = [];
        for (var i = 0; i < el.options.length; i++) {
          var opt = el.options[i];
          if (opt.value && opt.value !== '' && opt.value !== '--select--' && opt.value !== 'select') {
            options.push(opt.text.trim());
          }
        }

        fields.push({
          type: 'select',
          inputType: '',
          label: lbl.trim().substring(0, 100),
          name: el.name || '',
          id: el.id || '',
          required: el.required || el.getAttribute('aria-required') === 'true',
          value: el.value || '',
          position: position++,
          dropdownOptions: options.slice(0, 30)
        });
      });

      // Sort by DOM position
      fields.sort(function(a, b) { return a.position - b.position; });

      var pageTitle = document.title || '';
      var bodyText = (document.body.innerText || '').substring(0, 2000);
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'PAGE_CONTENT',
        fields: fields,
        pageTitle: pageTitle,
        bodyText: bodyText
      }));
    } catch(e) {
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'PAGE_CONTENT',
        fields: [],
        pageTitle: document.title || '',
        bodyText: '',
        error: e.message
      }));
    }
  })();
  true;
`;

/** Script to clear all field highlights */
export const clearHighlightsScript = `
  document.querySelectorAll('.namma-highlight, .namma-filled, .namma-pending, .namma-current').forEach(function(el) {
    el.style.border = '';
    el.style.boxShadow = '';
    el.style.backgroundColor = '';
    el.classList.remove('namma-highlight', 'namma-filled', 'namma-pending', 'namma-current');
  });
  true;
`;

export interface PageField {
  type: string;
  inputType: string;
  label: string;
  name: string;
  id: string;
  required: boolean;
  value: string;
  position?: number;
  dropdownOptions?: string[];
}

export interface PageContent {
  fields: PageField[];
  pageTitle: string;
  bodyText: string;
}

export const EMPTY_PAGE: PageContent = {
  fields: [],
  pageTitle: "",
  bodyText: "",
};
