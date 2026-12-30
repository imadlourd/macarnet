package expo.modules.proximity

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

// what: proximity sensor readings as { near, t } events, listened to only between start and stop.
class ProximityModule : Module(), SensorEventListener {
  private var started = false
  private var foreground = true
  // why: the manager the listener was registered on; the context may be gone by the time it must be unregistered.
  private var listeningOn: SensorManager? = null

  private val sensorManager: SensorManager?
    get() = appContext.reactContext?.getSystemService(Context.SENSOR_SERVICE) as? SensorManager

  private val sensor: Sensor?
    get() = sensorManager?.getDefaultSensor(Sensor.TYPE_PROXIMITY)

  override fun definition() = ModuleDefinition {
    Name("Proximity")

    Events("onChange")

    Function("isAvailable") { sensor != null }

    Function("start") { setStarted(true) }

    Function("stop") { setStarted(false) }

    // why: Cook mode stays focused while the app is in the background; the sensor must not run there.
    OnActivityEntersBackground { setForeground(false) }

    OnActivityEntersForeground { setForeground(true) }

    OnDestroy { setStarted(false) }
  }

  // why: start and stop come from the JS thread, background and foreground from the main thread.
  @Synchronized
  private fun setStarted(on: Boolean) {
    started = on
    if (on && foreground) listen() else unlisten()
  }

  @Synchronized
  private fun setForeground(on: Boolean) {
    foreground = on
    if (on && started) listen() else unlisten()
  }

  private fun listen() {
    if (listeningOn != null) return
    val manager = sensorManager ?: return
    val proximity = manager.getDefaultSensor(Sensor.TYPE_PROXIMITY) ?: return
    if (manager.registerListener(this, proximity, SensorManager.SENSOR_DELAY_NORMAL)) listeningOn = manager
  }

  private fun unlisten() {
    listeningOn?.unregisterListener(this)
    listeningOn = null
  }

  override fun onSensorChanged(event: SensorEvent) {
    // why: many sensors only report 0 or their maximum range, so anything below the maximum counts as covered.
    val near = event.values[0] < event.sensor.maximumRange
    sendEvent("onChange", mapOf("near" to near, "t" to event.timestamp / 1_000_000.0))
  }

  override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) = Unit
}
