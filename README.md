# Hand Gesture Particle Effects

A real-time hand gesture interaction demo using MediaPipe Hands and HTML5 Canvas.

## Features
- **Gesture 1 (Fist)**: Particles form a Heart shape.
- **Gesture 2 (Open Palm)**: Particles disperse (Galaxy mode).
- **Gesture 3 (Index Finger)**: Text "以防再也见不到你".
- **Gesture 4 (Victory/Peace)**: Text "祝你".
- **Gesture 5 (OK/3 Fingers)**: Text "早安，午安，晚安".

## How to Run
1. Start a local HTTP server (required for camera access):
   ```bash
   python3 -m http.server 8080
   ```
2. Open [http://localhost:8080](http://localhost:8080) in your browser.
3. Allow camera access when prompted.

## Tech Stack
- Native HTML5/CSS/JS
- [MediaPipe Hands](https://google.github.io/mediapipe/solutions/hands) for gesture recognition.
