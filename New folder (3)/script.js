const SHAKE_THRESHOLD = 30; // Sensitivity: higher value means a harder shake is required
let last_x = null;
let last_y = null;
let last_z = null;
let last_update = 0;

const flame = document.getElementById("flame");
const body = document.body;

function handleDeviceMotion(event) {
  const current_time = new Date().getTime();
  if (current_time - last_update < 100) {
    // Check every 100ms
    return;
  }

  const acceleration = event.accelerationIncludingGravity;

  // Wait until we have initial readings
  if (last_x === null) {
    last_x = acceleration.x;
    last_y = acceleration.y;
    last_z = acceleration.z;
    return;
  }

  // Calculate the difference (delta) in acceleration
  const delta_x = Math.abs(acceleration.x - last_x);
  const delta_y = Math.abs(acceleration.y - last_y);
  const delta_z = Math.abs(acceleration.z - last_z);

  // If the combined change exceeds the threshold, it's a shake
  if (delta_x + delta_y + delta_z > SHAKE_THRESHOLD) {
    turnOffCandle();
  }

  // Update the last reading
  last_x = acceleration.x;
  last_y = acceleration.y;
  last_z = acceleration.z;
  last_update = current_time;
}

function turnOffCandle() {
  // Check if the candle is already off to prevent repeated execution
  if (!flame.classList.contains("flame-off")) {
    flame.classList.add("flame-off"); // Hide the flame
    body.classList.add("screen-off"); // Black out the display

    // Optional: remove listener after first shake
    window.removeEventListener("devicemotion", handleDeviceMotion, false);

    console.log("Candle blown out!");
  }
}

// --- Permissions Check for iOS 13+ ---
function requestMotionPermission() {
  if (typeof DeviceMotionEvent.requestPermission === "function") {
    // iOS 13+ device
    DeviceMotionEvent.requestPermission()
      .then((permissionState) => {
        if (permissionState === "granted") {
          window.addEventListener("devicemotion", handleDeviceMotion, false);
          console.log("Device motion access granted.");
        } else {
          alert(
            "Permission to access motion sensors was denied. The shake effect will not work."
          );
        }
      })
      .catch(console.error);
  } else {
    // Non-iOS 13+ device (Android/older iOS)
    window.addEventListener("devicemotion", handleDeviceMotion, false);
  }
}

// Add a button or initial user interaction to request permission on mobile (required for iOS)
window.addEventListener("load", () => {
  // A simple prompt or button click is often needed to trigger permission
  if (typeof DeviceMotionEvent.requestPermission === "function") {
    // Create a button to request permission
    const button = document.createElement("button");
    button.textContent = "Enable Shake";
    button.onclick = () => {
      requestMotionPermission();
      button.remove(); // Remove the button after use
    };
    body.appendChild(button);
    console.log("Tap 'Enable Shake' to grant motion permission.");
  } else {
    requestMotionPermission(); // Direct start for non-iOS 13+
  }
});
