// A deliberately simplified, qualitative model of the four forces for learning.
// Forces are normalised so that weight = 1 and the reference cruise (55% power, 5° angle of attack)
// is exactly balanced. It is not an aerodynamic model or a flight simulator.

export const FORCES_REFERENCE = { power: 55, angleOfAttack: 5 };
export const CRITICAL_AOA = 16;
const THRESHOLD = 0.08;

export function forcesFor({ power, angleOfAttack }) {
  const thrust = power / FORCES_REFERENCE.power;
  const stalled = angleOfAttack >= CRITICAL_AOA;
  const liftFactor = angleOfAttack / FORCES_REFERENCE.angleOfAttack;
  const lift = stalled ? liftFactor * 0.55 : liftFactor;
  const drag = 0.6 + 0.4 * liftFactor * liftFactor + (stalled ? 0.6 : 0);
  const weight = 1;

  const speedTrend = thrust - drag > THRESHOLD ? "accelerating" : drag - thrust > THRESHOLD ? "decelerating" : "steady";
  const pathTrend = lift - weight > THRESHOLD ? "climbing" : weight - lift > THRESHOLD ? "descending" : "level";
  return {
    lift,
    weight,
    thrust,
    drag,
    stalled,
    nearCritical: !stalled && angleOfAttack >= CRITICAL_AOA - 3,
    speedTrend,
    pathTrend,
  };
}

export function describeForces(state) {
  if (state.stalled) {
    return "The wing has passed its critical angle of attack. The smooth airflow over the top breaks away, lift drops sharply and drag rises. In a real airplane this is a stall, and the recovery starts by lowering the angle of attack.";
  }
  const speed = {
    accelerating: "Thrust is greater than drag, so the airplane gains speed.",
    decelerating: "Drag is greater than thrust, so the airplane loses speed.",
    steady: "Thrust and drag are balanced, so the speed holds steady.",
  }[state.speedTrend];
  const path = {
    climbing: "Lift is greater than weight, so the flight path curves upward.",
    descending: "Weight is greater than lift, so the flight path curves downward.",
    level: "Lift and weight are balanced, so the airplane holds its altitude.",
  }[state.pathTrend];
  return `${speed} ${path}`;
}
