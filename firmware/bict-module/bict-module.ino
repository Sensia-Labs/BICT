/*
 * Bict garment module — sends readings to the Bict dashboard.
 *
 * Board:    ESP32 (any variant with Wi-Fi). Arduino IDE / arduino-cli.
 * Protocol: POST <SERVER>/api/ingest, with the module's key code as a
 *           bearer token. The server answers 201 when the reading is stored.
 *
 * Before flashing, fill in the four settings below. The key code comes from
 * the Devices page of the dashboard; it is shown only once, so copy it then.
 *
 * Where to add your sensors: readSensors(). Everything else can stay as is.
 */

#include <WiFi.h>
#include <HTTPClient.h>

// ---------------------------------------------------------------- settings
static const char* WIFI_SSID     = "YOUR_WIFI_NAME";
static const char* WIFI_PASSWORD = "YOUR_WIFI_PASSWORD";

// The dashboard address. On the same Wi-Fi during a demo this is the
// computer's local IP, e.g. "http://192.168.1.42:3000". Once the dashboard is
// online, use its https:// address instead.
static const char* SERVER = "http://192.168.1.42:3000";

// The key code from the Devices page, e.g. "BICT-7KQ4-M2XP-9VHD-R3TW".
static const char* KEY_CODE = "BICT-XXXX-XXXX-XXXX-XXXX";

static const unsigned long SEND_EVERY_MS = 2000;  // one reading every 2 s

// ------------------------------------------------------------ sensor model
// One entry per garment zone. Keep the five ids: the dashboard expects them.
struct Zone {
  const char* id;
  float  skinTempC;   // °C, or NAN when the sensor gives nothing
  bool   heating;     // is the heating element on for this zone
  bool   heatingFault;
  bool   sensorOk;
};

Zone zones[5] = {
  { "Z1", NAN, false, false, true },  // front trunk
  { "Z2", NAN, false, false, true },  // back trunk
  { "Z3", NAN, false, false, true },  // upper limbs
  { "Z4", NAN, false, false, true },  // lower limbs
  { "Z5", NAN, false, false, true },  // other zone
};

int   bpm          = -1;      // -1 when there is no usable beat
int   batteryPct   = 100;
bool  signalGood   = true;    // heart-rate signal usable
bool  gpsFix       = false;
float gpsLat = 0, gpsLon = 0, gpsAccuracyM = 0;

/*
 * Read the real hardware here.
 *
 * This placeholder holds every zone at a normal skin temperature so you can
 * check the link to the dashboard before the sensors are wired. Replace each
 * line with your own sensor reads, for example:
 *
 *   zones[0].skinTempC = ds18b20.getTempCByIndex(0);     // DS18B20 chain
 *   zones[0].sensorOk  = !isnan(zones[0].skinTempC);
 *   bpm                = particleSensor.getHeartRate();  // MAX30102
 *   batteryPct         = map(analogRead(34), 1700, 2400, 0, 100);
 *
 * Set sensorOk to false for a zone whose sensor does not answer: the
 * dashboard then raises a "skin sensor disconnected" alert for that zone.
 */
void readSensors() {
  for (int i = 0; i < 5; i++) {
    zones[i].skinTempC = 36.4;
    zones[i].sensorOk  = true;
    zones[i].heating   = false;
  }
  bpm        = 125;
  signalGood = true;
  batteryPct = 100;
  gpsFix     = false;
}

// ------------------------------------------------------------------ JSON
// Built by hand so the sketch needs no extra library.
static void appendZone(String& out, const Zone& z, bool last) {
  out += "{\"id\":\"";
  out += z.id;
  out += "\",\"skinTempC\":";
  if (z.sensorOk && !isnan(z.skinTempC)) out += String(z.skinTempC, 1);
  else                                   out += "null";
  out += ",\"heating\":\"";
  out += z.heatingFault ? "fault" : (z.heating ? "on" : "off");
  out += "\",\"sensor\":\"";
  out += z.sensorOk ? "ok" : "disconnected";
  out += "\"}";
  if (!last) out += ",";
}

static String buildBody() {
  String body = "{\"zones\":[";
  for (int i = 0; i < 5; i++) appendZone(body, zones[i], i == 4);
  body += "],\"bpm\":";
  body += (signalGood && bpm > 0) ? String(bpm) : "null";
  body += ",\"signalQuality\":\"";
  body += signalGood ? "good" : "poor";
  body += "\",\"batteryPct\":";
  body += String(constrain(batteryPct, 0, 100));
  if (gpsFix) {
    body += ",\"gps\":{\"lat\":" + String(gpsLat, 6) +
            ",\"lon\":" + String(gpsLon, 6) +
            ",\"accuracyM\":" + String(gpsAccuracyM, 1) + "}";
  }
  body += "}";
  return body;
}

// ------------------------------------------------------------------- Wi-Fi
static void connectWifi() {
  if (WiFi.status() == WL_CONNECTED) return;
  Serial.print("Wi-Fi: connecting to ");
  Serial.println(WIFI_SSID);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) {
    delay(500);
    Serial.print(".");
  }
  Serial.println();
  if (WiFi.status() == WL_CONNECTED) {
    Serial.print("Wi-Fi: connected, module IP ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("Wi-Fi: failed, will retry");
  }
}

// -------------------------------------------------------------------- send
// Returns the extra delay the server asked for, in ms (0 normally).
static unsigned long sendReading() {
  if (WiFi.status() != WL_CONNECTED) { connectWifi(); return 0; }

  HTTPClient http;
  String url = String(SERVER) + "/api/ingest";
  if (!http.begin(url)) {
    Serial.println("HTTP: bad server address");
    return 2000;
  }
  http.setTimeout(5000);
  http.addHeader("Content-Type", "application/json");
  http.addHeader("Authorization", String("Bearer ") + KEY_CODE);

  String body = buildBody();
  int code = http.POST(body);
  unsigned long extraDelay = 0;

  if (code == 201) {
    Serial.println("Sent. Stored by the dashboard.");
  } else if (code == 401) {
    Serial.println("Refused (401): the key code is wrong or the module was removed.");
    extraDelay = 10000;                       // stop hammering a dead key
  } else if (code == 422) {
    Serial.print("Refused (422): a value is out of range. ");
    Serial.println(http.getString());
  } else if (code == 429) {
    Serial.println("Too many requests (429): slowing down.");
    extraDelay = 5000;
  } else if (code > 0) {
    Serial.print("Unexpected answer: ");
    Serial.println(code);
    extraDelay = 2000;
  } else {
    Serial.print("Could not reach the dashboard: ");
    Serial.println(http.errorToString(code));
    extraDelay = 2000;
  }
  http.end();
  return extraDelay;
}

// ------------------------------------------------------------------- setup
void setup() {
  Serial.begin(115200);
  delay(300);
  Serial.println();
  Serial.println("Bict garment module starting");
  if (String(KEY_CODE).startsWith("BICT-XXXX")) {
    Serial.println("WARNING: set KEY_CODE to the key code from the Devices page.");
  }
  connectWifi();
}

void loop() {
  unsigned long started = millis();
  readSensors();
  unsigned long extra = sendReading();

  unsigned long spent = millis() - started;
  unsigned long wait  = SEND_EVERY_MS + extra;
  if (spent < wait) delay(wait - spent);
}
