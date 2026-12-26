# Connecting a garment module

This folder holds the firmware for the electronics in the Bict garment, and the
steps to get a real module sending readings to the dashboard.

`bict-module/bict-module.ino` is an Arduino sketch for an **ESP32** (any variant
with Wi-Fi). If your module uses a different board, the only parts to rewrite
are the Wi-Fi and HTTP calls; the JSON it builds stays the same.

## 1. Register the module in the dashboard

1. Sign in and open **Devices**.
2. Enter a name and the serial number printed on the module, then choose
   **Create key code**.
3. Copy the key code, e.g. `BICT-7KQ4-M2XP-9VHD-R3TW`. **It is shown only
   once.** If you lose it, use **New key** to make another.

## 2. Point the module at the dashboard

The module must be able to reach the dashboard over the network.

- **For a demo on one Wi-Fi network:** run the dashboard on a computer, put the
  module on the same Wi-Fi, and use that computer's local address, for example
  `http://192.168.1.42:3000`. Find it on macOS with:

  ```bash
  ipconfig getifaddr en0
  ```

  Start the dashboard so it accepts connections from the network, not only from
  itself:

  ```bash
  npm run dev -- -H 0.0.0.0 -p 3000
  ```

- **For anything beyond a demo:** deploy the dashboard and use its `https://`
  address. Readings are health data, so they should not travel over plain HTTP
  outside a closed test network.

## 3. Flash the sketch

Fill in the four settings at the top of `bict-module.ino`:

```cpp
static const char* WIFI_SSID     = "...";
static const char* WIFI_PASSWORD = "...";
static const char* SERVER        = "http://192.168.1.42:3000";
static const char* KEY_CODE      = "BICT-7KQ4-M2XP-9VHD-R3TW";
```

Then flash it (Arduino IDE, board "ESP32 Dev Module"), and open the serial
monitor at **115200 baud**. You should see:

```
Wi-Fi: connected, module IP 192.168.1.57
Sent. Stored by the dashboard.
```

The module appears as **Connected** on the Devices page, and its readings show
on the Live page within a couple of seconds.

As shipped, the sketch reports a normal skin temperature for all five zones, so
you can prove the link works before the sensors are wired. Add the real sensor
reads in `readSensors()`.

## 4. Turn the simulator off

While the simulator runs, it writes its own readings every 2 seconds and they
mix with the module's. Start the dashboard with:

```bash
SIMULATOR=off npm run dev -- -H 0.0.0.0 -p 3000
```

## What the module sends

One POST every 2 seconds:

```http
POST /api/ingest
Authorization: Bearer BICT-7KQ4-M2XP-9VHD-R3TW
Content-Type: application/json

{
  "zones": [
    { "id": "Z1", "skinTempC": 36.6, "heating": "off", "sensor": "ok" },
    { "id": "Z2", "skinTempC": 36.5, "heating": "on",  "sensor": "ok" },
    { "id": "Z3", "skinTempC": null, "heating": "off", "sensor": "disconnected" },
    { "id": "Z4", "skinTempC": 36.2, "heating": "off", "sensor": "ok" },
    { "id": "Z5", "skinTempC": 36.4, "heating": "off", "sensor": "ok" }
  ],
  "bpm": 128,
  "signalQuality": "good",
  "batteryPct": 88,
  "gps": { "lat": 6.1365, "lon": 1.2255, "accuracyM": 9 }
}
```

Rules the server applies:

| Field | Accepted |
| --- | --- |
| `zones` | 1 to 5 entries, ids `Z1`–`Z5` |
| `skinTempC` | 20 to 45, or `null` when the sensor gives nothing |
| `heating` | `on`, `off` or `fault` |
| `sensor` | `ok` or `disconnected` |
| `bpm` | whole number 20 to 260, or `null` |
| `signalQuality` | `good`, `poor` or `none` (`bpm` is ignored unless `good`) |
| `batteryPct` | whole number 0 to 100 |
| `gps` | optional; omit it when there is no fix |

Answers:

| Code | Meaning |
| --- | --- |
| `201` | Stored |
| `401` | Key code missing, wrong, or the module was removed |
| `422` | A value is outside the ranges above |
| `429` | More than 60 requests a minute; wait and retry |

## Alerts the dashboard raises from these readings

Thresholds live in `src/lib/thresholds.ts`. **They are placeholders and must be
validated by health professionals before any real use.**

| Condition | Alert |
| --- | --- |
| Zone below 35.5 °C | Low skin temperature (priority) |
| Zone above 37.5 °C | High skin temperature (priority) |
| `sensor: "disconnected"` | Skin sensor disconnected (warning) |
| `heating: "fault"` | Heating element fault (priority) |
| Heart rate under 100 or over 180 | Heart rate out of range (priority) |
| `signalQuality` not `good` | Insufficient signal quality (info) |
| Battery 20 % or less | Battery low (warning) |
| No GPS | Position unavailable (info) |

An alert opens on the first reading that meets its condition and clears by
itself on the first reading that does not.
