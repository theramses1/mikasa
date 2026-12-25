package com.mikasa.cancion

import java.io.IOException

class Ronda(val cancion: Cancion, val lineas: List<String>)

/** Reparte canciones al azar sin repetir ninguna hasta que hayan salido todas. */
class Baraja(
    private val canciones: List<Cancion>,
    private val estaGuardada: (Cancion) -> Boolean,
    private val obtener: (Cancion) -> List<String>?,
) {
    private val pendientes = ArrayDeque<Cancion>()

    /**
     * Siguiente canción con letra, o null si varias seguidas no la tienen.
     * Sin conexión, recurre a las letras ya guardadas.
     * @throws IOException si no hay conexión ni letras guardadas por salir.
     */
    @Synchronized
    fun siguiente(): Ronda? {
        repeat(MAX_INTENTOS) {
            if (pendientes.isEmpty()) pendientes.addAll(canciones.shuffled())
            val cancion = pendientes.first()
            val ronda = try {
                obtener(cancion)?.let { Ronda(cancion, it) }
            } catch (e: IOException) {
                return guardada() ?: throw e
            }
            pendientes.remove(cancion)
            if (ronda != null) return ronda
        }
        return null
    }

    private fun guardada(): Ronda? {
        val cancion = pendientes.firstOrNull(estaGuardada)
            ?: canciones.filter(estaGuardada).randomOrNull()
            ?: return null
        pendientes.remove(cancion)
        return obtener(cancion)?.let { Ronda(cancion, it) }
    }

    private companion object {
        const val MAX_INTENTOS = 8
    }
}
