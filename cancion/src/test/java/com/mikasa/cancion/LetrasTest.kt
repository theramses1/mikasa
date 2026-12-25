package com.mikasa.cancion

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File
import java.io.IOException

// Los textos de estas pruebas son inventados, no letras reales.
class LetrasTest {

    private val cancion = Cancion(1999, "Los Inventados", "Canción de prueba")

    @Test
    fun `el catalogo es valido y cubre todas las decadas`() {
        val catalogo = Letras.leerCatalogo(File("src/main/assets/canciones.txt").readText())
        assertEquals(setOf(1980, 1990, 2000, 2010, 2020), catalogo.map { it.decada }.toSet())
        assertEquals(catalogo.size, catalogo.map { Letras.normalizar(it.artista + it.titulo) }.toSet().size)
        assertTrue(catalogo.all { it.artista.isNotBlank() && it.titulo.isNotBlank() })
    }

    @Test
    fun `limpia anotaciones y encabezado`() {
        val letra = """
            Los Inventados - Canción de Prueba

            [Coro]
            uno dos tres (x2)
            Estribillo:
            cuatro   cinco
            ♪
            (eco) seis
        """.trimIndent()
        assertEquals(listOf("uno dos tres", "cuatro cinco", "(eco) seis"), Letras.limpiar(letra, cancion))
    }

    @Test
    fun `elige la version original del artista correcto`() {
        val json = """[
            {"trackName":"Cancion de Prueba","artistName":"Otra Banda","instrumental":false,"plainLyrics":"mal"},
            {"trackName":"Canción de prueba (En vivo)","artistName":"Los Inventados","instrumental":false,"plainLyrics":"vivo"},
            {"trackName":"Canción de prueba","artistName":"Los Inventados","instrumental":true,"plainLyrics":null},
            {"trackName":"Cancion de prueba","artistName":"LOS INVENTADOS feat. X","instrumental":false,"plainLyrics":"bien"}
        ]"""
        assertEquals("bien", Letras.elegirLetra(json, cancion))
        assertNull(Letras.elegirLetra("[]", cancion))
    }

    @Test
    fun `la baraja no repite hasta agotar y salta las que no tienen letra`() {
        val canciones = (1..6).map { Cancion(1980 + it, "A$it", "T$it") }
        val baraja = Baraja(canciones, { false }) { if (it.titulo == "T3") null else listOf(it.titulo) }
        val salidas = List(5) { baraja.siguiente()!!.cancion.titulo }
        assertEquals(setOf("T1", "T2", "T4", "T5", "T6"), salidas.toSet())
    }

    @Test
    fun `sin conexion usa las guardadas`() {
        val canciones = (1..6).map { Cancion(1980 + it, "A$it", "T$it") }
        val baraja = Baraja(canciones, { it.titulo == "T4" }) {
            if (it.titulo == "T4") listOf("ok") else throw IOException()
        }
        repeat(3) { assertEquals("T4", baraja.siguiente()!!.cancion.titulo) }
    }

    @Test(expected = IOException::class)
    fun `sin conexion ni guardadas falla`() {
        Baraja(listOf(cancion), { false }) { throw IOException() }.siguiente()
    }
}
