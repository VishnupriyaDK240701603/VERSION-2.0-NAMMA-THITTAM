/**
 * Auto-Fill Scripts — WebView JavaScript injection for form filling
 *
 * Generates JS code to inject into WebView that fills form fields,
 * selects dropdown options, checks radio/checkboxes, and triggers
 * proper change events so form validation recognizes the values.
 */

import type { FieldMapping } from "./autoFillEngine";

/**
 * Build JS to dispatch proper events after setting a value.
 * Government portals use various frameworks — trigger all common events.
 */
function eventDispatchJS(selector: string): string {
  return `
    var el = ${selector};
    if (el) {
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      el.dispatchEvent(new Event('blur', { bubbles: true }));
      // React synthetic events
      var nativeInputValueSetter = Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype, 'value'
      );
      if (nativeInputValueSetter && nativeInputValueSetter.set) {
        nativeInputValueSetter.set.call(el, el.value);
      }
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
  `;
}

function getSelector(fieldId: string, fieldName: string): string {
  if (fieldId) return `document.getElementById('${escapeJS(fieldId)}')`;
  if (fieldName) return `document.querySelector('[name="${escapeJS(fieldName)}"]')`;
  return "null";
}

function escapeJS(s: string): string {
  return s.replace(/'/g, "\\'").replace(/"/g, '\\"');
}

/**
 * Build JS to fill a text/number input field.
 */
export function buildFillTextScript(fieldId: string, fieldName: string, value: string): string {
  const selector = getSelector(fieldId, fieldName);
  return `
    (function() {
      var el = ${selector};
      if (el) {
        el.focus();
        el.value = '${escapeJS(value)}';
        ${eventDispatchJS(selector)}
        el.style.border = '2px solid #4CAF50';
        el.style.backgroundColor = '#f0fff0';
      }
    })();
    true;
  `;
}

/**
 * Build JS to select a dropdown option by value or text match.
 */
export function buildSelectDropdownScript(fieldId: string, fieldName: string, value: string): string {
  const selector = getSelector(fieldId, fieldName);
  const valueLower = value.toLowerCase();
  return `
    (function() {
      var el = ${selector};
      if (!el || el.tagName !== 'SELECT') return;
      var options = el.options;
      var matched = false;

      // Try exact value match
      for (var i = 0; i < options.length; i++) {
        if (options[i].value.toLowerCase() === '${escapeJS(valueLower)}') {
          el.selectedIndex = i;
          matched = true;
          break;
        }
      }

      // Try text match
      if (!matched) {
        for (var i = 0; i < options.length; i++) {
          if (options[i].text.toLowerCase().includes('${escapeJS(valueLower)}')) {
            el.selectedIndex = i;
            matched = true;
            break;
          }
        }
      }

      if (matched) {
        ${eventDispatchJS(selector)}
        el.style.border = '2px solid #4CAF50';
        el.style.backgroundColor = '#f0fff0';
      }
    })();
    true;
  `;
}

/**
 * Build JS to check a radio button or checkbox.
 */
export function buildCheckRadioScript(fieldId: string, fieldName: string, value: string): string {
  const valueLower = value.toLowerCase();
  // For radio groups, find by name and value
  return `
    (function() {
      var radios = document.querySelectorAll('input[name="${escapeJS(fieldName)}"]');
      for (var i = 0; i < radios.length; i++) {
        if (radios[i].value.toLowerCase() === '${escapeJS(valueLower)}' ||
            radios[i].value.toLowerCase().includes('${escapeJS(valueLower)}')) {
          radios[i].checked = true;
          radios[i].dispatchEvent(new Event('change', { bubbles: true }));
          radios[i].dispatchEvent(new Event('click', { bubbles: true }));
          radios[i].style.outline = '2px solid #4CAF50';
          break;
        }
      }
    })();
    true;
  `;
}

/**
 * Build JS to fill all mapped fields at once.
 */
export function buildFillAllScript(mappings: FieldMapping[]): string {
  const fillable = mappings.filter(
    (m) => m.value !== null && m.status !== "skipped" && m.confidence !== "unknown"
  );

  if (fillable.length === 0) return "true;";

  const scripts = fillable.map((m) => {
    if (m.fieldType === "select") {
      return buildSelectDropdownScript(m.fieldId, m.fieldName, m.value!);
    }
    if (m.fieldType === "radio" || m.fieldType === "checkbox") {
      return buildCheckRadioScript(m.fieldId, m.fieldName, m.value!);
    }
    return buildFillTextScript(m.fieldId, m.fieldName, m.value!);
  });

  return scripts.join("\n");
}

/**
 * Build JS to highlight all filled fields green and pending fields amber.
 */
export function buildHighlightResultScript(mappings: FieldMapping[]): string {
  const filled = mappings.filter((m) => m.status === "filled");
  const pending = mappings.filter((m) => m.status === "pending_user");

  const filledSelectors = filled.map((m) => getSelector(m.fieldId, m.fieldName)).filter(Boolean);
  const pendingSelectors = pending.map((m) => getSelector(m.fieldId, m.fieldName)).filter(Boolean);

  return `
    (function() {
      // Green for filled
      ${filledSelectors.map((sel) => `
        var el = ${sel};
        if (el) {
          el.style.border = '2px solid #4CAF50';
          el.style.backgroundColor = '#f0fff0';
          el.classList.add('namma-filled');
        }
      `).join("")}

      // Amber for pending
      ${pendingSelectors.map((sel) => `
        var el = ${sel};
        if (el) {
          el.style.border = '2px solid #FF8F00';
          el.style.backgroundColor = '#fff8e1';
          el.classList.add('namma-pending');
        }
      `).join("")}
    })();
    true;
  `;
}

/**
 * Build JS to scroll to and highlight a specific field (pulsing blue).
 */
export function buildFocusFieldScript(fieldId: string, fieldName: string): string {
  const selector = getSelector(fieldId, fieldName);
  return `
    (function() {
      document.querySelectorAll('.namma-current').forEach(function(el) {
        el.style.border = '';
        el.style.boxShadow = '';
        el.classList.remove('namma-current');
      });
      var el = ${selector};
      if (el) {
        el.style.border = '3px solid #1976D2';
        el.style.boxShadow = '0 0 12px rgba(25,118,210,0.5)';
        el.classList.add('namma-current');
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
      }
    })();
    true;
  `;
}
