import Ionicons from "@expo/vector-icons/Ionicons";
import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { projectStyles } from "./styles";

export function Dialog({
  title,
  busy,
  close,
  children,
}: {
  title: string;
  busy?: boolean;
  close: () => void;
  children: ReactNode;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      transparent
      visible
      animationType="slide"
      onRequestClose={() => {
        if (!busy) close();
      }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={[styles.overlay, { paddingTop: insets.top + 12 }]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          accessible={false}
          disabled={busy}
          onPress={close}
        />
        <View
          accessibilityViewIsModal
          style={[styles.sheet, { paddingBottom: Math.max(14, insets.bottom) }]}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              {title}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close dialog"
              disabled={busy}
              onPress={close}
              style={projectStyles.iconButton}
            >
              <Ionicons name="close" size={22} color="#345347" />
            </Pressable>
          </View>
          <ScrollView
            style={styles.scroll}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.content}
          >
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(14,32,25,0.35)",
  },
  sheet: {
    maxHeight: "100%",
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    backgroundColor: "#FAFCF9",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
  },
  handle: {
    marginVertical: 8,
    height: 4,
    width: 36,
    borderRadius: 2,
    alignSelf: "center",
    backgroundColor: "#D5DED7",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: "#DFE7E0",
  },
  title: { flex: 1, fontSize: 21, fontWeight: "700", color: "#16372F" },
  scroll: { flexShrink: 1 },
  content: { paddingTop: 8, paddingBottom: 12 },
});
