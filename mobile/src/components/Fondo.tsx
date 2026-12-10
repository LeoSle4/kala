import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { color } from '../theme'

// Un fondo plano color hueso: sin degradado, para que el contenido sea el protagonista de la pantalla.
export function Fondo({ children }: { children: ReactNode }) {
  return (
    <View style={estilos.fondo}>
      <SafeAreaView style={estilos.seguro}>{children}</SafeAreaView>
    </View>
  )
}

const estilos = StyleSheet.create({ fondo: { flex: 1, backgroundColor: color.nieblaAlta }, seguro: { flex: 1 } })
