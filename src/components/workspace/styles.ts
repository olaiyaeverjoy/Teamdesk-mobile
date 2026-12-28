import { StyleSheet } from "react-native";

export const projectStyles = StyleSheet.create({
  card: {
    marginBottom: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#DCE5DF",
    backgroundColor: "#FFFFFF",
  },
  pressed: { opacity: 0.75 },
  iconButton: {
    height: 44,
    width: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  choices: { flexDirection: "row", flexWrap: "wrap" },
  fieldLabel: {
    marginTop: 16,
    marginBottom: 8,
    fontSize: 14,
    fontWeight: "600",
    color: "#36574A",
  },
  field: {
    minHeight: 46,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#CCD9D1",
    backgroundColor: "#FFFFFF",
    fontSize: 16,
    color: "#16372F",
  },
});
