import '../global.css'

import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import 'react-native-reanimated'
import { GestureHandlerRootView } from 'react-native-gesture-handler'

import { useColorScheme } from '@/hooks/use-color-scheme'
import { KeyboardProvider } from 'react-native-keyboard-controller'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { ModalPortal } from '@/@share/components'

export const unstable_settings = {
  anchor: '(tabs)',
}

// 路由层
export default function RootLayout() {
  return (
    <Providers>
      <Stack>
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
      <StatusBar style="auto" />
    </Providers>
  )
}

function Providers({ children }: { children: React.ReactNode }) {
  const colorScheme = useColorScheme()
  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <KeyboardProvider>
          <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
            {children}
            {/* modals */}

            {/* 挂载全局方法 */}
            <ModalPortal ref={(ref) => ((global as any).actionSheet = ref)} />
            <ModalPortal ref={(ref) => ((global as any).modal = ref)} />
            <ModalPortal ref={(ref) => ((global as any).loading = ref)} />
            <ModalPortal ref={(ref) => ((global as any).toast = ref)} />
          </ThemeProvider>
        </KeyboardProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  )
}
