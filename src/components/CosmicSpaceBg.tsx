'use client'

import { useEffect, useRef, ReactElement } from "react";
import { useAppSelector } from "@/store/hooks";

interface Star {
  x: number;
  y: number;
  size: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
  speedX: number;
  speedY: number;
  color: string;
}

interface ShootingStar {
  x: number;
  y: number;
  dx: number;
  dy: number;
  length: number;
  life: number;
  decay: number;
}

interface StarBirth {
  x: number;
  y: number;
  life: number;
  maxRadius: number;
  color: string;
  dust: Array<{
    angle: number;
    dist: number;
    speed: number;
    size: number;
    color: string;
  }>;
}

interface Supernova {
  x: number;
  y: number;
  life: number;
  maxRadius: number;
  color: string;
  secondaryColor: string;
  debris: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    color: string;
    alpha: number;
  }>;
}

interface Pulsar {
  x: number;
  y: number;
  period: number; // seconds per full rotation
  phase: number;
  axisTilt: number; // spin-axis tilt on screen
  beamAngle: number; // angle between spin axis and magnetic axis
  beamLength: number;
  color: string;
  rings: Array<{ r: number; alpha: number }>;
  lastPulse: number;
}

export default function CosmicSpaceBg(): ReactElement | null {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mode = useAppSelector((s) => s.theme.mode);
  const lowFx = useAppSelector((s) => s.theme.lowFx); const isNight = mode === "night";

  useEffect(() => {
    if (lowFx) return; const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight); let paused = document.hidden;

    const mouse = {
      x: width / 2,
      y: height / 2,
      targetX: width / 2,
      targetY: height / 2,
      active: false,
    };

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    const handleMouseMove = (e: MouseEvent) => {
      mouse.targetX = e.clientX;
      mouse.targetY = e.clientY;
      mouse.active = true;
    };
    const handleMouseLeave = () => {
      mouse.active = false;
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    // ─────────────────────────────────────────────────────────
    // 1. Starfield
    // ─────────────────────────────────────────────────────────
    // This is a background layer, so a compact field is enough. Fewer
    // particles and a capped draw rate keep the opening screen responsive.
    const STAR_COUNT = Math.floor(Math.min(width, 1440) / 18);
    const stars: Star[] = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 1.0 + 0.3,
      baseAlpha: Math.random() * 0.65 + 0.2,
      twinkleSpeed: Math.random() * 0.03 + 0.008,
      twinklePhase: Math.random() * Math.PI * 2,
      speedX: (Math.random() - 0.5) * 0.07,
      speedY: (Math.random() - 0.5) * 0.07,
      color:
        Math.random() > 0.8
          ? "#38bdf8"
          : Math.random() > 0.6
            ? "#ff2d55"
            : Math.random() > 0.4
              ? "#a855f7"
              : "#ffffff",
    }));

    // ─────────────────────────────────────────────────────────
    // 2. Galactic plane dust lane
    // ─────────────────────────────────────────────────────────
    const galacticDust = Array.from({ length: 48 }, () => ({
      offsetRatio: Math.random(),
      distFromAxis: (Math.random() - 0.5) * (height * 0.18),
      size: Math.random() * 1.3 + 0.3,
      alpha: Math.random() * 0.35 + 0.08,
      color:
        Math.random() > 0.5
          ? "#fde047"
          : Math.random() > 0.25
            ? "#38bdf8"
            : "#f43f5e",
    }));

    // ─────────────────────────────────────────────────────────
    // 3. Solar system — real orbital elements, Kepler motion
    //    a  = semi-major axis (AU)
    //    e  = eccentricity
    //    T  = sidereal period (Earth years)
    //    w  = longitude of perihelion (rad)
    // ─────────────────────────────────────────────────────────
    interface Planet {
      name: string;
      a: number;
      e: number;
      T: number;
      w: number;
      size: number;
      color: string;
      rX: number;
      M: number; // mean anomaly
      massRatio: number; // planet mass / solar mass
      label: boolean;
      hasMoon?: boolean;
      hasRing?: boolean;
      trail: Array<{ x: number; y: number }>;
    }

    // Orbit radii are compressed (r ∝ a^0.45) so Neptune fits on screen,
    // but the *periods* keep their true Keplerian ratios (T² ∝ a³).
    const ORBIT_UNIT = 17;
    const VIEW_TILT = 0.36; // foreshortening of the ecliptic plane
    const EARTH_YEAR = 9; // seconds of wall clock per Earth year
    const D2R = Math.PI / 180;

    const mkPlanet = (
      name: string,
      a: number,
      e: number,
      T: number,
      wDeg: number,
      size: number,
      color: string,
      massRatio: number,
      label: boolean,
      extra: Partial<Planet> = {},
    ): Planet => ({
      name,
      a,
      e,
      T,
      w: wDeg * D2R,
      size,
      color,
      rX: ORBIT_UNIT * Math.pow(a, 0.45),
      M: Math.random() * Math.PI * 2,
      massRatio,
      label,
      trail: [],
      ...extra,
    });

    const planets: Planet[] = [
      mkPlanet("MERCURY", 0.387, 0.2056, 0.2408, 77.5, 0.8, "#cbd5e1", 0.000000166, false),
      mkPlanet("VENUS", 0.723, 0.0068, 0.6152, 131.6, 1.0, "#fbbf24", 0.000002447, false),
      mkPlanet("EARTH", 1.0, 0.0167, 1.0, 102.9, 1.05, "#38bdf8", 0.000003003, true, {
        hasMoon: true,
      }),
      mkPlanet("MARS", 1.524, 0.0934, 1.8808, 336.1, 0.85, "#ef4444", 0.000000323, true),
      mkPlanet("JUPITER", 5.203, 0.0484, 11.862, 14.8, 2.1, "#f59e0b", 0.0009543, true),
      mkPlanet("SATURN", 9.537, 0.0539, 29.457, 92.4, 1.8, "#fde047", 0.0002857, true, {
        hasRing: true,
      }),
      mkPlanet("URANUS", 19.19, 0.0472, 84.02, 171.0, 1.4, "#22d3ee", 0.00004365, true),
      mkPlanet("NEPTUNE", 30.07, 0.0086, 164.79, 45.0, 1.35, "#3b82f6", 0.00005149, true),
    ];

    // Halley's Comet (1P/Halley). True shape: a = 17.8 AU, e = 0.967,
    // retrograde orbit inclined 162° to the ecliptic — so it runs the
    // opposite way round to the planets and its ellipse is long and thin.
    // The real 75.3-year period is compressed here, otherwise it would sit
    // near aphelion for eleven minutes at a stretch.
    const halley = {
      a: 17.8,
      e: 0.967,
      T: 12.5,
      // J2000 orbital elements, used to render the tilt rather than only
      // describing it in the caption. longitude of perihelion = Ω + ω.
      node: 58.42 * D2R,
      inclination: 162.26 * D2R,
      argPerihelion: (111.33 - 58.42) * D2R,
      rX: ORBIT_UNIT * Math.pow(17.8, 0.45),
      M: Math.PI * 0.75,
      trail: [] as Array<{ x: number; y: number }>,
    };

    const solar = {
      travel: -240, // time-compressed local segment of the Galactic orbit
      speed: 7, // px/s — the Sun's ~230 km/s orbital velocity, scaled
      bob: 0, // small vertical oscillation through the Galactic disk
      moonM: 0,
      eclipticTilt: -60.2 * D2R, // ecliptic is inclined 60.2° to the galactic plane
    };

    const deepSpace = {
      starshipProgress: 0.18,
      quasarPhase: Math.random() * Math.PI * 2,
      blackHolePhase: Math.random() * Math.PI * 2,
      alphaCentauriPhase: Math.random() * Math.PI * 2,
    };

    // Solve Kepler's equation M = E − e·sinE for the eccentric anomaly.
    // Damped Newton — plain Newton diverges at Halley's e = 0.967.
    const solveKepler = (M: number, e: number) => {
      let E = e < 0.8 ? M : Math.PI;
      for (let i = 0; i < 24; i++) {
        const f = E - e * Math.sin(E) - M;
        const fp = 1 - e * Math.cos(E);
        let step = f / fp;
        if (step > 0.9) step = 0.9;
        if (step < -0.9) step = -0.9;
        E -= step;
        if (Math.abs(step) < 1e-6) break;
      }
      return E;
    };

    const cosT = Math.cos(solar.eclipticTilt);
    const sinT = Math.sin(solar.eclipticTilt);

    // Ecliptic-plane coords → screen offset from the Sun.
    const project = (X: number, Y: number): [number, number] => {
      const y = Y * VIEW_TILT;
      return [X * cosT - y * sinT, X * sinT + y * cosT];
    };

    // Position in the orbital plane, with the Sun at a focus.
    const orbitPoint = (
      p: { rX: number; e: number; w: number },
      E: number,
    ): [number, number] => {
      const b = p.rX * Math.sqrt(1 - p.e * p.e);
      const ox = p.rX * (Math.cos(E) - p.e);
      const oy = b * Math.sin(E);
      const cw = Math.cos(p.w);
      const sw = Math.sin(p.w);
      return [ox * cw - oy * sw, ox * sw + oy * cw];
    };

    // An orbit may be tipped out of the ecliptic. Halley is the prominent
    // example here: its 162.26° inclination makes it retrograde and lets the
    // trajectory visibly cross the planetary plane.
    const inclinedOrbitPoint = (
      p: {
        rX: number;
        e: number;
        node: number;
        inclination: number;
        argPerihelion: number;
      },
      E: number,
    ): [number, number, number] => {
      const b = p.rX * Math.sqrt(1 - p.e * p.e);
      const xOrb = p.rX * (Math.cos(E) - p.e);
      const yOrb = b * Math.sin(E);
      const cw = Math.cos(p.argPerihelion);
      const sw = Math.sin(p.argPerihelion);
      const xPeri = xOrb * cw - yOrb * sw;
      const yPeri = xOrb * sw + yOrb * cw;
      const ci = Math.cos(p.inclination);
      const si = Math.sin(p.inclination);
      const cn = Math.cos(p.node);
      const sn = Math.sin(p.node);
      const yTilted = yPeri * ci;
      return [
        xPeri * cn - yTilted * sn,
        xPeri * sn + yTilted * cn,
        yPeri * si,
      ];
    };

    const projectInclined = (X: number, Y: number, Z: number): [number, number] => {
      // Z is perpendicular to the ecliptic. Keeping part of it on screen
      // makes high-inclination bodies read as a different orbital plane.
      const y = Y * VIEW_TILT - Z * 0.62;
      return [X * cosT - y * sinT, X * sinT + y * cosT];
    };

    // ─────────────────────────────────────────────────────────
    // 4. Meteors
    // ─────────────────────────────────────────────────────────
    let shootingStar: ShootingStar | null = null;
    const spawnShootingStar = () => {
      const angle = Math.PI / 4 + (Math.random() - 0.5) * 0.2;
      const speed = Math.random() * 8 + 7;
      shootingStar = {
        x: Math.random() * width * 0.8,
        y: Math.random() * (height * 0.35),
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed,
        length: Math.random() * 50 + 30,
        life: 1.0,
        decay: Math.random() * 0.02 + 0.015,
      };
    };
    let meteorTimer = 0;

    // ─────────────────────────────────────────────────────────
    // 5. Protostar accretion
    // ─────────────────────────────────────────────────────────
    const starBirths: StarBirth[] = [];
    let starBirthTimer = 0;

    const spawnStarBirth = () => {
      const x = Math.random() * (width * 0.8) + width * 0.1;
      const y = Math.random() * (height * 0.65) + height * 0.15;
      const palette = ["#00f0ff", "#f59e0b", "#ec4899", "#38bdf8", "#8b5cf6"];
      const color = palette[Math.floor(Math.random() * palette.length)];
      starBirths.push({
        x,
        y,
        life: 0.01,
        maxRadius: Math.random() * 20 + 16,
        color,
        dust: Array.from({ length: 22 }, () => ({
          angle: Math.random() * Math.PI * 2,
          dist: Math.random() * 26 + 7,
          speed: Math.random() * 2.5 + 1.2,
          size: Math.random() * 0.9 + 0.35,
          color,
        })),
      });
    };

    // ─────────────────────────────────────────────────────────
    // 6. Supernovae
    // ─────────────────────────────────────────────────────────
    const supernovas: Supernova[] = [];
    let supernovaTimer = 0;

    const spawnSupernova = () => {
      const x = Math.random() * (width * 0.8) + width * 0.1;
      const y = Math.random() * (height * 0.6) + height * 0.15;
      const pairs = [
        { c1: "#ff2d55", c2: "#00f0ff" },
        { c1: "#f59e0b", c2: "#a855f7" },
        { c1: "#38bdf8", c2: "#fbbf24" },
      ];
      const pair = pairs[Math.floor(Math.random() * pairs.length)];
      supernovas.push({
        x,
        y,
        life: 0.01,
        maxRadius: Math.random() * 34 + 28,
        color: pair.c1,
        secondaryColor: pair.c2,
        debris: Array.from({ length: 26 }, () => {
          const a = Math.random() * Math.PI * 2;
          const speed = Math.random() * 2.2 + 0.8;
          return {
            x,
            y,
            vx: Math.cos(a) * speed,
            vy: Math.sin(a) * speed,
            size: Math.random() * 1.1 + 0.4,
            color: Math.random() > 0.5 ? pair.c1 : pair.c2,
            alpha: 1.0,
          };
        }),
      });
    };

    // ─────────────────────────────────────────────────────────
    // 7. Pulsars — small, fast-rotating neutron stars
    //    Beams sweep with the spin; the core flashes on each
    //    pass across the line of sight, and a faint shell expands.
    // ─────────────────────────────────────────────────────────
    const pulsars: Pulsar[] = Array.from({ length: 2 }, () => ({
      x: Math.random() * (width * 0.8) + width * 0.1,
      y: Math.random() * (height * 0.7) + height * 0.1,
      period: Math.random() * 1.6 + 0.7,
      phase: Math.random() * Math.PI * 2,
      axisTilt: (Math.random() - 0.5) * 1.2,
      beamAngle: 0.5 + Math.random() * 0.5,
      beamLength: Math.random() * 9 + 11,
      color: Math.random() > 0.5 ? "#67e8f9" : "#c4b5fd",
      rings: [],
      lastPulse: 0,
    }));

    // ─────────────────────────────────────────────────────────
    // 8. Aurora
    // ─────────────────────────────────────────────────────────
    let auroraPhase = 0;

    const drawBlackHole = (time: number) => {
      const x = width * 0.865;
      const y = height * 0.245;
      const scale = Math.min(width, height) / 820;
      const spin = time * 0.42 + deepSpace.blackHolePhase;
      const ink = isNight ? "rgba(226, 232, 240, " : "rgba(15, 23, 42, ";

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.22);

      // A thin accretion disc and gravitational-lensing arcs make this read
      // as Sagittarius A* rather than a generic dark circle.
      for (let ring = 0; ring < 3; ring++) {
        const radius = (20 + ring * 6) * scale;
        const grad = ctx.createRadialGradient(0, 0, radius * 0.35, 0, 0, radius * 1.55);
        grad.addColorStop(0, "rgba(7, 9, 14, 0)");
        grad.addColorStop(0.48, isNight ? "rgba(251, 191, 36, 0.08)" : "rgba(180, 83, 9, 0.07)");
        grad.addColorStop(0.72, isNight ? "rgba(248, 113, 113, 0.28)" : "rgba(190, 24, 93, 0.16)");
        grad.addColorStop(1, "rgba(7, 9, 14, 0)");
        ctx.fillStyle = grad;
        ctx.globalAlpha = 0.8 - ring * 0.16;
        ctx.beginPath();
        ctx.ellipse(0, 0, radius * 1.55, radius * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.strokeStyle = isNight ? "rgba(253, 224, 71, 0.48)" : "rgba(161, 98, 7, 0.35)";
      ctx.lineWidth = 0.75;
      ctx.globalAlpha = 0.65;
      for (const offset of [0, Math.PI]) {
        ctx.beginPath();
        ctx.ellipse(0, 0, 31 * scale, 8.5 * scale, spin + offset, 0.22, Math.PI - 0.22);
        ctx.stroke();
      }

      const shadow = ctx.createRadialGradient(0, 0, 2, 0, 0, 17 * scale);
      shadow.addColorStop(0, "#020308");
      shadow.addColorStop(0.72, "#020308");
      shadow.addColorStop(1, "rgba(2, 3, 8, 0)");
      ctx.fillStyle = shadow;
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.arc(0, 0, 17 * scale, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(0.22);
      ctx.strokeStyle = `${ink}0.28)`;
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(-8 * scale, 22 * scale);
      ctx.lineTo(-34 * scale, 42 * scale);
      ctx.lineTo(-78 * scale, 42 * scale);
      ctx.stroke();
      ctx.fillStyle = `${ink}${isNight ? "0.56" : "0.48"})`;
      ctx.font = "6px monospace";
      ctx.fillText("SGR A*  ·  EVENT HORIZON", -75 * scale, 51 * scale);
      ctx.restore();
    };

    const drawQuasar = (time: number) => {
      const x = width * 0.12;
      const y = height * 0.21;
      const pulse = 0.65 + (Math.sin(time * 3.4 + deepSpace.quasarPhase) + 1) * 0.18;
      const size = Math.min(width, height) / 720;
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = isNight ? pulse : pulse * 0.55;

      const core = ctx.createRadialGradient(0, 0, 0, 0, 0, 23 * size);
      core.addColorStop(0, "#ffffff");
      core.addColorStop(0.2, "#bae6fd");
      core.addColorStop(0.48, "rgba(56, 189, 248, 0.36)");
      core.addColorStop(1, "rgba(56, 189, 248, 0)");
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(0, 0, 23 * size, 0, Math.PI * 2);
      ctx.fill();

      // Relativistic jets: narrow and symmetric about the accretion disc.
      for (const direction of [-1, 1]) {
        const jet = ctx.createLinearGradient(0, 0, direction * 48 * size, -direction * 24 * size);
        jet.addColorStop(0, "rgba(224, 242, 254, 0.78)");
        jet.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.strokeStyle = jet;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(direction * 48 * size, -direction * 24 * size);
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(186, 230, 253, 0.55)";
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, 10 * size, 3.2 * size, -0.46, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = isNight ? "rgba(226, 232, 240, 0.54)" : "rgba(15, 23, 42, 0.46)";
      ctx.font = "6px monospace";
      ctx.fillText("DEEP FIELD · QUASAR", 13 * size, 16 * size);
      ctx.restore();
    };

    const drawAlphaCentauri = (time: number) => {
      // Alpha Centauri A and B are a gravitationally bound binary; Proxima
      // is shown separately because its much wider real orbit would not be
      // visually meaningful at this scale.
      const x = width * 0.67;
      const y = height * 0.16;
      const scale = Math.min(width, height) / 760;
      const phase = time * 0.5 + deepSpace.alphaCentauriPhase;
      const separation = 6.5 * scale;
      const ax = x + Math.cos(phase) * separation * 0.62;
      const ay = y + Math.sin(phase) * separation * 0.32;
      const bx = x - Math.cos(phase) * separation * 0.38;
      const by = y - Math.sin(phase) * separation * 0.2;
      const drawStar = (sx: number, sy: number, radius: number, color: string) => {
        const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, radius * 5);
        glow.addColorStop(0, "#ffffff");
        glow.addColorStop(0.22, color);
        glow.addColorStop(1, "transparent");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(sx, sy, radius * 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fill();
      };

      ctx.save();
      ctx.globalAlpha = isNight ? 0.86 : 0.55;
      ctx.strokeStyle = isNight ? "rgba(253, 224, 71, 0.22)" : "rgba(161, 98, 7, 0.16)";
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(bx, by);
      ctx.stroke();
      drawStar(ax, ay, 1.5 * scale, "#fde68a");
      drawStar(bx, by, 1.18 * scale, "#fef3c7");

      const proximaX = x - 33 * scale;
      const proximaY = y + 18 * scale;
      drawStar(proximaX, proximaY, 0.76 * scale, "#f87171");
      ctx.strokeStyle = isNight ? "rgba(248, 113, 113, 0.18)" : "rgba(190, 24, 93, 0.14)";
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.moveTo(proximaX + 3, proximaY - 2);
      ctx.lineTo(x - 3, y + 3);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = isNight ? "rgba(226, 232, 240, 0.56)" : "rgba(15, 23, 42, 0.46)";
      ctx.font = "6px monospace";
      ctx.fillText("ALPHA CENTAURI · 4.37 LY", x + 11 * scale, y - 8 * scale);
      ctx.fillText("PROXIMA", proximaX - 11 * scale, proximaY + 9 * scale);
      ctx.restore();
    };

    const drawExtragalacticField = (time: number) => {
      const x = width * 0.29;
      const y = height * 0.76;
      const scale = Math.min(width, height) / 820;
      const galaxies = [
        { dx: -20, dy: 5, rx: 7, ry: 2.2, rotation: 0.32, color: "rgba(196, 181, 253, " },
        { dx: 8, dy: -7, rx: 9, ry: 2.8, rotation: -0.55, color: "rgba(125, 211, 252, " },
        { dx: 28, dy: 9, rx: 5.5, ry: 1.8, rotation: 0.78, color: "rgba(251, 191, 36, " },
      ];

      ctx.save();
      ctx.globalAlpha = isNight ? 0.72 : 0.44;
      galaxies.forEach((galaxy, index) => {
        const gx = x + galaxy.dx * scale;
        const gy = y + galaxy.dy * scale;
        const shimmer = 0.22 + Math.sin(time * 0.5 + index) * 0.04;
        ctx.fillStyle = `${galaxy.color}${shimmer})`;
        ctx.beginPath();
        ctx.ellipse(gx, gy, galaxy.rx * scale, galaxy.ry * scale, galaxy.rotation, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = `${galaxy.color}${shimmer + 0.1})`;
        ctx.lineWidth = 0.45;
        ctx.beginPath();
        ctx.ellipse(gx, gy, galaxy.rx * scale * 1.42, galaxy.ry * scale * 1.42, galaxy.rotation, 0.4, Math.PI + 0.4);
        ctx.stroke();
      });
      ctx.strokeStyle = isNight ? "rgba(226, 232, 240, 0.18)" : "rgba(15, 23, 42, 0.14)";
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(x - 50 * scale, y + 24 * scale);
      ctx.lineTo(x + 48 * scale, y + 24 * scale);
      ctx.stroke();
      ctx.fillStyle = isNight ? "rgba(226, 232, 240, 0.5)" : "rgba(15, 23, 42, 0.42)";
      ctx.font = "6px monospace";
      ctx.fillText("EXTRAGALACTIC DEEP FIELD", x - 49 * scale, y + 34 * scale);
      ctx.fillText("MULTIVERSE? · HYPOTHETICAL", x - 49 * scale, y + 43 * scale);
      ctx.restore();
    };

    const drawStarshipPath = (delta: number, time: number, sunX: number, sunY: number) => {
      deepSpace.starshipProgress = (deepSpace.starshipProgress + delta * 0.018) % 1;
      const controlX = width * 0.58;
      const controlY = height * 0.76;
      const startX = width * 0.96;
      const startY = height * 0.82;
      const endX = sunX + 26;
      const endY = sunY + 20;
      const t = (deepSpace.starshipProgress + time * 0.000015) % 1;
      const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
      const ax = lerp(startX, controlX, t);
      const ay = lerp(startY, controlY, t);
      const bx = lerp(controlX, endX, t);
      const by = lerp(controlY, endY, t);
      const shipX = lerp(ax, bx, t);
      const shipY = lerp(ay, by, t);
      const tangentX = 2 * (1 - t) * (controlX - startX) + 2 * t * (endX - controlX);
      const tangentY = 2 * (1 - t) * (controlY - startY) + 2 * t * (endY - controlY);
      const heading = Math.atan2(tangentY, tangentX);

      ctx.save();
      ctx.strokeStyle = isNight ? "rgba(226, 232, 240, 0.25)" : "rgba(15, 23, 42, 0.18)";
      ctx.lineWidth = 0.65;
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(controlX, controlY, endX, endY);
      ctx.stroke();
      ctx.setLineDash([]);

      // A small original silhouette keeps the visual detail readable at
      // background scale without resembling a real-world spacecraft brand.
      ctx.translate(shipX, shipY);
      ctx.rotate(heading);
      ctx.fillStyle = isNight ? "rgba(241, 245, 249, 0.92)" : "rgba(15, 23, 42, 0.78)";
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(-4, -3.2);
      ctx.lineTo(-1.5, 0);
      ctx.lineTo(-4, 3.2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = isNight ? "rgba(56, 189, 248, 0.9)" : "rgba(2, 132, 199, 0.62)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-3.4, 0);
      ctx.lineTo(-10, 0);
      ctx.stroke();
      ctx.rotate(-heading);
      ctx.fillStyle = isNight ? "rgba(226, 232, 240, 0.54)" : "rgba(15, 23, 42, 0.43)";
      ctx.font = "6px monospace";
      ctx.fillText("AVALON · EXPLORER-01", 9, -5);
      ctx.restore();
    };

    const drawMangaFrame = () => {
      const inset = Math.max(10, Math.min(width, height) * 0.018);
      const ink = isNight ? "rgba(241, 245, 249, " : "rgba(15, 23, 42, ";
      ctx.save();
      ctx.strokeStyle = `${ink}${isNight ? "0.16" : "0.12"})`;
      ctx.lineWidth = 1;
      ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);

      // Uneven gutters, corner crop marks, and restrained screentone create
      // the pacing of a printed manga page without borrowing any panel art.
      ctx.lineWidth = 0.55;
      ctx.beginPath();
      ctx.moveTo(width * 0.07, inset);
      ctx.lineTo(width * 0.07, height * 0.18);
      ctx.moveTo(width * 0.93, height * 0.73);
      ctx.lineTo(width * 0.93, height - inset);
      ctx.moveTo(inset, height * 0.77);
      ctx.lineTo(width * 0.19, height * 0.77);
      ctx.stroke();

      ctx.globalAlpha = isNight ? 0.08 : 0.055;
      ctx.fillStyle = isNight ? "#e2e8f0" : "#0f172a";
      const dotGap = 13;
      for (let gx = 0; gx < width * 0.2; gx += dotGap) {
        for (let gy = height * 0.76; gy < height; gy += dotGap) {
          if ((gx + gy / dotGap) % 2 < 1) ctx.fillRect(gx, gy, 1, 1);
        }
      }

      ctx.globalAlpha = isNight ? 0.28 : 0.22;
      ctx.fillStyle = isNight ? "#e2e8f0" : "#0f172a";
      ctx.font = "600 7px monospace";
      ctx.fillText("CH. 01  //  ORBITAL WANDERER", inset + 8, inset + 13);
      ctx.restore();
    };

    let elapsed = 0;
    let lastTime = performance.now();
    const FRAME_INTERVAL = 1000 / 30;

    const render = (time: number) => {
      if (paused) return;
      // The scene is atmospheric background, not a foreground game. 30 FPS
      // halves canvas work while retaining smooth, low-priority motion.
      if (time - lastTime < FRAME_INTERVAL) {
        const handleVisibility = () => { paused = document.hidden; if (!paused) { lastTime = performance.now(); cancelAnimationFrame(animationFrameId); animationFrameId = requestAnimationFrame(render); } }; document.addEventListener("visibilitychange", handleVisibility); if (!paused) { animationFrameId = requestAnimationFrame(render); }
        return;
      }
      const delta = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;
      elapsed += delta;

      ctx.clearRect(0, 0, width, height);
      ctx.globalAlpha = 1;

      mouse.x += (mouse.targetX - mouse.x) * 0.06;
      mouse.y += (mouse.targetY - mouse.y) * 0.06;

      // ── A. Galactic plane ────────────────────────────────
      const galY = height * 0.52;
      const galGrad = ctx.createLinearGradient(0, galY - 80, 0, galY + 80);
      galGrad.addColorStop(0, "transparent");
      galGrad.addColorStop(
        0.3,
        isNight ? "rgba(56, 189, 248, 0.04)" : "rgba(2, 132, 199, 0.02)",
      );
      galGrad.addColorStop(
        0.5,
        isNight ? "rgba(253, 224, 71, 0.07)" : "rgba(245, 158, 11, 0.03)",
      );
      galGrad.addColorStop(
        0.7,
        isNight ? "rgba(244, 63, 94, 0.04)" : "rgba(225, 29, 72, 0.02)",
      );
      galGrad.addColorStop(1, "transparent");
      ctx.fillStyle = galGrad;
      ctx.fillRect(0, galY - 80, width, 160);

      ctx.save();
      ctx.strokeStyle = isNight
        ? "rgba(56, 189, 248, 0.18)"
        : "rgba(2, 132, 199, 0.1)";
      ctx.lineWidth = 0.8;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(width * 0.05, galY);
      ctx.lineTo(width * 0.95, galY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = isNight
        ? "rgba(56, 189, 248, 0.5)"
        : "rgba(2, 132, 199, 0.4)";
      ctx.font = "7px monospace";
      ctx.fillText("galactic plane", width * 0.82, galY + 11);
      ctx.restore();

      galacticDust.forEach((d) => {
        ctx.fillStyle = d.color;
        ctx.globalAlpha = d.alpha * (isNight ? 0.85 : 0.4);
        ctx.beginPath();
        ctx.arc(
          d.offsetRatio * width,
          galY + d.distFromAxis,
          d.size,
          0,
          Math.PI * 2,
        );
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // ── B. Aurora bands ──────────────────────────────────
      auroraPhase += delta * 0.35;
      const auroraAlphaBase = isNight ? 0.12 : 0.05;
      const bands = [
        {
          baseY: height * 0.18,
          amplitude: 26,
          freq: 0.0018,
          speed: 1.0,
          c1: "rgba(0, 240, 255, ",
          c2: "rgba(168, 85, 247, ",
        },
        {
          baseY: height * 0.3,
          amplitude: 32,
          freq: 0.0014,
          speed: -0.7,
          c1: "rgba(255, 45, 85, ",
          c2: "rgba(56, 189, 248, ",
        },
      ];
      bands.forEach((band) => {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, height);
        ctx.lineTo(0, band.baseY);
        for (let x = 0; x <= width; x += 28) {
          const w1 =
            Math.sin(x * band.freq + auroraPhase * band.speed) * band.amplitude;
          const w2 =
            Math.cos(x * band.freq * 1.7 - auroraPhase * 0.8) *
            (band.amplitude * 0.5);
          ctx.lineTo(x, band.baseY + w1 + w2);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        const grad = ctx.createLinearGradient(
          0,
          band.baseY - 40,
          0,
          band.baseY + 110,
        );
        grad.addColorStop(0, `${band.c1}0)`);
        grad.addColorStop(0.3, `${band.c1}${auroraAlphaBase})`);
        grad.addColorStop(0.7, `${band.c2}${auroraAlphaBase * 0.7})`);
        grad.addColorStop(1, `${band.c2}0)`);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      });

      // Distant phenomena are intentionally separate from the local solar
      // scene: Sagittarius A* anchors the Milky Way; the quasar is labelled
      // as a deep-field object rather than implied to live in our galaxy.
      drawQuasar(elapsed);
      drawBlackHole(elapsed);
      drawAlphaCentauri(elapsed);
      drawExtragalacticField(elapsed);

      // ── C. Stars & constellation lines ───────────────────
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];
        star.x += star.speedX;
        star.y += star.speedY;
        star.twinklePhase += star.twinkleSpeed;

        if (star.x < 0) star.x = width;
        if (star.x > width) star.x = 0;
        if (star.y < 0) star.y = height;
        if (star.y > height) star.y = 0;

        const flicker = 0.6 + Math.sin(star.twinklePhase) * 0.4;
        const alpha = isNight
          ? star.baseAlpha * flicker
          : star.baseAlpha * 0.35 * flicker;

        let drawX = star.x;
        let drawY = star.y;
        let lensStrength = 0;
        if (mouse.active && isNight) {
          const dx = mouse.x - star.x;
          const dy = mouse.y - star.y;
          const distance = Math.hypot(dx, dy);
          if (distance > 2 && distance < 190) {
            lensStrength = (1 - distance / 190) * 18;
            drawX += (-dy / distance) * lensStrength;
            drawY += (dx / distance) * lensStrength;
          }
        }

        ctx.fillStyle = star.color;
        ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
        ctx.beginPath();
        ctx.arc(drawX, drawY, star.size, 0, Math.PI * 2);
        ctx.fill();

        if (mouse.active && isNight && i % 2 === 0) {
          const dx = mouse.x - star.x;
          const dy = mouse.y - star.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 10000) {
            const dist = Math.sqrt(distSq);
            ctx.strokeStyle = "#38bdf8";
            ctx.globalAlpha = (1 - dist / 100) * 0.18;
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(drawX, drawY);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;

      // ── D. Pulsars ───────────────────────────────────────
      pulsars.forEach((ps) => {
        const spin = ps.phase + (elapsed / ps.period) * Math.PI * 2;
        // How close the beam is to pointing at the viewer.
        const towardViewer = Math.max(0, Math.cos(spin));
        const beamFlash = Math.pow(
          Math.max(towardViewer, Math.max(0, -Math.cos(spin))),
          8,
        );

        // Emit a shell once per rotation.
        if (elapsed - ps.lastPulse > ps.period) {
          ps.lastPulse = elapsed;
          ps.rings.push({ r: 1, alpha: 0.5 });
          if (ps.rings.length > 3) ps.rings.shift();
        }

        ctx.save();
        ctx.translate(ps.x, ps.y);
        ctx.rotate(ps.axisTilt);

        // Expanding radio shells
        ps.rings.forEach((r) => {
          r.r += delta * 22;
          r.alpha -= delta * 0.5;
          if (r.alpha <= 0) return;
          ctx.strokeStyle = ps.color;
          ctx.globalAlpha = Math.max(0, r.alpha) * (isNight ? 1 : 0.5);
          ctx.lineWidth = 0.5;
          ctx.beginPath();
          ctx.arc(0, 0, r.r, 0, Math.PI * 2);
          ctx.stroke();
        });
        ps.rings = ps.rings.filter((r) => r.alpha > 0);

        // Twin relativistic beams, 180° apart, swept by the spin
        const sweep = Math.sin(spin) * ps.beamAngle;
        for (const dir of [1, -1]) {
          const bx = Math.sin(sweep) * ps.beamLength * dir;
          const by = -Math.cos(sweep) * ps.beamLength * dir;
          const bGrad = ctx.createLinearGradient(0, 0, bx, by);
          bGrad.addColorStop(0, ps.color);
          bGrad.addColorStop(1, "transparent");
          ctx.strokeStyle = bGrad;
          ctx.globalAlpha = (0.2 + beamFlash * 0.6) * (isNight ? 1 : 0.45);
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }

        // Spin axis
        ctx.strokeStyle = ps.color;
        ctx.globalAlpha = 0.15;
        ctx.lineWidth = 0.4;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(0, -ps.beamLength * 0.9);
        ctx.lineTo(0, ps.beamLength * 0.9);
        ctx.stroke();
        ctx.setLineDash([]);

        // Neutron star core — tiny, flashing with each beam pass
        const coreR = 1.1 + beamFlash * 1.1;
        const coreGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, coreR * 3);
        coreGrad.addColorStop(0, "#ffffff");
        coreGrad.addColorStop(0.3, ps.color);
        coreGrad.addColorStop(1, "transparent");
        ctx.fillStyle = coreGrad;
        ctx.globalAlpha = (0.5 + beamFlash * 0.5) * (isNight ? 1 : 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, coreR * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.globalAlpha = isNight ? 0.9 : 0.5;
        ctx.beginPath();
        ctx.arc(0, 0, 0.9, 0, Math.PI * 2);
        ctx.fill();

        ctx.rotate(-ps.axisTilt);
        ctx.fillStyle = ps.color;
        ctx.globalAlpha = 0.45;
        ctx.font = "6px monospace";
        ctx.fillText(`pulsar ${ps.period.toFixed(2)}s`, 8, ps.beamLength + 7);
        ctx.restore();
      });
      ctx.globalAlpha = 1;

      // ── E. Solar system: Keplerian orbits carried along a local,
      //       time-compressed segment of the Sun's Galactic orbit. ──
      solar.travel += delta * solar.speed;
      const span = width + 420;
      const routeT = (((solar.travel % span) + span) % span) / span;
      const galacticBarycenterX = -210 + routeT * span;
      solar.bob += delta * 0.12;
      const routeArc = Math.sin(routeT * Math.PI * 1.15 - 0.45) * Math.min(54, height * 0.075);
      const galacticBarycenterY = galY + routeArc + Math.sin(solar.bob) * 8;

      // Each body follows a Keplerian solution generated by the Sun's
      // gravity. We then place the entire system on its common barycentre:
      // the Sun holds more than 99.8% of the system mass, so it only makes a
      // tiny counter-motion while every planet stays gravitationally bound.
      const planetStates = planets.map((p) => {
        p.M += delta * ((Math.PI * 2) / (p.T * EARTH_YEAR));
        const E = solveKepler(p.M % (Math.PI * 2), p.e);
        const [ox, oy] = orbitPoint(p, E);
        const [sx, sy] = project(ox, oy);
        return { p, E, ox, oy, sx, sy };
      });
      const systemMassRatio = planetStates.reduce((sum, state) => sum + state.p.massRatio, 0);
      const barycenterOffsetX = planetStates.reduce(
        (sum, state) => sum + state.sx * state.p.massRatio,
        0,
      ) / (1 + systemMassRatio);
      const barycenterOffsetY = planetStates.reduce(
        (sum, state) => sum + state.sy * state.p.massRatio,
        0,
      ) / (1 + systemMassRatio);
      const sunX = galacticBarycenterX - barycenterOffsetX;
      const sunY = galacticBarycenterY - barycenterOffsetY;

      // Wrapping the Sun would smear the trails across the screen.
      const wrapped = galacticBarycenterX < 6 && solar.speed > 0;
      if (wrapped) {
        planets.forEach((p) => (p.trail.length = 0));
        halley.trail.length = 0;
      }

      ctx.save();

      // Local tangent of the Sun's ~225–250 Myr circuit around the Galactic
      // centre. It is rendered as an arc here, not as a misleading straight
      // line, while the animation remains deliberately time-compressed.
      ctx.strokeStyle = isNight
        ? "rgba(250, 204, 21, 0.22)"
        : "rgba(161, 98, 7, 0.16)";
      ctx.lineWidth = 0.7;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(-40, galY + Math.sin(-0.45) * Math.min(54, height * 0.075));
      ctx.bezierCurveTo(
        width * 0.28,
        galY - Math.min(64, height * 0.09),
        width * 0.68,
        galY + Math.min(54, height * 0.075),
        width + 40,
        galY + Math.sin(Math.PI * 1.15 - 0.45) * Math.min(54, height * 0.075),
      );
      ctx.stroke();
      ctx.setLineDash([]);

      // Direction of travel
      ctx.strokeStyle = isNight
        ? "rgba(250, 204, 21, 0.35)"
        : "rgba(202, 138, 4, 0.22)";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(sunX + 96, sunY);
      ctx.lineTo(sunX + 124, sunY);
      ctx.lineTo(sunX + 118, sunY - 3);
      ctx.moveTo(sunX + 124, sunY);
      ctx.lineTo(sunX + 118, sunY + 3);
      ctx.stroke();
      ctx.fillStyle = isNight
        ? "rgba(250, 204, 21, 0.5)"
        : "rgba(161, 98, 7, 0.4)";
      ctx.font = "6px monospace";
      ctx.fillText("solar galactic orbit · 230 km/s", sunX + 96, sunY - 6);

      // North galactic pole
      ctx.strokeStyle = isNight
        ? "rgba(56, 189, 248, 0.25)"
        : "rgba(2, 132, 199, 0.18)";
      ctx.lineWidth = 0.7;
      ctx.beginPath();
      ctx.moveTo(sunX, sunY);
      ctx.lineTo(sunX, sunY - 52);
      ctx.stroke();
      ctx.fillStyle = isNight
        ? "rgba(56, 189, 248, 0.45)"
        : "rgba(2, 132, 199, 0.35)";
      ctx.fillText("north galactic pole", sunX + 3, sunY - 44);

      // Ecliptic pole, 60.2° off the galactic pole
      const [epx, epy] = project(0, 0);
      const poleLen = 46;
      const px2 = sunX + epx + Math.sin(solar.eclipticTilt) * -poleLen;
      const py2 = sunY + epy - Math.cos(solar.eclipticTilt) * poleLen;
      ctx.strokeStyle = isNight
        ? "rgba(250, 204, 21, 0.28)"
        : "rgba(161, 98, 7, 0.18)";
      ctx.setLineDash([3, 3]);
      ctx.beginPath();
      ctx.moveTo(sunX, sunY);
      ctx.lineTo(px2, py2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = isNight
        ? "rgba(250, 204, 21, 0.45)"
        : "rgba(161, 98, 7, 0.35)";
      ctx.fillText("ecliptic pole · 60.2°", px2 + 3, py2 - 2);

      // Orbital guide rings are intentionally hidden: the moving bodies and
      // their short trails keep the solar-system composition clean.

      // Sun first, followed by the planets in outward orbital order.
      const sunGrad = ctx.createRadialGradient(sunX, sunY, 0.5, sunX, sunY, 12);
      sunGrad.addColorStop(0, "#ffffff");
      sunGrad.addColorStop(0.25, "#fef08a");
      sunGrad.addColorStop(0.6, "#f59e0b");
      sunGrad.addColorStop(1, "transparent");
      ctx.fillStyle = sunGrad;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(sunX, sunY, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = isNight
        ? "rgba(254, 240, 138, 0.72)"
        : "rgba(161, 98, 7, 0.56)";
      ctx.font = "6px monospace";
      ctx.fillText("sun", sunX + 5, sunY - 5);

      // Planets
      const moonRate = 13.37; // lunar orbits per Earth year
      solar.moonM += delta * ((Math.PI * 2) / EARTH_YEAR) * moonRate;

      planetStates.forEach(({ p, ox, oy, sx, sy }) => {
        const x = sunX + sx;
        const y = sunY + sy;

        // This short trail is the resulting path: orbital velocity around
        // the Sun combined with the shared Galactic motion of the system.
        p.trail.push({ x, y });
        if (p.trail.length > 26) p.trail.shift();
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 0.6;
        for (let t = 1; t < p.trail.length; t++) {
          ctx.globalAlpha = (t / p.trail.length) * 0.3 * (isNight ? 1 : 0.5);
          ctx.beginPath();
          ctx.moveTo(p.trail[t - 1].x, p.trail[t - 1].y);
          ctx.lineTo(p.trail[t].x, p.trail[t].y);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;

        if (p.hasMoon) {
          const moonR = 4.2;
          const [mox, moy] = [
            ox + Math.cos(solar.moonM) * moonR,
            oy + Math.sin(solar.moonM) * moonR,
          ];
          const [msx, msy] = project(mox, moy);
          ctx.fillStyle = "#f8fafc";
          ctx.globalAlpha = isNight ? 0.9 : 0.55;
          ctx.beginPath();
          ctx.arc(sunX + msx, sunY + msy, 0.7, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        if (p.hasRing) {
          ctx.strokeStyle = isNight
            ? "rgba(253, 224, 71, 0.6)"
            : "rgba(202, 138, 4, 0.4)";
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.ellipse(
            x,
            y,
            p.size * 2.1,
            p.size * 0.6,
            solar.eclipticTilt + 0.4,
            0,
            Math.PI * 2,
          );
          ctx.stroke();
        }

        const glow = ctx.createRadialGradient(x, y, 0, x, y, p.size * 2.6);
        glow.addColorStop(0, "#ffffff");
        glow.addColorStop(0.35, p.color);
        glow.addColorStop(1, "transparent");
        ctx.fillStyle = glow;
        ctx.globalAlpha = isNight ? 0.8 : 0.5;
        ctx.beginPath();
        ctx.arc(x, y, p.size * 2.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(x, y, p.size, 0, Math.PI * 2);
        ctx.fill();

        if (p.label) {
          ctx.fillStyle = isNight
            ? "rgba(226, 232, 240, 0.6)"
            : "rgba(15, 23, 42, 0.5)";
          ctx.font = "6px monospace";
          ctx.fillText(p.name.toLowerCase(), x + p.size + 2, y - 1.5);
        }
      });

      // ── Halley's Comet ───────────────────────────────────
      // Retrograde, so the mean anomaly runs backwards.
      const TAU = Math.PI * 2;
      halley.M -= delta * (TAU / (halley.T * EARTH_YEAR));
      const hE = solveKepler(((halley.M % TAU) + TAU) % TAU, halley.e);
      const [hox, hoy, hoz] = inclinedOrbitPoint(halley, hE);
      const [hsx, hsy] = projectInclined(hox, hoy, hoz);
      const cx = sunX + hsx;
      const cy = sunY + hsy;

      // True heliocentric distance in AU: r = a(1 − e·cosE).
      // Outgassing only really starts inside the asteroid belt.
      const rAU = halley.a * (1 - halley.e * Math.cos(hE));
      const activity = Math.max(0, Math.min(1, (5.5 - rAU) / 4.5));

      halley.trail.push({ x: cx, y: cy });
      if (halley.trail.length > 30) halley.trail.shift();
      ctx.strokeStyle = "#a5f3fc";
      ctx.lineWidth = 0.5;
      for (let t = 1; t < halley.trail.length; t++) {
        ctx.globalAlpha =
          (t / halley.trail.length) * 0.22 * (isNight ? 1 : 0.5);
        ctx.beginPath();
        ctx.moveTo(halley.trail[t - 1].x, halley.trail[t - 1].y);
        ctx.lineTo(halley.trail[t].x, halley.trail[t].y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (activity > 0.02) {
        // Both tails point away from the Sun, not backwards along the path.
        const d = Math.hypot(hsx, hsy) || 1;
        const ux = hsx / d;
        const uy = hsy / d;
        const ionLen = 14 + activity * 52;
        const dustLen = ionLen * 0.62;

        // Ion tail: straight, anti-solar, blue.
        const ionGrad = ctx.createLinearGradient(
          cx,
          cy,
          cx + ux * ionLen,
          cy + uy * ionLen,
        );
        ionGrad.addColorStop(0, "rgba(165, 243, 252, 0.75)");
        ionGrad.addColorStop(0.5, "rgba(56, 189, 248, 0.3)");
        ionGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.strokeStyle = ionGrad;
        ctx.globalAlpha = isNight ? 1 : 0.45;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + ux * ionLen, cy + uy * ionLen);
        ctx.stroke();

        // Dust tail: heavier grains lag behind the orbital motion, so it
        // curves off the anti-solar line. Retrograde orbit ⇒ lags the other way.
        const lag = 0.42;
        const dx2 = ux * Math.cos(lag) - uy * Math.sin(lag);
        const dy2 = ux * Math.sin(lag) + uy * Math.cos(lag);
        const dustGrad = ctx.createLinearGradient(
          cx,
          cy,
          cx + dx2 * dustLen,
          cy + dy2 * dustLen,
        );
        dustGrad.addColorStop(0, "rgba(254, 240, 138, 0.5)");
        dustGrad.addColorStop(1, "rgba(245, 158, 11, 0)");
        ctx.strokeStyle = dustGrad;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.quadraticCurveTo(
          cx + (ux + dx2) * 0.5 * dustLen * 0.6,
          cy + (uy + dy2) * 0.5 * dustLen * 0.6,
          cx + dx2 * dustLen,
          cy + dy2 * dustLen,
        );
        ctx.stroke();
        ctx.globalAlpha = 1;

        // Coma
        const comaR = 2 + activity * 3.5;
        const comaGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, comaR);
        comaGrad.addColorStop(0, "#ffffff");
        comaGrad.addColorStop(0.4, "rgba(165, 243, 252, 0.7)");
        comaGrad.addColorStop(1, "transparent");
        ctx.fillStyle = comaGrad;
        ctx.globalAlpha = isNight ? 0.9 : 0.5;
        ctx.beginPath();
        ctx.arc(cx, cy, comaR, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Nucleus
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath();
      ctx.arc(cx, cy, 0.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isNight
        ? "rgba(165, 243, 252, 0.6)"
        : "rgba(14, 116, 144, 0.5)";
      ctx.font = "6px monospace";
      ctx.fillText("1P/halley", cx + 3, cy - 3);

      ctx.restore();
      ctx.globalAlpha = 1;

      drawStarshipPath(delta, elapsed, sunX, sunY);

      // ── F. Protostar accretion ───────────────────────────
      starBirthTimer += delta;
      if (starBirthTimer > 8.5 && starBirths.length < 2) {
        spawnStarBirth();
        starBirthTimer = 0;
      }

      for (let i = starBirths.length - 1; i >= 0; i--) {
        const sb = starBirths[i];
        sb.life += delta * 0.28;

        if (sb.life >= 1.0) {
          stars.push({
            x: sb.x,
            y: sb.y,
            size: 1.4,
            baseAlpha: 0.95,
            twinkleSpeed: 0.045,
            twinklePhase: 0,
            speedX: (Math.random() - 0.5) * 0.06,
            speedY: (Math.random() - 0.5) * 0.06,
            color: sb.color,
          });
          if (stars.length > STAR_COUNT + 10) stars.shift();
          starBirths.splice(i, 1);
          continue;
        }

        ctx.save();
        sb.dust.forEach((d) => {
          d.angle += delta * d.speed;
          d.dist *= 0.992;
          ctx.fillStyle = d.color;
          ctx.globalAlpha = (1 - sb.life) * (isNight ? 0.7 : 0.35);
          ctx.beginPath();
          ctx.arc(
            sb.x + Math.cos(d.angle) * d.dist,
            sb.y + Math.sin(d.angle) * d.dist * 0.55,
            d.size,
            0,
            Math.PI * 2,
          );
          ctx.fill();
        });

        const ringRad = Math.max(1, sb.maxRadius * Math.sin(sb.life * Math.PI));
        ctx.strokeStyle = sb.color;
        ctx.globalAlpha = Math.max(0, (1 - sb.life) * 0.5);
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.ellipse(sb.x, sb.y, ringRad, ringRad * 0.45, 0.3, 0, Math.PI * 2);
        ctx.stroke();

        const coreSize = Math.max(1, 7 * Math.sin(sb.life * Math.PI));
        const coreGrad = ctx.createRadialGradient(
          sb.x,
          sb.y,
          0,
          sb.x,
          sb.y,
          coreSize,
        );
        coreGrad.addColorStop(0, "#ffffff");
        coreGrad.addColorStop(0.35, sb.color);
        coreGrad.addColorStop(1, "transparent");
        ctx.fillStyle = coreGrad;
        ctx.globalAlpha = Math.sin(sb.life * Math.PI);
        ctx.beginPath();
        ctx.arc(sb.x, sb.y, coreSize, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = sb.color;
        ctx.font = "6px monospace";
        ctx.globalAlpha = Math.sin(sb.life * Math.PI) * 0.6;
        ctx.fillText(
          "protostar accretion",
          sb.x - 28,
          sb.y + ringRad * 0.5 + 10,
        );
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      // ── G. Supernovae ────────────────────────────────────
      supernovaTimer += delta;
      if (supernovaTimer > 13 && supernovas.length < 2) {
        spawnSupernova();
        supernovaTimer = 0;
      }

      for (let i = supernovas.length - 1; i >= 0; i--) {
        const sn = supernovas[i];
        sn.life += delta * 0.22;
        if (sn.life >= 1.0) {
          supernovas.splice(i, 1);
          continue;
        }

        ctx.save();
        const prog = sn.life;
        const shockRadius = Math.max(1, sn.maxRadius * Math.sqrt(prog));
        const shockAlpha = (1 - prog) * (isNight ? 0.85 : 0.45);

        ctx.strokeStyle = sn.color;
        ctx.lineWidth = 1.2 * (1 - prog);
        ctx.globalAlpha = Math.max(0, shockAlpha);
        ctx.beginPath();
        ctx.arc(sn.x, sn.y, shockRadius, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = sn.secondaryColor;
        ctx.lineWidth = 0.7;
        ctx.globalAlpha = Math.max(0, shockAlpha * 0.7);
        ctx.beginPath();
        ctx.arc(sn.x, sn.y, shockRadius * 0.65, 0, Math.PI * 2);
        ctx.stroke();

        if (prog < 0.25) {
          const flashGrad = ctx.createRadialGradient(
            sn.x,
            sn.y,
            0,
            sn.x,
            sn.y,
            16,
          );
          flashGrad.addColorStop(0, "#ffffff");
          flashGrad.addColorStop(0.4, sn.color);
          flashGrad.addColorStop(1, "transparent");
          ctx.fillStyle = flashGrad;
          ctx.globalAlpha = (1 - prog / 0.25) * (isNight ? 0.9 : 0.55);
          ctx.beginPath();
          ctx.arc(sn.x, sn.y, 16, 0, Math.PI * 2);
          ctx.fill();
        }

        sn.debris.forEach((deb) => {
          deb.x += deb.vx;
          deb.y += deb.vy;
          deb.alpha = (1 - prog) * (isNight ? 0.8 : 0.35);
          ctx.fillStyle = deb.color;
          ctx.globalAlpha = Math.max(0, deb.alpha);
          ctx.beginPath();
          ctx.arc(deb.x, deb.y, deb.size, 0, Math.PI * 2);
          ctx.fill();
        });

        ctx.fillStyle = sn.color;
        ctx.font = "6px monospace";
        ctx.globalAlpha = Math.max(0, (1 - prog) * 0.7);
        ctx.fillText("supernova · type II", sn.x - 28, sn.y - shockRadius - 5);
        ctx.restore();
      }
      ctx.globalAlpha = 1;

      // ── H. Meteor ────────────────────────────────────────
      meteorTimer += delta;
      if (meteorTimer > 4.5 && !shootingStar) {
        spawnShootingStar();
        meteorTimer = 0;
      }

      if (shootingStar) {
        const m = shootingStar;
        m.x += m.dx;
        m.y += m.dy;
        m.life -= m.decay;

        if (m.life <= 0) {
          shootingStar = null;
        } else {
          ctx.save();
          ctx.globalAlpha = m.life * (isNight ? 0.85 : 0.35);
          const grad = ctx.createLinearGradient(
            m.x,
            m.y,
            m.x - m.dx * 2.8,
            m.y - m.dy * 2.8,
          );
          grad.addColorStop(0, "#ffffff");
          grad.addColorStop(0.3, "#38bdf8");
          grad.addColorStop(1, "transparent");
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(m.x - m.dx * 3, m.y - m.dy * 3);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Printed-page framing is intentionally quiet, so it adds narrative
      // texture without obscuring content or becoming a fake comic panel.
      drawMangaFrame();

      const handleVisibility = () => { paused = document.hidden; if (!paused) { lastTime = performance.now(); cancelAnimationFrame(animationFrameId); animationFrameId = requestAnimationFrame(render); } }; document.addEventListener("visibilitychange", handleVisibility); if (!paused) { animationFrameId = requestAnimationFrame(render); }
    };

    const handleVisibility = () => { paused = document.hidden; if (!paused) { lastTime = performance.now(); cancelAnimationFrame(animationFrameId); animationFrameId = requestAnimationFrame(render); } }; document.addEventListener("visibilitychange", handleVisibility); if (!paused) { animationFrameId = requestAnimationFrame(render); }

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave); document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [isNight, lowFx]);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-0 h-full w-full opacity-90"
      aria-hidden="true"
    />
  );
}
