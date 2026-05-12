/**
 * Page Scanner — Injects JS into WebView to extract form fields
 */

/** Script injected into WebView to scan page content */
export const pageContentScript = `
  (function() {
    try {
      var fields = [];
      document.querySelectorAll('input, select, textarea').forEach(function(el) {
        var lbl = '';
        if (el.id) {
          var labelEl = document.querySelector('label[for="' + el.id + '"]');
          if (labelEl) lbl = labelEl.innerText;
        }
        if (!lbl) lbl = el.placeholder || el.name || el.id || '';
        fields.push({
          type: el.tagName.toLowerCase(),
          inputType: el.type || '',
          label: lbl.trim(),
          name: el.name || '',
          id: el.id || '',
          required: el.required || false,
          value: el.value || ''
        });
      });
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
  document.querySelectorAll('.namma-highlight').forEach(function(el) {
    el.style.border = '';
    el.style.boxShadow = '';
    el.classList.remove('namma-highlight');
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
