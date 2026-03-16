/*
 * @Author: weisheng
 * @Date: 2025-12-16 13:16:56
 * @LastEditTime: 2025-12-16 13:17:04
 * @LastEditors: weisheng
 * @Description: 
 * @FilePath: /project4/js/gesture.js
 * 记得注释
 */
export const Gesture = {
    UNKNOWN: 'UNKNOWN',
    GALAXY: 'GALAXY', // Open palm / Default
    HEART: 'HEART',   // Fist
    TEXT_1: 'TEXT_1', // Index up
    TEXT_2: 'TEXT_2', // Victory
    TEXT_3: 'TEXT_3'  // OK / 3 fingers
};

// Landmarks mapping
// 0: wrist
// 1-4: thumb (4 is tip)
// 5-8: index (8 is tip)
// 9-12: middle (12 is tip)
// 13-16: ring (16 is tip)
// 17-20: pinky (20 is tip)

function isFingerExtended(landmarks, fingerTipIdx, fingerPipIdx) {
    // Simple check: is tip further from wrist (0) than PIP?
    // Using distance squared to avoid sqrt
    const wrist = landmarks[0];
    const tip = landmarks[fingerTipIdx];
    const pip = landmarks[fingerPipIdx];
    
    const distTip = (tip.x - wrist.x)**2 + (tip.y - wrist.y)**2;
    const distPip = (pip.x - wrist.x)**2 + (pip.y - wrist.y)**2;
    
    return distTip > distPip;
}

function isThumbExtended(landmarks) {
    // Thumb is tricky, check x-distance relative to wrist/MCP depending on hand side
    // Simplified: Check if tip is far from index MCP (5)
    const tip = landmarks[4];
    const indexMcp = landmarks[5];
    const pinkyMcp = landmarks[17];
    
    // Distance between thumb tip and pinky MCP should be large if extended
    const dist = (tip.x - pinkyMcp.x)**2 + (tip.y - pinkyMcp.y)**2;
    // Heuristic threshold needed, or just compare to MCP-IP joint
    
    // Better heuristic for thumb: Angle or distance from palm center (0, 5, 17)
    // Let's use a simpler check: distance from index MCP (5) vs distance from wrist (0)
    // Actually, for "Fist", thumb is usually tucked in.
    
    // Let's use the distance between Tip(4) and IP(3) vs IP(3) and MCP(2)? 
    // Or just check if tip is to the side of the hand.
    
    // Let's rely on fingers mostly for the specific gestures requested.
    // For "Fist", all non-thumb fingers are curled.
    return false; // Placeholder, logic in detectGesture is more holistic
}

export function detectGesture(landmarks) {
    if (!landmarks || landmarks.length === 0) return Gesture.UNKNOWN;

    const indexExtended = isFingerExtended(landmarks, 8, 6);
    const middleExtended = isFingerExtended(landmarks, 12, 10);
    const ringExtended = isFingerExtended(landmarks, 16, 14);
    const pinkyExtended = isFingerExtended(landmarks, 20, 18);
    
    // Thumb: Check if tip is close to Index MCP or folded
    // For "Fist", thumb is often across fingers.
    // For "Open Palm", thumb is out.
    // We will focus on the 4 fingers first as they are more distinctive for these gestures.
    
    const extendedCount = [indexExtended, middleExtended, ringExtended, pinkyExtended].filter(Boolean).length;

    // Gesture 1: Fist (All 4 fingers curled)
    if (extendedCount === 0) {
        return Gesture.HEART;
    }

    // Gesture 2: Open Palm (All 4 fingers extended)
    // We treat this as GALAXY state
    if (indexExtended && middleExtended && ringExtended && pinkyExtended) {
        return Gesture.GALAXY;
    }

    // Gesture 3: Index only (👆)
    if (indexExtended && !middleExtended && !ringExtended && !pinkyExtended) {
        return Gesture.TEXT_1;
    }

    // Gesture 4: Victory (✌️)
    if (indexExtended && middleExtended && !ringExtended && !pinkyExtended) {
        return Gesture.TEXT_2;
    }

    // Gesture 5: OK / 3 fingers (👌)
    // Description: "Only middle, ring, little straight, index bent"
    if (!indexExtended && middleExtended && ringExtended && pinkyExtended) {
        return Gesture.TEXT_3;
    }

    return Gesture.UNKNOWN;
}
