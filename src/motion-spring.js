// Semi-implicit spring integration from the D3 Motion Pro motion-engine reference.
export function createSpring({ stiffness, damping }) {
  let value = 0;
  let velocity = 0;

  return {
    reset() {
      value = 0;
      velocity = 0;
    },
    step(target, delta) {
      const steps = Math.max(1, Math.ceil(delta * 120));
      const interval = delta / steps;
      for (let index = 0; index < steps; index++) {
        const acceleration = stiffness * (target - value) - damping * velocity;
        velocity += acceleration * interval;
        value += velocity * interval;
      }
      return value;
    },
  };
}
