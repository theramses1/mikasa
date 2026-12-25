package com.mikasa.cancion

import android.content.Context
import org.json.JSONException
import java.io.File
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

/** Descarga las letras de LRCLIB (https://lrclib.net) y las guarda para poder jugar sin conexión. */
class RepositorioLetras(context: Context) {

    private val carpeta = File(context.filesDir, "letras")

    val catalogo: List<Cancion> =
        Letras.leerCatalogo(context.assets.open("canciones.txt").bufferedReader().use { it.readText() })

    fun estaGuardada(cancion: Cancion): Boolean = archivo(cancion).exists()

    /**
     * Líneas de la canción, o null si el servicio no tiene su letra. Bloquea: usar fuera del hilo principal.
     * @throws IOException si no hay conexión o el servicio falla.
     */
    fun obtener(cancion: Cancion): List<String>? {
        val archivo = archivo(cancion)
        val letra = if (archivo.exists()) archivo.readText() else descargar(cancion) ?: return null
        val lineas = Letras.limpiar(letra, cancion)
        if (lineas.size < MIN_LINEAS) return null
        if (!archivo.exists()) {
            carpeta.mkdirs()
            // Se escribe aparte y se renombra para no dejar nunca una letra a medias.
            val temporal = File(carpeta, "${archivo.name}.tmp")
            temporal.writeText(letra)
            temporal.renameTo(archivo)
        }
        return lineas
    }

    private fun descargar(cancion: Cancion): String? {
        val url = "https://lrclib.net/api/search" +
            "?track_name=${codificar(cancion.titulo)}&artist_name=${codificar(cancion.artista)}"
        val conexion = URL(url).openConnection() as HttpURLConnection
        try {
            conexion.connectTimeout = TIEMPO_MAXIMO_MS
            conexion.readTimeout = TIEMPO_MAXIMO_MS
            conexion.setRequestProperty("User-Agent", "AdivinaLaCancion/1.0 (Android)")
            if (conexion.responseCode != HttpURLConnection.HTTP_OK) {
                throw IOException("LRCLIB respondió ${conexion.responseCode}")
            }
            val json = conexion.inputStream.bufferedReader().use { it.readText() }
            return Letras.elegirLetra(json, cancion)
        } catch (e: JSONException) {
            // P. ej. el portal de acceso de una wifi pública, que responde HTML.
            throw IOException("Respuesta inesperada de LRCLIB", e)
        } finally {
            conexion.disconnect()
        }
    }

    private fun archivo(cancion: Cancion) =
        File(carpeta, Letras.normalizar("${cancion.artista}${cancion.titulo}") + ".txt")

    private fun codificar(texto: String) = URLEncoder.encode(texto, "UTF-8")

    private companion object {
        const val TIEMPO_MAXIMO_MS = 10_000
        const val MIN_LINEAS = 4
    }
}
