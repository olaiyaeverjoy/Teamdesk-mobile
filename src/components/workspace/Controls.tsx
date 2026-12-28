import Ionicons from "@expo/vector-icons/Ionicons";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { projectStyles } from "./styles";

export function SearchField({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  return (
    <View style={styles.search}>
      <Ionicons name="search-outline" size={19} color="#60736D" />
      <TextInput
        value={value}
        onChangeText={onChange}
        accessibilityLabel={label}
        placeholder={label}
        placeholderTextColor="#63756D"
        autoCapitalize="none"
        returnKeyType="search"
        style={styles.searchInput}
      />
      {!!value && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Clear search"
          onPress={() => onChange("")}
          style={projectStyles.iconButton}
        >
          <Ionicons name="close-circle" size={20} color="#64756D" />
        </Pressable>
      )}
    </View>
  );
}

export function Choice({
  label,
  selected,
  onPress,
  disabled,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled: !!disabled }}
      onPress={onPress}
      disabled={disabled}
      style={[styles.choice, selected && styles.selectedChoice]}
    >
      <Text style={[styles.choiceLabel, selected && styles.selectedLabel]}>
        {label}
      </Text>
    </Pressable>
  );
}

export const errorText = (cause: unknown) =>
  cause instanceof Error
    ? cause.message
    : "Could not reach TeamDesk. Try again.";

const styles = StyleSheet.create({
  search: {
    marginBottom: 16,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 4,
    borderWidth: 1,
    borderRadius: 16,
    borderColor: "#DCE5DF",
    backgroundColor: "#FFFFFF",
  },
  searchInput: {
    minHeight: 46,
    flex: 1,
    paddingHorizontal: 12,
    fontSize: 16,
    color: "#16372F",
  },
  choice: {
    minHeight: 44,
    marginRight: 8,
    marginBottom: 4,
    justifyContent: "center",
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#EFF3EF",
  },
  selectedChoice: { backgroundColor: "#174F40" },
  choiceLabel: { fontWeight: "500", color: "#36574A" },
  selectedLabel: { fontWeight: "600", color: "#FFFFFF" },
});

export function Action({
  label,
  onPress,
  danger,
  disabled,
}: {
  label: string;
  onPress: () => void;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        actionStyles.button,
        danger && actionStyles.danger,
        (pressed || disabled) && projectStyles.pressed,
      ]}
    >
      <Text style={actionStyles.label}>{label}</Text>
    </Pressable>
  );
}

export function Notice({
  message,
  retry,
}: {
  message: string;
  retry?: () => void;
}) {
  if (!message) return null;
  return (
    <View style={actionStyles.notice}>
      <Text accessibilityRole="alert" style={actionStyles.error}>
        {message}
      </Text>
      {retry && (
        <Pressable
          accessibilityRole="button"
          onPress={retry}
          style={actionStyles.retry}
        >
          <Text style={actionStyles.error}>Retry</Text>
        </Pressable>
      )}
    </View>
  );
}
const actionStyles = StyleSheet.create({
  button: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: "#174F40",
    alignItems: "center",
    justifyContent: "center",
  },
  label: { fontWeight: "700", color: "white" },
  danger: { backgroundColor: "#853D39" },
  notice: {
    marginVertical: 6,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#FAEEEA",
  },
  error: { color: "#842F2D" },
  retry: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start" },
});
