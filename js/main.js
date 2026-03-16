import { detectGesture, Gesture } from './gesture.js';
import { ParticleSystem } from './particle.js';

const videoElement = document.getElementById('input_video');
const canvasElement = document.getElementById('output_canvas');
const loadingElement = document.getElementById('loading');

// Initialize Particle System
canvasElement.width = window.innerWidth;
canvasElement.height = window.innerHeight;
const particleSystem = new ParticleSystem(canvasElement, 2000); // 2000 particles

// Handle Resize
window.addEventListener('resize', () => {
    canvasElement.width = window.innerWidth;
    canvasElement.height = window.innerHeight;
    particleSystem.resize(window.innerWidth, window.innerHeight);
});

// Gesture State
let currentGesture = Gesture.GALAXY;
let lastGesture = Gesture.GALAXY;
let gestureStabilityCounter = 0;
const STABILITY_THRESHOLD = 5; // Frames to confirm gesture change

function onResults(results) {
    // Hide loading when we get first results
    if (loadingElement.style.opacity !== '0') {
        loadingElement.style.opacity = '0';
        setTimeout(() => loadingElement.remove(), 500);
    }

    let detected = Gesture.UNKNOWN;

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        // Use the first detected hand
        detected = detectGesture(results.multiHandLandmarks[0]);
    } else {
        // No hand detected? Maybe keep previous or drift?
        // Let's keep UNKNOWN so we don't flicker back to Galaxy immediately if hand flickers
        detected = Gesture.UNKNOWN;
    }

    // Debounce/Stabilize Gesture
    if (detected !== Gesture.UNKNOWN && detected !== currentGesture) {
        if (detected === lastGesture) {
            gestureStabilityCounter++;
        } else {
            gestureStabilityCounter = 0;
            lastGesture = detected;
        }

        if (gestureStabilityCounter > STABILITY_THRESHOLD) {
            handleGestureChange(detected);
            currentGesture = detected;
            gestureStabilityCounter = 0;
        }
    }
}

function handleGestureChange(gesture) {
    console.log('New Gesture:', gesture);
    
    switch (gesture) {
        case Gesture.GALAXY:
            particleSystem.setShape('GALAXY');
            break;
        case Gesture.HEART:
            particleSystem.setShape('HEART');
            break;
        case Gesture.TEXT_1:
            particleSystem.setShape('TEXT', '以防再也见不到你');
            break;
        case Gesture.TEXT_2:
            particleSystem.setShape('TEXT', '祝你');
            break;
        case Gesture.TEXT_3:
            particleSystem.setShape('TEXT', '早安，午安，晚安');
            break;
    }
}

// MediaPipe Hands Setup
const hands = new Hands({locateFile: (file) => {
    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
}});

hands.setOptions({
    maxNumHands: 1,
    modelComplexity: 1,
    minDetectionConfidence: 0.7,
    minTrackingConfidence: 0.5
});

hands.onResults(onResults);

// Camera Setup
const camera = new Camera(videoElement, {
    onFrame: async () => {
        await hands.send({image: videoElement});
    },
    width: 640,
    height: 480
});

camera.start().catch(err => {
    console.error('Error starting camera:', err);
    loadingElement.textContent = 'Error accessing camera. Please allow permissions.';
});

// Animation Loop
function animate() {
    particleSystem.update();
    particleSystem.draw();
    requestAnimationFrame(animate);
}

animate();
