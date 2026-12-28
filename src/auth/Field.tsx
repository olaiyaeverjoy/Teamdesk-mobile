import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native'

type Props = TextInputProps & {
  label: string
  onToggleVisibility?: () => void
}

export default function Field({ label, onToggleVisibility, ...input }: Props) {
  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <TextInput
          accessibilityLabel={label}
          autoCorrect={false}
          placeholderTextColor="#68788c"
          {...input}
          style={styles.input}
        />
        {onToggleVisibility && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={input.secureTextEntry ? 'Show passwords' : 'Hide passwords'}
            disabled={input.editable === false}
            onPress={onToggleVisibility}
            style={styles.toggle}
          >
            <Text style={styles.label}>{input.secureTextEntry ? 'Show' : 'Hide'}</Text>
          </Pressable>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  group: { gap: 6 },
  label: { fontSize: 14, fontWeight: '600', color: '#253851' },
  row: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#b9c6d1', borderRadius: 10 },
  input: { flex: 1, minHeight: 48, paddingHorizontal: 12, fontSize: 16, color: '#14283f' },
  toggle: { minHeight: 48, paddingHorizontal: 12, justifyContent: 'center' },
})
