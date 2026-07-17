export { pageContentScript, clearHighlightsScript, EMPTY_PAGE } from "./pageScanner";
export type { PageField, PageContent } from "./pageScanner";
export { detectFieldMention, highlightField, highlightFilledFields, highlightPendingFields, highlightCurrentField } from "./fieldHighlighter";
export { sendFloatingBotMessage } from "./floatingBotService";
export { analyzeFormFields, buildAutoFillResult, getFieldPrompt, applyUserResponse } from "./autoFillEngine";
export type { FieldMapping, AutoFillResult } from "./autoFillEngine";
export { FIELD_LABEL_MAP, VALUE_FORMATTERS, UNKNOWN_FIELD_PROMPTS } from "./autoFillDictionary";
export { buildFillAllScript, buildFillTextScript, buildSelectDropdownScript, buildHighlightResultScript, buildFocusFieldScript } from "./autoFillScripts";
