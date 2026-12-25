package com.mikasa.cancion

import android.media.AudioManager
import android.os.Bundle
import android.view.WindowManager
import androidx.activity.addCallback
import androidx.annotation.StringRes
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.children
import androidx.core.view.isVisible
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.lifecycleScope
import com.google.android.material.chip.Chip
import com.google.android.material.snackbar.Snackbar
import com.mikasa.cancion.databinding.ActivityMainBinding
import kotlinx.coroutines.Deferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.async
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.IOException

class MainActivity : AppCompatActivity() {

    private enum class Estado { INICIO, CARGANDO, RECITANDO, PAUSA, FIN, REVELADA, ERROR }

    private lateinit var vista: ActivityMainBinding
    private lateinit var repositorio: RepositorioLetras
    private lateinit var recitador: Recitador
    private lateinit var baraja: Baraja

    private var estado = Estado.INICIO
    private var ronda: Ronda? = null
    private var carga: Job? = null

    /** La próxima canción se descarga mientras suena la actual, para no hacer esperar. */
    private var proxima: Deferred<Ronda?>? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        vista = ActivityMainBinding.inflate(layoutInflater)
        setContentView(vista.root)
        volumeControlStream = AudioManager.STREAM_MUSIC

        repositorio = RepositorioLetras(this)
        vista.empezar.isEnabled = false
        recitador = Recitador(
            context = this,
            alPreparar = { hayVoz ->
                vista.empezar.isEnabled = hayVoz
                if (!hayVoz) avisar(R.string.error_voz, Snackbar.LENGTH_INDEFINITE)
            },
            alTerminar = { mostrar(Estado.FIN) },
            alFallar = {
                mostrar(Estado.PAUSA)
                avisar(R.string.error_reproduccion)
            },
        )

        crearDecadas()
        vista.empezar.setOnClickListener { empezar() }
        vista.siguiente.setOnClickListener { siguiente() }
        vista.revelar.setOnClickListener { revelar() }
        vista.pausa.setOnClickListener { if (estado == Estado.RECITANDO) pausar() else recitar() }
        vista.repetir.setOnClickListener {
            recitador.rebobinar()
            recitar()
        }
        onBackPressedDispatcher.addCallback(this) {
            if (estado == Estado.INICIO) finish() else volverAlInicio()
        }
        mostrar(Estado.INICIO)
    }

    override fun onStop() {
        super.onStop()
        if (estado == Estado.RECITANDO) pausar()
    }

    override fun onDestroy() {
        recitador.cerrar()
        super.onDestroy()
    }

    private fun crearDecadas() {
        repositorio.catalogo.map { it.decada }.distinct().sorted().forEach { decada ->
            val chip = Chip(this).apply {
                text = if (decada < 2000) "${decada % 100}s" else "${decada}s"
                tag = decada
                isCheckable = true
                setChipBackgroundColorResource(R.color.chip_fondo)
                setTextColor(getColorStateList(R.color.chip_texto))
                isChecked = true
            }
            vista.decadas.addView(chip)
        }
    }

    private fun empezar() {
        val decadas = vista.decadas.children.filter { (it as Chip).isChecked }.map { it.tag as Int }.toSet()
        if (decadas.isEmpty()) {
            avisar(R.string.error_decadas)
            return
        }
        recitador.velocidad = vista.velocidad.value
        baraja = Baraja(
            repositorio.catalogo.filter { it.decada in decadas },
            repositorio::estaGuardada,
            repositorio::obtener,
        )
        siguiente()
    }

    private fun siguiente() {
        recitador.pausar()
        mostrar(Estado.CARGANDO)
        carga = lifecycleScope.launch {
            val adelantada = proxima
            proxima = null
            try {
                val nueva = adelantada?.await() ?: withContext(Dispatchers.IO) { baraja.siguiente() }
                if (nueva == null) {
                    mostrarError(R.string.error_sin_letra)
                    return@launch
                }
                ronda = nueva
                recitador.cargar(nueva.lineas)
                proxima = adelantar()
                // Si la app quedó en segundo plano mientras cargaba, no empieza a hablar sola.
                if (lifecycle.currentState.isAtLeast(Lifecycle.State.STARTED)) {
                    recitar()
                } else {
                    mostrar(Estado.PAUSA)
                }
            } catch (e: IOException) {
                mostrarError(R.string.error_red)
            }
        }
    }

    private fun adelantar(): Deferred<Ronda?> {
        val actual = baraja
        return lifecycleScope.async(Dispatchers.IO) {
            // Un fallo aquí no se muestra: se reintenta cuando pidan la siguiente.
            try {
                actual.siguiente()
            } catch (e: IOException) {
                null
            }
        }
    }

    private fun recitar() {
        mostrar(Estado.RECITANDO)
        recitador.reproducir()
    }

    private fun pausar() {
        recitador.pausar()
        mostrar(Estado.PAUSA)
    }

    private fun revelar() {
        recitador.pausar()
        mostrar(Estado.REVELADA)
    }

    private fun volverAlInicio() {
        carga?.cancel()
        proxima?.cancel()
        proxima = null
        recitador.pausar()
        mostrar(Estado.INICIO)
    }

    private fun mostrarError(@StringRes mensaje: Int) {
        mostrar(Estado.ERROR)
        vista.estado.setText(mensaje)
    }

    private fun mostrar(nuevo: Estado) {
        estado = nuevo
        val hayRonda = nuevo in setOf(Estado.RECITANDO, Estado.PAUSA, Estado.FIN)
        val revelada = nuevo == Estado.REVELADA

        vista.panelInicio.isVisible = nuevo == Estado.INICIO
        vista.panelJuego.isVisible = nuevo != Estado.INICIO
        vista.cargando.isVisible = nuevo == Estado.CARGANDO
        vista.controles.isVisible = hayRonda
        vista.revelar.isVisible = hayRonda
        vista.siguiente.isEnabled = nuevo != Estado.CARGANDO
        vista.siguiente.setText(if (nuevo == Estado.ERROR) R.string.reintentar else R.string.siguiente)
        vista.pausa.setText(if (nuevo == Estado.RECITANDO) R.string.pausa else R.string.continuar)
        vista.pausa.isEnabled = nuevo != Estado.FIN

        vista.titulo.isVisible = revelada
        vista.artista.isVisible = revelada
        val cancion = ronda?.cancion
        if (revelada && cancion != null) {
            vista.titulo.text = cancion.titulo
            vista.artista.text = getString(R.string.artista_anio, cancion.artista, cancion.anio)
        }

        when (nuevo) {
            Estado.CARGANDO -> vista.estado.setText(R.string.buscando)
            Estado.RECITANDO -> vista.estado.setText(R.string.escuchen)
            Estado.PAUSA -> vista.estado.setText(R.string.en_pausa)
            Estado.FIN -> vista.estado.setText(R.string.fin_letra)
            Estado.REVELADA -> vista.estado.setText(R.string.era)
            Estado.INICIO, Estado.ERROR -> Unit
        }

        if (nuevo == Estado.RECITANDO || nuevo == Estado.CARGANDO) {
            window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        } else {
            window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        }
    }

    private fun avisar(@StringRes mensaje: Int, duracion: Int = Snackbar.LENGTH_LONG) {
        Snackbar.make(vista.root, mensaje, duracion).setTextMaxLines(5).show()
    }
}
