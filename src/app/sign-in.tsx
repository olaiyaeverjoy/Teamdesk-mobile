import { LinearGradient } from "expo-linear-gradient";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { login, signup } from "../auth/authService";
import Field from "../auth/Field";
import { emptyForm, validate, type AuthForm, type Mode } from "../auth/form";
import TeamPicker from "../auth/TeamPicker";

export default function AuthScreen() {
  const [mode, setMode] = useState<Mode>("login");
  const [form, setForm] = useState<AuthForm>(emptyForm);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const opacity = useRef(new Animated.Value(1)).current;
  const sending = useRef(false);
  const isSignup = mode === "signup";
  const locked = busy || switching;
  const submitDisabled = locked || !form.email.trim() || !form.password;

  useEffect(() => {
    const enter = Animated.timing(opacity, {
      toValue: 1,
      duration: 180,
      useNativeDriver: true,
    });
    enter.start();
    return () => opacity.stopAnimation();
  }, [mode, opacity]);

  function changeMode(next: Mode, message = "") {
    if (next === mode || switching) return;
    Keyboard.dismiss();
    setSwitching(true);
    Animated.timing(opacity, {
      toValue: 0,
      duration: 120,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (!finished) return;
      setForm((previous) => ({ ...emptyForm, email: previous.email.trim() }));
      setShowPassword(false);
      setError("");
      setNotice(message);
      setMode(next);
      setSwitching(false);
    });
  }

  function update<K extends keyof AuthForm>(field: K, value: AuthForm[K]) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setError("");
    setNotice("");
  }

  async function submit() {
    if (sending.current || switching) return;
    Keyboard.dismiss();
    const problem = validate(mode, form);
    setError(problem);
    setNotice("");
    if (problem) return;

    sending.current = true;
    setBusy(true);
    try {
      if (isSignup) {
        await signup({ ...form, teamName: form.team?.name ?? "" });
        changeMode(
          "login",
          "Registration successful. Log in with your email and password.",
        );
      } else {
        await login(form);
        // The session change makes the dashboard route available automatically.
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not reach TeamDesk. Try again.",
      );
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    <LinearGradient
      colors={["#e6f2f7", "#f4f8fb"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.fill}
    >
      <SafeAreaView style={styles.fill}>
        <KeyboardAvoidingView
          style={styles.fill}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.page}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.card}>
              <Text style={styles.brand}>
                Team<Text style={styles.accent}>Desk</Text>
              </Text>
              <View style={styles.tabs}>
                {(["login", "signup"] as const).map((item) => (
                  <Pressable
                    key={item}
                    accessibilityRole="tab"
                    accessibilityState={{
                      selected: mode === item,
                      disabled: locked,
                    }}
                    disabled={locked}
                    onPress={() => changeMode(item)}
                    style={[styles.tab, item === mode && styles.activeTab]}
                  >
                    <Text
                      style={[styles.tabText, item === mode && styles.white]}
                    >
                      {item === "login" ? "Log In" : "Sign Up"}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Animated.View style={[styles.form, { opacity }]}>
                <Text accessibilityRole="header" style={styles.heading}>
                  {isSignup ? "Create an account" : "Welcome back"}
                </Text>
                {notice ? (
                  <Text accessibilityLiveRegion="polite" style={styles.notice}>
                    {notice}
                  </Text>
                ) : null}
                {isSignup && (
                  <>
                    <Field
                      label="First name"
                      autoComplete="given-name"
                      autoCapitalize="words"
                      editable={!locked}
                      value={form.firstName}
                      onChangeText={(v) => update("firstName", v)}
                    />
                    <Field
                      label="Last name"
                      autoComplete="family-name"
                      autoCapitalize="words"
                      editable={!locked}
                      value={form.lastName}
                      onChangeText={(v) => update("lastName", v)}
                    />
                  </>
                )}
                <Field
                  label="Email"
                  autoComplete="email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={!locked}
                  value={form.email}
                  onChangeText={(v) => update("email", v)}
                />
                <Field
                  label="Password"
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  autoCapitalize="none"
                  secureTextEntry={!showPassword}
                  editable={!locked}
                  value={form.password}
                  onChangeText={(v) => update("password", v)}
                  onToggleVisibility={() => setShowPassword((shown) => !shown)}
                />
                {isSignup && (
                  <>
                    <Field
                      label="Confirm password"
                      autoComplete="new-password"
                      autoCapitalize="none"
                      secureTextEntry={!showPassword}
                      editable={!locked}
                      value={form.confirmPassword}
                      onChangeText={(v) => update("confirmPassword", v)}
                    />
                    <TeamPicker
                      value={form.team}
                      disabled={locked}
                      onChange={(team) => update("team", team)}
                    />
                  </>
                )}
                {error ? (
                  <Text accessibilityRole="alert" style={styles.error}>
                    {error}
                  </Text>
                ) : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={isSignup ? "Sign up" : "Log in"}
                  accessibilityState={{ disabled: submitDisabled, busy }}
                  disabled={submitDisabled}
                  onPress={submit}
                  style={[styles.button, submitDisabled && styles.muted]}
                >
                  {busy ? (
                    <ActivityIndicator color="white" />
                  ) : (
                    <Text style={styles.buttonText}>
                      {isSignup ? "Sign Up" : "Log In"}
                    </Text>
                  )}
                </Pressable>
                {isSignup && (
                  <Pressable
                    accessibilityRole="button"
                    disabled={locked}
                    onPress={() => changeMode("login")}
                  >
                    <Text style={styles.link}>
                      Already have an account? Log in
                    </Text>
                  </Pressable>
                )}
              </Animated.View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const navy = "#0B1F3A";
const styles = StyleSheet.create({
  fill: { flex: 1 },
  page: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
  },
  card: {
    width: "100%",
    maxWidth: 440,
    gap: 20,
    padding: 24,
    borderRadius: 22,
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#d9e4eb",
  },
  brand: { textAlign: "center", fontSize: 30, fontWeight: "800", color: navy },
  accent: { color: "#ef761e" },
  tabs: {
    flexDirection: "row",
    padding: 4,
    backgroundColor: "#e8edf2",
    borderRadius: 30,
  },
  tab: {
    flex: 1,
    minHeight: 42,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 24,
  },
  activeTab: { backgroundColor: navy },
  tabText: { fontSize: 15, fontWeight: "600", color: "#40526a" },
  white: { color: "white" },
  form: { gap: 15 },
  heading: { fontSize: 22, fontWeight: "700", color: navy },
  notice: { color: "#176145" },
  error: { color: "#9c242a" },
  button: {
    minHeight: 50,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: navy,
    borderRadius: 12,
  },
  muted: { opacity: 0.7 },
  buttonText: { color: "white", fontSize: 16, fontWeight: "700" },
  link: { textAlign: "center", fontSize: 14, paddingVertical: 8, color: navy },
});
