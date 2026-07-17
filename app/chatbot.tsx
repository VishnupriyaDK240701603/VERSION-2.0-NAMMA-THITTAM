import React, { useEffect, useState, useRef, useCallback, useMemo } from "react";
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import Markdown from "react-native-markdown-display";
import { Colors } from "../constants/Colors";
import { Strings } from "../constants/Strings";
import { useLanguage } from "../hooks/useLanguage";
import { useAuth } from "../hooks/useAuth";
import { sendMessage, stopSpeaking, setVoiceMuted, isVoiceMuted } from "../lib/chatbot";
import { retrieveRelevantSchemes, clearSchemeCache } from "../lib/chatbot/retrieval";
import type { ChatMessage } from "../lib/chatbot";
import type { UserProfile } from "../lib/eligibility/engine";
import { buildProfile } from "./(tabs)/home";

interface DisplayMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
  isError?: boolean;
}

const SUGGESTIONS_TA = [
  "என் தகுதிக்கு என்ன திட்டங்கள்?",
  "விவசாயிகளுக்கு என்ன திட்டங்கள்?",
  "விண்ணப்பிக்க என்ன ஆவணங்கள் தேவை?",
  "பெண்களுக்கான திட்டங்கள் என்ன?",
];
const SUGGESTIONS_EN = [
  "What schemes am I eligible for?",
  "What schemes are for farmers?",
  "What documents do I need to apply?",
  "What schemes are for women?",
];

export default function ChatbotScreen() {
  const router = useRouter();
  const { t, lang } = useLanguage();
  const { currentUser } = useAuth();
  const scrollRef = useRef<ScrollView>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [muted, setMuted] = useState(() => isVoiceMuted());

  const userProfile: UserProfile | null = useMemo(
    () =>
      currentUser
        ? buildProfile(currentUser as unknown as Record<string, unknown>)
        : null,
    [currentUser]
  );

  useEffect(() => {
    if (!userProfile) return;
    retrieveRelevantSchemes("eligible schemes", userProfile).catch((err) => {
      console.error("[chatbot] Warm-up failed:", err);
    });
    
    return () => {
      stopSpeaking();
    };
  }, [userProfile]);

  // Typing indicator animation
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

  const handleClearChat = () => {
    setMessages([]);
    setChatHistory([]);
    stopSpeaking();
    clearSchemeCache();
  };

  const handleSend = useCallback(async (text?: string, isRetry = false) => {
    const msg = (text || inputText).trim();
    if (!msg || isLoading) return;

    if (!userProfile) {
      const content =
        lang === "ta"
          ? "உங்கள் சுயவிவரம் கிடைக்கவில்லை. தயவுசெய்து மீண்டும் உள்நுழையவும் அல்லது சுயவிவரத்தை புதுப்பிக்கவும்."
          : "Your profile is not available. Please sign in again or update your profile.";
      setMessages((prev) => [
        ...prev,
        {
          id: `profile-error-${Date.now()}`,
          role: "assistant",
          content,
          timestamp: new Date(),
          isError: true,
        },
      ]);
      return;
    }

    setInputText("");
    stopSpeaking();
    
    // Remove last error message if retrying
    if (isRetry) {
      setMessages((prev) => prev.filter((m) => !m.isError));
    } else {
      // Add user message
      const userMsg: DisplayMessage = {
        id: Date.now().toString(),
        role: "user",
        content: msg,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMsg]);
    }

    // Add streaming bot placeholder
    const botId = (Date.now() + 1).toString();
    const botMsg: DisplayMessage = {
      id: botId,
      role: "assistant",
      content: "",
      timestamp: new Date(),
      isStreaming: true,
    };

    setMessages((prev) => [...prev, botMsg]);
    setIsLoading(true);
    scrollToBottom();

    const language = lang === "ta" ? "tamil" : "english";

    try {
      await sendMessage(
        msg,
        chatHistory,
        userProfile,
        language,
        // onChunk
        (chunk) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === botId ? { ...m, content: m.content + chunk } : m
            )
          );
          scrollToBottom();
        },
        // onComplete
        (fullText) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === botId ? { ...m, content: fullText, isStreaming: false } : m
            )
          );
          // Keep longer history for better conversational context (20 messages instead of 10)
          setChatHistory((prev) => [
            ...prev,
            { role: "user" as const, content: msg },
            { role: "assistant" as const, content: fullText },
          ].slice(-20));
          setIsLoading(false);
          scrollToBottom();
        }
      );
    } catch (err) {
      // Error is caught here, display error state
      setMessages((prev) =>
        prev.map((m) =>
          m.id === botId
            ? { 
                ...m, 
                // Don't overwrite content, it might have partial response or custom error msg
                content: m.content || (lang === "ta" ? "பிழை ஏற்பட்டது." : "An error occurred."), 
                isStreaming: false,
                isError: true
              }
            : m
        )
      );
      setIsLoading(false);
      scrollToBottom();
    }
  }, [inputText, isLoading, userProfile, chatHistory, lang]);

  const toggleMute = () => {
    const newMuted = !muted;
    setMuted(newMuted);
    setVoiceMuted(newMuted);
    if (newMuted) stopSpeaking();
  };

  const suggestions = lang === "ta" ? SUGGESTIONS_TA : SUGGESTIONS_EN;
  const formatTime = (d: Date) => d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => { stopSpeaking(); router.back(); }} style={styles.backBtn}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{t(Strings.chatbot.title)}</Text>
          <Text style={styles.headerSub}>{t(Strings.chatbot.subtitle)}</Text>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={handleClearChat} style={styles.actionBtn}>
            <Text style={styles.actionIcon}>🗑️</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={toggleMute} style={styles.actionBtn}>
            <Text style={styles.actionIcon}>{muted ? "🔇" : "🔊"}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={0}>
        {/* Messages */}
        <ScrollView ref={scrollRef} style={styles.chatArea} contentContainerStyle={styles.chatContent} showsVerticalScrollIndicator={false}>
          {/* Welcome message */}
          {messages.length === 0 && (
            <View style={styles.welcomeWrap}>
              <Text style={styles.botAvatar}>🤖</Text>
              <Text style={styles.welcomeText}>{t(Strings.chatbot.welcome)}</Text>

              {/* Suggestions */}
              <Text style={styles.suggestLabel}>{t(Strings.chatbot.suggestions)}</Text>
              {suggestions.map((s, i) => (
                <TouchableOpacity key={i} style={styles.suggestChip} onPress={() => handleSend(s)}>
                  <Text style={styles.suggestText}>{s}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* Chat messages */}
          {messages.map((msg, index) => {
            const isLastMessage = index === messages.length - 1;
            const isUserLastMessage = isLastMessage && msg.role === 'user';
            
            return (
              <View key={msg.id} style={[styles.bubble, msg.role === "user" ? styles.userBubble : styles.botBubble]}>
                {msg.role === "assistant" && <Text style={styles.bubbleAvatar}>🤖</Text>}
                <View style={[
                  styles.bubbleContent, 
                  msg.role === "user" ? styles.userContent : styles.botContent,
                  msg.isError && styles.errorContent
                ]}>
                  {msg.role === "user" || msg.isError || !msg.content ? (
                    <Text style={[styles.bubbleText, msg.role === "user" && styles.userText, msg.isError && styles.errorText]}>
                      {msg.content || (msg.isStreaming ? (lang === "ta" ? "திட்டங்களை தேடுகிறேன்..." : "Searching schemes...") : "")}
                    </Text>
                  ) : (
                    <Markdown style={markdownStyles}>
                      {msg.content}
                    </Markdown>
                  )}
                  
                  {msg.isStreaming && (
                    <Animated.Text style={[styles.typingDots, { opacity: pulseAnim }]}>●●●</Animated.Text>
                  )}
                  
                  {msg.isError && (
                    <TouchableOpacity 
                      style={styles.retryBtn} 
                      // Get the previous message (user's query) to retry
                      onPress={() => handleSend(messages[index - 1]?.content, true)}
                    >
                      <Text style={styles.retryBtnText}>
                        {lang === "ta" ? "மீண்டும் முயற்சிக்க" : "Retry"} 🔄
                      </Text>
                    </TouchableOpacity>
                  )}
                  
                  <Text style={styles.timeText}>{formatTime(msg.timestamp)}</Text>
                </View>
              </View>
            );
          })}

          <View style={{ height: 20 }} />
        </ScrollView>

        {/* Input */}
        <View style={styles.inputBar}>
          <TextInput
            style={styles.textInput}
            placeholder={t(Strings.chatbot.inputPlaceholder)}
            placeholderTextColor={Colors.textSecondary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
            editable={!isLoading}
            onFocus={() => stopSpeaking()}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!inputText.trim() || isLoading) && styles.sendBtnDisabled]}
            onPress={() => handleSend()}
            disabled={!inputText.trim() || isLoading}
          >
            <Text style={styles.sendIcon}>{isLoading ? "⏳" : "➤"}</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F0F4F0" },
  header: {
    flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 10,
    backgroundColor: Colors.primary, gap: 10,
  },
  backBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  backIcon: { fontSize: 18, color: Colors.textInverse, fontWeight: "700" },
  headerCenter: { flex: 1 },
  headerTitle: { fontSize: 18, fontWeight: "700", color: Colors.textInverse },
  headerSub: { fontSize: 12, color: "rgba(255,255,255,0.8)" },
  headerActions: { flexDirection: "row", gap: 8 },
  actionBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" },
  actionIcon: { fontSize: 18 },
  chatArea: { flex: 1 },
  chatContent: { padding: 12, paddingBottom: 8 },
  welcomeWrap: { alignItems: "center", paddingVertical: 30 },
  botAvatar: { fontSize: 48, marginBottom: 12 },
  welcomeText: { fontSize: 16, color: Colors.textPrimary, textAlign: "center", lineHeight: 24, paddingHorizontal: 20, marginBottom: 20 },
  suggestLabel: { fontSize: 14, fontWeight: "600", color: Colors.textSecondary, marginBottom: 10 },
  suggestChip: {
    backgroundColor: Colors.surface, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10,
    marginBottom: 8, borderWidth: 1, borderColor: Colors.primaryLight, width: "90%",
  },
  suggestText: { fontSize: 14, color: Colors.primary, textAlign: "center" },
  bubble: { flexDirection: "row", marginBottom: 10, alignItems: "flex-end" },
  userBubble: { justifyContent: "flex-end" },
  botBubble: { justifyContent: "flex-start" },
  bubbleAvatar: { fontSize: 20, marginRight: 6, marginBottom: 2 },
  bubbleContent: { maxWidth: "80%", borderRadius: 16, padding: 12, paddingBottom: 6 },
  userContent: { backgroundColor: Colors.primary, borderBottomRightRadius: 4 },
  botContent: { backgroundColor: Colors.surface, borderBottomLeftRadius: 4, elevation: 1, shadowColor: "#000", shadowOpacity: 0.04, shadowRadius: 2, shadowOffset: { width: 0, height: 1 } },
  errorContent: { borderWidth: 1, borderColor: "#FFCDD2", backgroundColor: "#FFF5F5" },
  bubbleText: { fontSize: 15, color: Colors.textPrimary, lineHeight: 22 },
  userText: { color: Colors.textInverse },
  errorText: { color: "#D32F2F" },
  typingDots: { fontSize: 14, color: Colors.primaryLight, marginTop: 4 },
  timeText: { fontSize: 10, color: "rgba(0,0,0,0.35)", textAlign: "right", marginTop: 4 },
  retryBtn: { 
    marginTop: 8, paddingVertical: 6, paddingHorizontal: 12, 
    backgroundColor: "#FCE4EC", borderRadius: 12, alignSelf: "flex-start" 
  },
  retryBtnText: { fontSize: 13, color: "#C2185B", fontWeight: "600" },
  inputBar: {
    flexDirection: "row", alignItems: "flex-end", paddingHorizontal: 10, paddingVertical: 8,
    backgroundColor: Colors.surface, borderTopWidth: 1, borderTopColor: Colors.divider, gap: 8,
  },
  textInput: {
    flex: 1, backgroundColor: "#F5F5F5", borderRadius: 22, paddingHorizontal: 16, paddingVertical: 10,
    fontSize: 15, maxHeight: 100, color: Colors.textPrimary,
  },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primary, alignItems: "center", justifyContent: "center" },
  sendBtnDisabled: { backgroundColor: Colors.border },
  sendIcon: { fontSize: 18, color: Colors.textInverse },
});

const markdownStyles = StyleSheet.create({
  body: {
    fontSize: 15,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  strong: {
    fontWeight: "700",
    color: Colors.primary,
  },
  em: {
    fontStyle: "italic",
  },
  bullet_list: {
    marginTop: 4,
    marginBottom: 4,
  },
  ordered_list: {
    marginTop: 4,
    marginBottom: 4,
  },
  list_item: {
    marginBottom: 4,
  },
});
