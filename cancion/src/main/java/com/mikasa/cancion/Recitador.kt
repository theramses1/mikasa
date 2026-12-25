package com.mikasa.cancion

import android.content.Context
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.speech.tts.TextToSpeech
import android.speech.tts.UtteranceProgressListener
import java.util.Locale

/** Recita líneas de una en una con la voz del sistema. Usar solo desde el hilo principal. */
class Recitador(
    context: Context,
    private val alPreparar: (hayVoz: Boolean) -> Unit,
    private val alTerminar: () -> Unit,
    private val alFallar: () -> Unit,
) {
    private val principal = Handler(Looper.getMainLooper())
    private var lineas: List<String> = emptyList()
    private var indice = 0

    /** Cambia en cada inicio o parada, para ignorar avisos de una lectura anterior. */
    private var turno = 0

    var velocidad = 1f

    private val tts: TextToSpeech = TextToSpeech(context.applicationContext) { estado ->
        // Se difiere porque algunos motores avisan antes de que termine el constructor.
        principal.post { alPreparar(estado == TextToSpeech.SUCCESS && configurar()) }
    }

    fun cargar(nuevas: List<String>) {
        pausar()
        lineas = nuevas
        indice = 0
    }

    fun reproducir() {
        pausar()
        if (indice >= lineas.size) indice = 0
        tts.setSpeechRate(velocidad)
        decirLinea()
    }

    fun pausar() {
        turno++
        principal.removeCallbacksAndMessages(MARCA_PAUSA)
        tts.stop()
    }

    fun rebobinar() {
        indice = 0
    }

    fun cerrar() {
        turno++
        principal.removeCallbacksAndMessages(null)
        tts.shutdown()
    }

    private fun decirLinea() {
        val resultado = tts.speak(lineas[indice], TextToSpeech.QUEUE_FLUSH, null, turno.toString())
        if (resultado != TextToSpeech.SUCCESS) alFallar()
    }

    private fun lineaTerminada() {
        indice++
        if (indice >= lineas.size) {
            alTerminar()
        } else {
            principal.postAtTime(
                ::decirLinea, MARCA_PAUSA, SystemClock.uptimeMillis() + PAUSA_ENTRE_LINEAS_MS,
            )
        }
    }

    private fun configurar(): Boolean {
        val local = Locale.getDefault()
        val candidatos = buildList {
            if (local.language == "es") add(local)
            add(Locale("es", "MX"))
            add(Locale("es", "US"))
            add(Locale("es", "ES"))
            add(Locale("es"))
        }
        val hayVoz = candidatos.any { tts.setLanguage(it) >= TextToSpeech.LANG_AVAILABLE }
        tts.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
            override fun onStart(id: String) = Unit
            override fun onDone(id: String) = siVigente(id) { lineaTerminada() }

            @Deprecated("Sustituido por onError(String, Int)")
            override fun onError(id: String) = siVigente(id) { alFallar() }
            override fun onError(id: String, codigo: Int) = siVigente(id) { alFallar() }
        })
        return hayVoz
    }

    private fun siVigente(id: String, accion: () -> Unit) {
        principal.post { if (id == turno.toString()) accion() }
    }

    private companion object {
        const val PAUSA_ENTRE_LINEAS_MS = 350L
        val MARCA_PAUSA = Any()
    }
}
