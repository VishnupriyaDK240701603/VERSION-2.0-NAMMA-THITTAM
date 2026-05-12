/**
 * Notes Screen - Dashboard for all scheme notes.
 *
 * Full CRUD: view, edit, delete with confirmation, and navigate back to the
 * scheme where each note was written.
 */

import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { Colors } from "../../constants/Colors";
import { useAuth } from "../../hooks/useAuth";
import { useLanguage } from "../../hooks/useLanguage";
import { appDb } from "../../lib/supabase/appDb";

interface NoteItem {
  id: string;
  scheme_id: string;
  note_content: string;
  created_at: string;
  updated_at: string;
  scheme_name_en: string;
  scheme_name_ta: string;
  department: string;
}

const NOTE_PREVIEW_LENGTH = 120;

export default function NotesScreen() {
  const router = useRouter();
  const { lang } = useLanguage();
  const { currentUser } = useAuth();

  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editModal, setEditModal] = useState<NoteItem | null>(null);
  const [viewModal, setViewModal] = useState<NoteItem | null>(null);
  const [editText, setEditText] = useState("");

  const copy = useMemo(
    () => ({
      title: lang === "ta" ? "எனது குறிப்புகள்" : "My Notes",
      loading: lang === "ta" ? "ஏற்றுகிறது..." : "Loading...",
      emptyTitle: lang === "ta" ? "குறிப்புகள் இல்லை" : "No Notes Yet",
      emptyHint:
        lang === "ta"
          ? "ஏதேனும் திட்டப் பக்கத்தில் குறிப்பை எழுதுங்கள்."
          : "Write notes on any scheme detail page.",
      browse: lang === "ta" ? "திட்டங்களைப் பாருங்கள்" : "Browse Schemes",
      updated: lang === "ta" ? "புதுப்பிக்கப்பட்டது" : "Updated",
      view: lang === "ta" ? "பார்" : "View",
      edit: lang === "ta" ? "திருத்து" : "Edit",
      delete: lang === "ta" ? "நீக்கு" : "Delete",
      goToScheme: lang === "ta" ? "திட்டம்" : "Scheme",
      editNote: lang === "ta" ? "குறிப்பை திருத்து" : "Edit Note",
      writeNote: lang === "ta" ? "உங்கள் குறிப்பை எழுதுங்கள்..." : "Write your note...",
      save: lang === "ta" ? "சேமி" : "Save",
      close: lang === "ta" ? "மூடு" : "Close",
      cancel: lang === "ta" ? "ரத்து" : "Cancel",
      success: lang === "ta" ? "வெற்றி" : "Success",
      error: lang === "ta" ? "பிழை" : "Error",
      updateFailed:
        lang === "ta" ? "குறிப்பை புதுப்பிக்க முடியவில்லை." : "Could not update note.",
      deleteFailed:
        lang === "ta" ? "குறிப்பை நீக்க முடியவில்லை." : "Could not delete note.",
      updateSuccess:
        lang === "ta" ? "குறிப்பு புதுப்பிக்கப்பட்டது." : "Note updated.",
      deleteSuccess: lang === "ta" ? "குறிப்பு நீக்கப்பட்டது." : "Note deleted.",
      confirmDelete:
        lang === "ta"
          ? "இந்தக் குறிப்பை நீக்க விரும்புகிறீர்களா?"
          : "Are you sure you want to delete this note?",
    }),
    [lang]
  );

  const fetchNotes = useCallback(async () => {
    if (!currentUser?.id) {
      setNotes([]);
      setLoading(false);
      setRefreshing(false);
      return;
    }

    console.log("[notes] Fetching notes for user:", currentUser.id);

    try {
      // Primary: try note_content column
      let noteRows: Record<string, unknown>[] | null = null;
      const { data: primaryData, error: primaryError } = await appDb
        .from("scheme_notes")
        .select("id, scheme_id, note_content, created_at, updated_at")
        .eq("user_id", currentUser.id)
        .order("updated_at", { ascending: false });

      if (primaryError) {
        console.warn("[notes] Primary fetch error (note_content):", JSON.stringify(primaryError));

        // Fallback: try note_text column if note_content doesn't exist
        if (
          primaryError.message?.includes("note_content") ||
          primaryError.code === "42703"
        ) {
          console.log("[notes] Retrying fetch with note_text column...");
          const { data: fallbackData, error: fallbackError } = await appDb
            .from("scheme_notes")
            .select("id, scheme_id, note_text, created_at, updated_at")
            .eq("user_id", currentUser.id)
            .order("updated_at", { ascending: false });

          if (fallbackError) {
            console.error("[notes] Fallback fetch error:", JSON.stringify(fallbackError));
            throw fallbackError;
          }

          // Normalize note_text → note_content
          noteRows = (fallbackData ?? []).map((row: Record<string, unknown>) => ({
            ...row,
            note_content: row.note_text,
          }));
          console.log("[notes] Fallback fetch success, rows:", noteRows?.length);
        } else {
          throw primaryError;
        }
      } else {
        noteRows = primaryData;
        console.log("[notes] Primary fetch success, rows:", noteRows?.length ?? 0);
      }

      if (!noteRows || noteRows.length === 0) {
        setNotes([]);
        return;
      }

      const schemeIds = Array.from(
        new Set(noteRows.map((row: Record<string, unknown>) => row.scheme_id as string))
      );
      const { data: schemes, error: schemeError } = await appDb
        .from("schemes")
        .select("id, name_en, name_ta, department")
        .in("id", schemeIds);

      if (schemeError) {
        console.error("[notes] Scheme fetch error:", JSON.stringify(schemeError));
        throw schemeError;
      }

      const schemeMap = new Map(
        (schemes ?? []).map((scheme: Record<string, unknown>) => [
          scheme.id as string,
          scheme,
        ])
      );

      const mappedNotes = noteRows.map((row: Record<string, unknown>) => {
        const schemeInfo = schemeMap.get(row.scheme_id as string);
        return {
          id: row.id as string,
          scheme_id: row.scheme_id as string,
          note_content: (row.note_content as string) ?? (row.note_text as string) ?? "",
          created_at: (row.created_at as string) ?? "",
          updated_at: (row.updated_at as string) ?? (row.created_at as string) ?? "",
          scheme_name_en: (schemeInfo?.name_en as string) ?? "Unknown Scheme",
          scheme_name_ta: (schemeInfo?.name_ta as string) ?? "திட்டம் கிடைக்கவில்லை",
          department: (schemeInfo?.department as string) ?? "",
        };
      });

      setNotes(mappedNotes);
      console.log("[notes] Mapped", mappedNotes.length, "notes successfully");
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : JSON.stringify(err);
      console.error("[notes] Fetch error:", errMsg);
      Alert.alert(copy.error, lang === "ta" ? "குறிப்புகளை ஏற்ற முடியவில்லை." : "Could not load notes.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [copy.error, currentUser?.id, lang]);

  // Refresh notes every time screen is focused (e.g. after saving a note on scheme page)
  useFocusEffect(
    useCallback(() => {
      fetchNotes();
    }, [fetchNotes])
  );

  const formatDate = (iso: string) => {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    return d.toLocaleString(undefined, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getSchemeName = (note: NoteItem) =>
    lang === "ta" ? note.scheme_name_ta : note.scheme_name_en;

  const openEdit = (note: NoteItem) => {
    setEditText(note.note_content);
    setEditModal(note);
  };

  const handleEditSave = async () => {
    if (!currentUser?.id || !editModal) return;
    const trimmed = editText.trim();
    if (!trimmed) {
      Alert.alert(
        copy.error,
        lang === "ta" ? "குறிப்பு காலியாக உள்ளது." : "Note cannot be empty."
      );
      return;
    }

    setSaving(true);
    const updatedAt = new Date().toISOString();

    console.log("[notes] Updating note:", editModal.id);

    try {
      // Primary: try note_content column
      const { error } = await appDb
        .from("scheme_notes")
        .update({ note_content: trimmed, updated_at: updatedAt })
        .eq("id", editModal.id)
        .eq("user_id", currentUser.id);

      if (error) {
        console.error("[notes] Primary update error:", JSON.stringify(error));

        // Fallback: try note_text column
        if (
          error.message?.includes("note_content") ||
          error.code === "42703"
        ) {
          console.log("[notes] Retrying update with note_text column...");
          const { error: fallbackError } = await appDb
            .from("scheme_notes")
            .update({ note_text: trimmed, updated_at: updatedAt })
            .eq("id", editModal.id)
            .eq("user_id", currentUser.id);

          if (fallbackError) {
            console.error("[notes] Fallback update error:", JSON.stringify(fallbackError));
            throw fallbackError;
          }
        } else {
          throw error;
        }
      }

      console.log("[notes] Update success for note:", editModal.id);

      setNotes((prev) =>
        prev.map((note) =>
          note.id === editModal.id
            ? { ...note, note_content: trimmed, updated_at: updatedAt }
            : note
        )
      );
      setEditModal(null);
      Alert.alert(copy.success, copy.updateSuccess);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : JSON.stringify(err);
      console.error("[notes] Edit save final error:", errMsg);
      Alert.alert(copy.error, copy.updateFailed);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (note: NoteItem) => {
    if (!currentUser?.id) return;
    Alert.alert(
      lang === "ta" ? "குறிப்பை நீக்கு" : "Delete Note",
      copy.confirmDelete,
      [
        { text: copy.cancel, style: "cancel" },
        {
          text: copy.delete,
          style: "destructive",
          onPress: async () => {
            console.log("[notes] Deleting note:", note.id);
            const previousNotes = notes;
            setNotes((prev) => prev.filter((item) => item.id !== note.id));

            const { error } = await appDb
              .from("scheme_notes")
              .delete()
              .eq("id", note.id)
              .eq("user_id", currentUser.id);

            if (error) {
              console.error("[notes] Delete error:", JSON.stringify(error));
              setNotes(previousNotes);
              Alert.alert(copy.error, copy.deleteFailed);
              return;
            }

            console.log("[notes] Deleted note:", note.id);
            Alert.alert(copy.success, copy.deleteSuccess);
          },
        },
      ]
    );
  };

  const navigateToScheme = (schemeId: string) => {
    router.push(`/scheme/${schemeId}`);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>{copy.title}</Text>
          {!loading && (
            <Text style={styles.subtitle}>
              {notes.length} {notes.length === 1 ? "note" : "notes"}
            </Text>
          )}
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchNotes();
            }}
            colors={[Colors.primary]}
          />
        }
      >
        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={Colors.primary} />
            <Text style={styles.loadingText}>{copy.loading}</Text>
          </View>
        ) : notes.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>{copy.emptyTitle}</Text>
            <Text style={styles.emptyHint}>{copy.emptyHint}</Text>
            <TouchableOpacity style={styles.goHomeBtn} onPress={() => router.push("/(tabs)/home")}>
              <Text style={styles.goHomeText}>{copy.browse}</Text>
            </TouchableOpacity>
          </View>
        ) : (
          notes.map((note) => {
            const preview =
              note.note_content.length > NOTE_PREVIEW_LENGTH
                ? `${note.note_content.slice(0, NOTE_PREVIEW_LENGTH)}...`
                : note.note_content;

            return (
              <View key={note.id} style={styles.noteCard}>
                <TouchableOpacity onPress={() => navigateToScheme(note.scheme_id)}>
                  <Text style={styles.schemeName} numberOfLines={2}>
                    {getSchemeName(note)}
                  </Text>
                  {!!note.department && <Text style={styles.department}>{note.department}</Text>}
                </TouchableOpacity>

                <TouchableOpacity style={styles.notePreview} onPress={() => setViewModal(note)}>
                  <Text style={styles.noteText}>{preview}</Text>
                </TouchableOpacity>

                {!!note.updated_at && (
                  <Text style={styles.timeText}>
                    {copy.updated}: {formatDate(note.updated_at)}
                  </Text>
                )}

                <View style={styles.actions}>
                  <TouchableOpacity style={styles.viewBtn} onPress={() => setViewModal(note)}>
                    <Text style={styles.viewBtnText}>{copy.view}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.editBtn} onPress={() => openEdit(note)}>
                    <Text style={styles.editBtnText}>{copy.edit}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(note)}>
                    <Text style={styles.deleteBtnText}>{copy.delete}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.goToBtn} onPress={() => navigateToScheme(note.scheme_id)}>
                    <Text style={styles.goToBtnText}>{copy.goToScheme}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal visible={!!viewModal} transparent animationType="slide" onRequestClose={() => setViewModal(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{viewModal ? getSchemeName(viewModal) : ""}</Text>
            <ScrollView style={styles.modalScroll}>
              <Text style={styles.modalNoteText}>{viewModal?.note_content}</Text>
            </ScrollView>
            {!!viewModal?.updated_at && (
              <Text style={styles.modalTime}>
                {copy.updated}: {formatDate(viewModal.updated_at)}
              </Text>
            )}
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalEditBtn}
                onPress={() => {
                  if (viewModal) openEdit(viewModal);
                  setViewModal(null);
                }}
              >
                <Text style={styles.modalEditText}>{copy.edit}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setViewModal(null)}
              >
                <Text style={styles.modalCloseText}>{copy.close}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <Modal visible={!!editModal} transparent animationType="slide" onRequestClose={() => setEditModal(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>{copy.editNote}</Text>
            <Text style={styles.editScheme}>{editModal ? getSchemeName(editModal) : ""}</Text>
            <TextInput
              style={styles.editInput}
              value={editText}
              onChangeText={setEditText}
              multiline
              maxLength={1000}
              placeholder={copy.writeNote}
              placeholderTextColor={Colors.textSecondary}
              textAlignVertical="top"
              autoFocus
            />
            <Text style={styles.charCount}>{editText.length}/1000</Text>
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalSaveBtn, (saving || !editText.trim()) && styles.disabledBtn]}
                onPress={handleEditSave}
                disabled={saving || !editText.trim()}
              >
                {saving ? (
                  <ActivityIndicator size="small" color={Colors.textInverse} />
                ) : (
                  <Text style={styles.modalSaveText}>{copy.save}</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setEditModal(null)}>
                <Text style={styles.modalCancelText}>{copy.cancel}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
    gap: 10,
  },
  headerCenter: { flex: 1 },
  title: { fontSize: 20, fontWeight: "700", color: Colors.textPrimary },
  subtitle: { fontSize: 13, color: Colors.primary, fontWeight: "600", marginTop: 2 },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 28 },
  loadingWrap: { alignItems: "center", paddingVertical: 60 },
  loadingText: { fontSize: 14, color: Colors.textSecondary, marginTop: 12 },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 72,
    paddingHorizontal: 24,
  },
  emptyTitle: { fontSize: 18, fontWeight: "700", color: Colors.textPrimary },
  emptyHint: {
    fontSize: 14,
    color: Colors.textSecondary,
    marginTop: 8,
    textAlign: "center",
    lineHeight: 20,
  },
  goHomeBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    marginTop: 20,
    minHeight: 48,
  },
  goHomeText: { fontSize: 15, fontWeight: "700", color: Colors.textInverse },
  noteCard: {
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 16,
    marginBottom: 14,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  schemeName: { fontSize: 16, fontWeight: "700", color: Colors.textPrimary, lineHeight: 22 },
  department: { fontSize: 12, color: Colors.textSecondary, marginTop: 2 },
  notePreview: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 12,
    marginTop: 10,
    minHeight: 58,
  },
  noteText: { fontSize: 14, color: Colors.textPrimary, lineHeight: 20 },
  timeText: { fontSize: 11, color: Colors.textSecondary, marginTop: 8 },
  actions: { flexDirection: "row", flexWrap: "wrap", marginTop: 12, gap: 8 },
  viewBtn: {
    flexGrow: 1,
    minWidth: 72,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: Colors.primaryBg,
    alignItems: "center",
  },
  viewBtnText: { fontSize: 12, fontWeight: "700", color: Colors.primary },
  editBtn: {
    flexGrow: 1,
    minWidth: 72,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    alignItems: "center",
  },
  editBtnText: { fontSize: 12, fontWeight: "700", color: Colors.textInverse },
  deleteBtn: {
    flexGrow: 1,
    minWidth: 72,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.error,
    alignItems: "center",
  },
  deleteBtnText: { fontSize: 12, fontWeight: "700", color: Colors.error },
  goToBtn: {
    flexGrow: 1,
    minWidth: 84,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.primary,
    alignItems: "center",
  },
  goToBtnText: { fontSize: 12, color: Colors.primary, fontWeight: "700" },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    padding: 24,
    paddingBottom: 36,
    maxHeight: "84%",
  },
  modalTitle: { fontSize: 18, fontWeight: "700", color: Colors.textPrimary, marginBottom: 8 },
  modalScroll: { maxHeight: 300, marginBottom: 12 },
  modalNoteText: { fontSize: 15, color: Colors.textPrimary, lineHeight: 24 },
  modalTime: { fontSize: 12, color: Colors.textSecondary, marginBottom: 16 },
  modalActions: { flexDirection: "row", gap: 12 },
  modalEditBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    alignItems: "center",
    minHeight: 48,
  },
  modalEditText: { fontSize: 15, fontWeight: "700", color: Colors.textInverse },
  modalCloseBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    minHeight: 48,
  },
  modalCloseText: { fontSize: 15, fontWeight: "600", color: Colors.textSecondary },
  editScheme: { fontSize: 14, color: Colors.primary, fontWeight: "600", marginBottom: 12 },
  editInput: {
    backgroundColor: Colors.background,
    borderRadius: 8,
    padding: 14,
    fontSize: 15,
    color: Colors.textPrimary,
    minHeight: 140,
    maxHeight: 250,
    borderWidth: 1,
    borderColor: Colors.divider,
  },
  charCount: {
    fontSize: 11,
    color: Colors.textSecondary,
    textAlign: "right",
    marginTop: 4,
    marginBottom: 12,
  },
  modalSaveBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: Colors.primary,
    alignItems: "center",
    minHeight: 48,
  },
  disabledBtn: { opacity: 0.5 },
  modalSaveText: { fontSize: 15, fontWeight: "700", color: Colors.textInverse },
  modalCancelBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    minHeight: 48,
  },
  modalCancelText: { fontSize: 15, fontWeight: "600", color: Colors.textSecondary },
});
