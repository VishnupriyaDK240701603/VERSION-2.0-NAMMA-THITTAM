/**
 * Field Highlighter — Highlights form fields in WebView
 * Uses amber #FF8F00 to match app secondary color.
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

/**
 * Inject JS to highlight a field in the WebView.
 */
export function highlightField(
  field: PageField,
  webViewRef: RefObject<WebView | null>
): void {
  const selector = field.id
    ? `document.getElementById('${field.id}')`
    : `document.querySelector('[name="${field.name}"]')`;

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
