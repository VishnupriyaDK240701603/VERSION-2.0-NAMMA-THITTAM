/**
 * Field Highlighter — Visual feedback for form fields in WebView
 * Green = auto-filled, Amber = needs user input, Blue = current field
 */

import type { RefObject } from "react";
import type WebView from "react-native-webview";
import type { PageField } from "./pageScanner";

/**
 * Detect if bot response mentions a specific form field.
 */
export function detectFieldMention(
  botResponse: string,
  pageFields: PageField[]
): PageField | null {
  const lower = botResponse.toLowerCase();
  for (const field of pageFields) {
    if (!field.label && !field.name) continue;
    if (
      (field.label && lower.includes(field.label.toLowerCase())) ||
      (field.name && lower.includes(field.name.toLowerCase()))
    ) {
      return field;
    }
  }
  return null;
}

function getSelector(field: PageField): string {
  return field.id
    ? `document.getElementById('${field.id}')`
    : `document.querySelector('[name="${field.name}"]')`;
}

/**
 * Highlight a single field in the WebView (amber — legacy support).
 */
export function highlightField(
  field: PageField,
  webViewRef: RefObject<WebView | null>
): void {
  const selector = getSelector(field);
  const script = `
    (function() {
      document.querySelectorAll('.namma-highlight').forEach(function(el) {
        el.style.border = '';
        el.style.boxShadow = '';
        el.classList.remove('namma-highlight');
      });
      var field = ${selector};
      if (field) {
        field.style.border = '3px solid #FF8F00';
        field.style.borderRadius = '4px';
        field.style.boxShadow = '0 0 8px rgba(255,143,0,0.6)';
        field.classList.add('namma-highlight');
        field.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    })();
    true;
  `;
  webViewRef.current?.injectJavaScript(script);
}

/**
 * Highlight filled fields green.
 */
export function highlightFilledFields(
  fields: PageField[],
  webViewRef: RefObject<WebView | null>
): void {
  const script = fields.map((f) => {
    const sel = getSelector(f);
    return `var el=${sel};if(el){el.style.border='2px solid #4CAF50';el.style.backgroundColor='#f0fff0';el.classList.add('namma-filled');}`;
  }).join("");
  webViewRef.current?.injectJavaScript(`(function(){${script}})();true;`);
}

/**
 * Highlight pending fields amber.
 */
export function highlightPendingFields(
  fields: PageField[],
  webViewRef: RefObject<WebView | null>
): void {
  const script = fields.map((f) => {
    const sel = getSelector(f);
    return `var el=${sel};if(el){el.style.border='2px solid #FF8F00';el.style.backgroundColor='#fff8e1';el.classList.add('namma-pending');}`;
  }).join("");
  webViewRef.current?.injectJavaScript(`(function(){${script}})();true;`);
}

/**
 * Highlight current field with pulsing blue.
 */
export function highlightCurrentField(
  field: PageField,
  webViewRef: RefObject<WebView | null>
): void {
  const selector = getSelector(field);
  const script = `
    (function() {
      document.querySelectorAll('.namma-current').forEach(function(el) {
        el.style.border = '';
        el.style.boxShadow = '';
        el.classList.remove('namma-current');
      });
      var field = ${selector};
      if (field) {
        field.style.border = '3px solid #1976D2';
        field.style.boxShadow = '0 0 12px rgba(25,118,210,0.5)';
        field.classList.add('namma-current');
        field.scrollIntoView({ behavior: 'smooth', block: 'center' });
        field.focus();
      }
    })();
    true;
  `;
  webViewRef.current?.injectJavaScript(script);
}
