import Ionicons from '@expo/vector-icons/Ionicons'
import * as Blur from 'expo-blur'
import { usePathname } from 'expo-router'
import type { TabTriggerSlotProps } from 'expo-router/ui'
import { forwardRef, useEffect, useRef, useState, type RefObject } from 'react'
import {
  AccessibilityInfo, Animated, I18nManager, Platform, Pressable, StyleSheet,
  Text, useWindowDimensions, View, type ViewProps,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

export const destinations = [
  { name: 'home', href: '/dashboard', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { name: 'tasks', href: '/tasks', label: 'Tasks', icon: 'checkbox-outline', activeIcon: 'checkbox' },
  { name: 'projects', href: '/projects', label: 'Projects', icon: 'folder-outline', activeIcon: 'folder' },
  { name: 'me', href: '/me', label: 'Me', icon: 'person-circle-outline', activeIcon: 'person-circle' },
] as const

// Expo SDK 55+ exposes an Android blur target. Earlier Android builds use a tinted surface.
const androidTarget = Platform.OS === 'android'
  ? (Blur as typeof Blur & { BlurTargetView?: typeof View }).BlurTargetView
  : undefined
export const DockContent = androidTarget ?? View

export function useDockMetrics() {
  const { bottom } = useSafeAreaInsets()
  const { fontScale } = useWindowDimensions()
  const height = 62 + Math.ceil(14 * Math.max(0, Math.min(fontScale, 1.6) - 1))
  const offset = Math.max(bottom, 8) + 4
  return { height, offset, clearance: height + offset + 20 }
}

type DockProps = ViewProps & { target: RefObject<View | null> }

export const GlassDock = forwardRef<View, DockProps>(function GlassDock({ children, style, target, ...props }, ref) {
  const { height, offset } = useDockMetrics()
  const { left, right } = useSafeAreaInsets()
  const path = usePathname()
  const index = Math.max(0, destinations.findIndex(tab => path === tab.href || path.startsWith(tab.href + '/')))
  const [width, setWidth] = useState(0)
  const [reduceMotion, setReduceMotion] = useState(true)
  const position = useRef(new Animated.Value(index)).current

  useEffect(() => {
    let mounted = true
    void AccessibilityInfo.isReduceMotionEnabled().then(value => { if (mounted) setReduceMotion(value) })
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion)
    return () => { mounted = false; sub.remove() }
  }, [])

  useEffect(() => {
    if (reduceMotion) { position.setValue(index); return }
    const animation = Animated.spring(position, {
      toValue: index, stiffness: 290, damping: 28, mass: 0.8, useNativeDriver: Platform.OS !== 'web',
    })
    animation.start()
    return () => animation.stop()
  }, [index, position, reduceMotion])

  const slot = width / destinations.length
  const blurProps = androidTarget ? { blurTarget: target, blurMethod: 'dimezisBlurViewSdk31Plus' as const } : {}
  return (
    <View ref={ref} {...props} pointerEvents="box-none"
      style={[style, styles.anchor, { bottom: offset, left: left + 16, right: right + 16 }]}>
      <View style={[styles.shadow, { height }]}>
        <View style={styles.glass}>
          <Blur.BlurView {...blurProps} pointerEvents="none" tint="light" intensity={60} style={StyleSheet.absoluteFill} />
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.wash]} />
          <View style={styles.track} accessibilityRole="tablist" onLayout={e => setWidth(e.nativeEvent.layout.width)}>
            {width > 0 && <Animated.View pointerEvents="none" style={[styles.lens, {
              width: slot, transform: [{ translateX: Animated.multiply(position, I18nManager.isRTL ? -slot : slot) }],
            }]} />}
            {children}
          </View>
        </View>
      </View>
    </View>
  )
})

type ButtonProps = Partial<TabTriggerSlotProps> & { item: (typeof destinations)[number] }
export const GlassButton = forwardRef<View, ButtonProps>(function GlassButton({ item, isFocused, ...props }, ref) {
  const color = isFocused ? '#11533E' : '#425B54'
  return (
    <Pressable {...props} ref={ref} accessibilityRole="tab" accessibilityLabel={item.label}
      accessibilityState={{ selected: !!isFocused }} style={styles.button}>
      <Ionicons name={isFocused ? item.activeIcon : item.icon} size={22} color={color} />
      <Text numberOfLines={1} maxFontSizeMultiplier={1.6} style={[styles.label, { color }]}>{item.label}</Text>
    </Pressable>
  )
})

const styles = StyleSheet.create({
  anchor: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  shadow: { width: '100%', maxWidth: 490, borderRadius: 34, backgroundColor: 'rgba(243,251,246,0.30)',
    shadowColor: '#12382E', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.18, shadowRadius: 12, elevation: 5 },
  glass: { flex: 1, borderRadius: 34, borderWidth: 1, borderColor: 'rgba(255,255,255,0.98)', overflow: 'hidden', padding: 4 },
  wash: { backgroundColor: Platform.OS === 'android' ? 'rgba(240,248,243,0.85)' : 'rgba(245,251,247,0.65)' },
  track: { flex: 1, flexDirection: 'row' },
  lens: { position: 'absolute', start: 0, top: 0, bottom: 0, borderRadius: 28, borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.95)', backgroundColor: 'rgba(164,219,194,0.69)' },
  button: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', gap: 2 },
  label: { fontSize: 11, fontWeight: '600' },
})
