let lastX = 0;
let lastY = 0;
let lastZ = 0;
let isInitialized = false;

/**
 * Filter to compute dynamic acceleration changes by removing the constant gravity offset.
 * Calculates the Euclidean distance of the delta vector between consecutive readings.
 */
export const calculateMovementDelta = (x: number, y: number, z: number): number => {
  if (!isInitialized) {
    lastX = x;
    lastY = y;
    lastZ = z;
    isInitialized = true;
    return 0;
  }

  const dx = x - lastX;
  const dy = y - lastY;
  const dz = z - lastZ;

  lastX = x;
  lastY = y;
  lastZ = z;

  // Return magnitude of acceleration change vector
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
};

export const resetMovementFilter = () => {
  isInitialized = false;
  lastX = 0;
  lastY = 0;
  lastZ = 0;
};
