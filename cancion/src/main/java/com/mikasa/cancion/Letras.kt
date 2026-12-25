package com.mikasa.cancion

import org.json.JSONArray
import java.text.Normalizer

data class Cancion(val anio: Int, val artista: String, val titulo: String) {
    val decada: Int get() = anio / 10 * 10
}

/** Lógica pura (sin Android) para leer el catálogo y preparar las letras. */
object Letras {

    /** Cada línea del catálogo es `año|artista|título`; las que empiezan por # son comentarios. */
    fun leerCatalogo(texto: String): List<Cancion> = texto.lineSequence()
        .map { it.trim() }
        .filter { it.isNotEmpty() && !it.startsWith("#") }
        .map { linea ->
            val (anio, artista, titulo) = linea.split("|", limit = 3)
            Cancion(anio.trim().toInt(), artista.trim(), titulo.trim())
        }
        .toList()

    /** Elige, entre los resultados de búsqueda de LRCLIB, la letra que corresponde a la canción. */
    fun elegirLetra(json: String, cancion: Cancion): String? {
        val resultados = JSONArray(json)
        val titulo = normalizar(cancion.titulo)
        val artista = normalizar(cancion.artista)
        return (0 until resultados.length())
            .map { resultados.getJSONObject(it) }
            .filter { !it.optBoolean("instrumental") && !it.isNull("plainLyrics") }
            .filter { it.optString("plainLyrics").isNotBlank() }
            .filter {
                val otro = normalizar(it.optString("artistName"))
                otro.isNotEmpty() && (artista in otro || otro in artista)
            }
            .filter { titulo in normalizar(it.optString("trackName")) }
            // El título más corto evita remixes, versiones en vivo, etc.
            .minByOrNull { normalizar(it.optString("trackName")).length }
            ?.optString("plainLyrics")
    }

    /** Convierte la letra en líneas listas para recitar, sin anotaciones como [Coro] o (x2). */
    fun limpiar(letra: String, cancion: Cancion): List<String> {
        val lineas = letra.lineSequence()
            .map { it.replace(ANOTACION, " ").replace(REPETICION, " ").replace(ESPACIOS, " ").trim() }
            .filter { linea -> linea.any { it.isLetter() } && !ETIQUETA.matches(linea) }
            .toList()
        // Algunas letras empiezan con un encabezado "Artista - Título" que delataría la respuesta.
        val primera = normalizar(lineas.firstOrNull().orEmpty())
        val esEncabezado = normalizar(cancion.artista) in primera && normalizar(cancion.titulo) in primera
        return if (esEncabezado) lineas.drop(1) else lineas
    }

    fun normalizar(texto: String): String =
        Normalizer.normalize(texto.lowercase(), Normalizer.Form.NFD)
            .filter { it.isLetterOrDigit() }

    private val ANOTACION = Regex("""\[[^\]]*]""")
    private val REPETICION = Regex("""\(?\b(x\s?\d+|\d+\s?x|bis)\b\)?""", RegexOption.IGNORE_CASE)
    private val ESPACIOS = Regex("""\s+""")
    private val ETIQUETA = Regex(
        """\(?(coro|estribillo|verso|puente|intro|outro|pre-?coro|instrumental)\s*\d*\)?\s*:?""",
        RegexOption.IGNORE_CASE,
    )
}
