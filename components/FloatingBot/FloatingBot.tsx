/**
 * FloatingBot — Overlay chat panel on top of WebView
 * States: minimized pill → expanded panel → dismissed
 */

import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  ScrollView, Animated, Dimensions, KeyboardAvoidingView, Platform,
} from "react-native";
import Markdown from "react-native-markdown-display";
import { Colors } from "../../constants/Colors";
import { Strings } from "../../constants/Strings";
import { useLanguage } from "../../hooks/useLanguage";
import { stopSpeaking } from "../../lib/chatbot/voiceOutput";
import { sendFloatingBotMessage } from "../../lib/floatingBot/floatingBotService";
import { detectFieldMention, highlightField } from "../../lib/floatingBot/fieldHighlighter";
import type { ChatMessage } from "../../lib/chatbot/groqClient";
import type { PageContent } from "../../lib/floatingBot/pageScanner";
import type { Scheme } from "../../types/database";
import type { RefObject } from "react";
import type WebView from "react-native-webview";

const { height: SCREEN_H } = Dimensions.get("window");
const PANEL_H = SCREEN_H * 0.42;

interface Props {
  scheme: Scheme;
  userProfile: Record<string, unknown>;
  pageContent: PageContent;
  webViewRef: RefObject<WebView | null>;
  language: "tamil" | "english";
  onMinimize: () => void;
  onClose: () => void;
}

interface DisplayMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
  isStreaming?: boolean;
  isError?: boolean;
}

export default function FloatingBot({
  scheme, userProfile, pageContent, webViewRef, language, onMinimize, onClose,
}: Props) {
  const { t, lang } = useLanguage();
  const scrollRef = useRef<ScrollView>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const [messages, setMessages] = useState<DisplayMsg[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [welcomed, setWelcomed] = useState(false);

  // Welcome message on first mount
  useEffect(() => {
    if (welcomed) return;
    setWelcomed(true);
    const schemeName = lang === "ta" ? scheme.name_ta : scheme.name_en;
    const welcomeText = lang === "ta"
      ? `வணக்கம்! ${schemeName} விண்ணப்பத்தில் உங்களுக்கு உதவ இங்கே இருக்கிறேன்.\n\nஎந்த கேள்வியும் கேளுங்கள் — ஒவ்வொரு field-லயும் என்ன போட வேண்டும் என்று சொல்கிறேன்.\n\nகேட்காமல் நான் எதுவும் செய்ய மாட்டேன்! 😊`
      : `Hi! I'm here to help you fill the ${schemeName} application.\n\nAsk me anything — I'll guide you field by field.\n\nI won't do anything unless you ask! 😊`;

    setMessages([{
      id: "welcome",
      role: "assistant",
      content: welcomeText,
    }]);
  }, []);

  // Typing animation
  useEffect(() => {
    if (!isLoading) return;
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.3, duration: 500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [isLoading]);

  const scrollToBottom = () => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  const handleSend = useCallback(async (retryText?: string) => {
    const msg = (retryText || inputText).trim();
    if (!msg || isLoading) return;
    
    setInputText("");
    stopSpeaking();

    // Only add user message if it's not a retry (the user message is already in the list)
    if (retryText) {
      setMessages((prev) => prev.filter(m => !m.isError));
    } else {
      const userMsg: DisplayMsg = { id: Date.now().toString(), role: "user", content: msg };
      setMessages((prev) => [...prev, userMsg]);
    }

    const botId = (Date.now() + 1).toString();
    const botMsg: DisplayMsg = { id: botId, role: "assistant", content: "", isStreaming: true };

    setMessages((prev) => [...prev, botMsg]);
    setIsLoading(true);
    scrollToBottom();

    const chatLang = lang === "ta" ? "tamil" : "english";

    try {
      await sendFloatingBotMessage(
        msg, chatHistory, scheme, userProfile, pageContent, chatLang as "tamil" | "english",
        (chunk) => {
          setMessages((prev) => prev.map((m) => m.id === botId ? { ...m, content: m.content + chunk } : m));
          scrollToBottom();
        },
        (fullText) => {
          setMessages((prev) => prev.map((m) => m.id === botId ? { ...m, content: fullText, isStreaming: false } : m));
          setChatHistory((prev) => [...prev, { role: "user" as const, content: msg }, { role: "assistant" as const, content: fullText }].slice(-8));
          setIsLoading(false);
          scrollToBottom();

          // Highlight mentioned field
          const field = detectFieldMention(fullText, pageContent.fields);
          if (field) highlightField(field, webViewRef);
        }
      );
    } catch {
      setMessages((prev) => prev.map((m) => m.id === botId ? { 
        ...m, 
        content: m.content || (lang === "ta" ? "பிழை ஏற்பட்டது." : "Error occurred."), 
        isStreaming: false,
        isError: true 
      } : m));
      setIsLoading(false);
      scrollToBottom();
    }
  }, [inputText, isLoading, chatHistory, scheme, userProfile, pageContent, lang]);

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerIcon}>🤖</Text>
        <Text style={styles.headerTitle}>{t(Strings.floatingBot.title)}</Text>
        <TouchableOpacity onPress={onMinimize} style={styles.headerBtn}>
          <Text style={styles.headerBtnText}>−</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onClose} style={styles.headerBtn}>
          <Text style={styles.headerBtnText}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* Messages */}
      <ScrollView ref={scrollRef} style={styles.chatArea} contentContainerStyle={styles.chatContent}>
        {messages.map((msg, index) => (
          <View key={msg.id} style={[styles.bubble, msg.role === "user" ? styles.userBubble : styles.botBubble, msg.isError && styles.errorBubble]}>
            {msg.role === "user" || msg.isError || !msg.content ? (
              <Text style={[styles.bubbleText, msg.role === "user" && styles.userText, msg.isError && styles.errorText]}>
                {msg.content || (msg.isStreaming ? "..." : "")}
              </Text>
            ) : (
              <Markdown style={markdownStyles}>
                {msg.content}
              </Markdown>
            )}
            {msg.isStreaming && (
              <Animated.Text style={[styles.dots, { opacity: pulseAnim }]}>●●●</Animated.Text>
            )}
            {msg.isError && (
              <TouchableOpacity 
                style={styles.retryBtn} 
                onPress={() => handleSend(messages[index - 1]?.content)}
              >
                <Text style={styles.retryBtnText}>
                  {lang === "ta" ? "மீண்டும் முயற்சிக்க" : "Retry"} 🔄
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ))}
      </ScrollView>

      {/* Input */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.textInput}
          placeholder={t(Strings.floatingBot.inputPlaceholder)}
          placeholderTextColor={Colors.textSecondary}
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={300}
          editable={!isLoading}
          onFocus={() => stopSpeaking()}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!inputText.trim() || isLoading) && styles.sendBtnOff]}
          onPress={() => handleSend()}
          disabled={!inputText.trim() || isLoading}
        >
          <Text style={styles.sendIcon}>{isLoading ? "⏳" : "➤"}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute", bottom: 0, left: 0, right: 0, height: PANEL_H,
    backgroundColor: Colors.surface, borderTopLeftRadius: 18, borderTopRightRadius: 18,
    elevation: 10, shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 10,
    shadowOffset: { width: 0, height: -3 },
  },
  header: {
    flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 10,
    backgroundColor: Colors.primary, borderTopLeftRadius: 18, borderTopRightRadius: 18, gap: 8,
  },
  headerIcon: { fontSize: 20 },
  headerTitle: { flex: 1, fontSize: 15, fontWeight: "700", color: Colors.textInverse },
  headerBtn: { width: 30, height: 30, borderRadius: 15, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  headerBtnText: { fontSize: 16, color: Colors.textInverse, fontWeight: "700" },
  chatArea: { flex: 1 },
  chatContent: { padding: 10 },
  bubble: { maxWidth: "85%", borderRadius: 14, padding: 10, marginBottom: 8 },
  userBubble: { alignSelf: "flex-end", backgroundColor: Colors.primary, borderBottomRightRadius: 4 },
  botBubble: { alignSelf: "flex-start", backgroundColor: "#F0F0F0", borderBottomLeftRadius: 4 },
  errorBubble: { borderWidth: 1, borderColor: "#FFCDD2", backgroundColor: "#FFF5F5" },
  bubbleText: { fontSize: 14, color: Colors.textPrimary, lineHeight: 20 },
  userText: { color: Colors.textInverse },
  errorText: { color: "#D32F2F" },
  dots: { fontSize: 12, color: Colors.primaryLight, marginTop: 2 },
  retryBtn: { 
    marginTop: 8, paddingVertical: 6, paddingHorizontal: 12, 
    backgroundColor: "#FCE4EC", borderRadius: 12, alignSelf: "flex-start" 
  },
  retryBtnText: { fontSize: 13, color: "#C2185B", fontWeight: "600" },
  inputBar: {
    flexDirection: "row", alignItems: "flex-end", paddingHorizontal: 8, paddingVertical: 6,
    borderTopWidth: 1, borderTopColor: Colors.divider, gap: 6,
  },
  textInput: {
    flex: 1, backgroundColor: "#F5F5F5", borderRadius: 20, paddingHorizontal: 14,
    paddingVertical: 8, fontSize: 14, maxHeight: 80, color: Colors.textPrimary,
  },
  sendBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: Colors.primary, alignItems: "center", justifyContent: "center" },
  sendBtnOff: { backgroundColor: Colors.border },
  sendIcon: { fontSize: 16, color: Colors.textInverse },
});

const markdownStyles = StyleSheet.create({
  body: {
    fontSize: 14,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  strong: {
    fontWeight: "700",
    color: Colors.primary,
  },
  em: {
    fontStyle: "italic",
  },
  bullet_list: {
    marginTop: 2,
    marginBottom: 2,
  },
  ordered_list: {
    marginTop: 2,
    marginBottom: 2,
  },
  list_item: {
    marginBottom: 2,
  },
});
