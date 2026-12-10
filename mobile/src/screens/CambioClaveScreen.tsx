import { useState } from 'react'
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput } from 'react-native'
import { api, ErrorApi } from '../api/cliente'
import { Boton } from '../components/Boton'
import { Fondo } from '../components/Fondo'
import { color, fuente, radio } from '../theme'

const MINIMO = 12

interface Props {
  alVolver: () => void
  // Cambiar la contraseña revoca todas las sesiones en el servidor, así que la app vuelve al login.
  alTerminar: () => void
}

export function CambioClaveScreen({ alVolver, alTerminar }: Props) {
  const [actual, setActual] = useState('')
  const [nueva, setNueva] = useState('')
  const [repetida, setRepetida] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  function validar(): string | null {
    if (nueva.length < MINIMO) return `La contraseña nueva necesita al menos ${MINIMO} caracteres.`
    if (nueva !== repetida) return 'Las contraseñas nuevas no coinciden.'
    if (nueva === actual) return 'La contraseña nueva debe ser distinta de la actual.'
    return null
  }

  // FORMULARIO «Cambiar mi contraseña»: valida las claves en el teléfono y envía la actual y la nueva con
  // api.cambiarClave (PUT /api/usuarios/me/clave). Si sale bien llama a alTerminar() para volver al login.
  async function enviar() {
    const problema = validar()
    if (problema) return setError(problema)
    setError(null)
    setEnviando(true)
    try {
      await api.cambiarClave(actual, nueva)
      alTerminar()
    } catch (e) {
      // Tras un refresh exitoso, un 401 aquí significa que la contraseña actual era incorrecta, no que la sesión venció.
      if (e instanceof ErrorApi && e.estado === 401) setError('La contraseña actual no coincide.')
      else setError(e instanceof Error ? e.message : 'No pudimos cambiar tu contraseña.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Fondo>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={estilos.flex}>
        <ScrollView contentContainerStyle={estilos.cuerpo} keyboardShouldPersistTaps="handled">
          <Text style={estilos.titulo} accessibilityRole="header">Cambiar mi contraseña</Text>
          <Text style={estilos.texto}>Al cambiarla, tendrás que entrar de nuevo en tus dispositivos.</Text>
          <Text style={estilos.etiqueta}>Contraseña actual</Text>
          <TextInput style={estilos.campo} value={actual} onChangeText={setActual} secureTextEntry autoComplete="current-password" textContentType="password" accessibilityLabel="Contraseña actual" />
          <Text style={estilos.etiqueta}>Contraseña nueva</Text>
          <TextInput style={estilos.campo} value={nueva} onChangeText={setNueva} secureTextEntry autoComplete="new-password" textContentType="newPassword" accessibilityLabel="Contraseña nueva" />
          <Text style={estilos.ayuda}>Al menos {MINIMO} caracteres.</Text>
          <Text style={estilos.etiqueta}>Repite la contraseña nueva</Text>
          <TextInput style={estilos.campo} value={repetida} onChangeText={setRepetida} secureTextEntry autoComplete="new-password" textContentType="newPassword" accessibilityLabel="Repite la contraseña nueva" />
          {error && <Text style={estilos.error} accessibilityRole="alert">{error}</Text>}
          <Boton texto={enviando ? 'Guardando…' : 'Guardar contraseña'} alPulsar={() => void enviar()} deshabilitado={enviando || !actual || !nueva || !repetida} />
          <Boton texto="Volver" variante="secundario" alPulsar={alVolver} deshabilitado={enviando} />
        </ScrollView>
      </KeyboardAvoidingView>
    </Fondo>
  )
}

const estilos = StyleSheet.create({
  flex: { flex: 1 },
  cuerpo: { padding: 20, gap: 8, paddingBottom: 40 },
  titulo: { fontFamily: fuente.negrita, fontSize: 30, color: color.tinta, marginTop: 8 },
  texto: { fontFamily: fuente.regular, fontSize: 18, lineHeight: 26, color: color.tintaSuave, marginBottom: 8 },
  etiqueta: { fontFamily: fuente.semi, fontSize: 16, color: color.tinta, marginTop: 8 },
  ayuda: { fontFamily: fuente.regular, fontSize: 15, color: color.tintaSuave },
  campo: { minHeight: 52, borderRadius: radio.boton, borderWidth: 1, borderColor: color.tintaTenue, backgroundColor: color.blanco, paddingHorizontal: 14, fontFamily: fuente.regular, fontSize: 18, color: color.tinta },
  error: { fontFamily: fuente.semi, fontSize: 16, color: color.error, marginTop: 8 },
})
