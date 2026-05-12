export { pageContentScript, clearHighlightsScript, EMPTY_PAGE } from "./pageScanner";
export type { PageField, PageContent } from "./pageScanner";
export { detectFieldMention, highlightField } from "./fieldHighlighter";
export { buildFloatingBotPrompt } from "./floatingBotPrompt";
export { sendFloatingBotMessage } from "./floatingBotService";
