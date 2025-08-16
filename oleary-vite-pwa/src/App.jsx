import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// --- Constants ---
const FDI_TEETH = [
  18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28,
  48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38,
];
const SURFACES = ["V", "L", "M", "D"];

const gruvbox = {
  dark0: '#282828',
  dark1: '#3c3836',
  dark2: '#504945',
  dark3: '#665c54',
  light0: '#fbf1c7',
  light1: '#ebdbb2',
  light2: '#d5c4a1',
  red: '#cc241d',
  green: '#98971a',
  yellow: '#d79921',
  blue: '#458588',
  aqua: '#689d6a',
  gray: '#a89984',
};

const styles = {
  body: {
    minHeight: '100vh',
    padding: '16px',
    background: gruvbox.dark0,
    fontFamily: '"JetBrains Mono", monospace',
    color: gruvbox.light1,
  },
  h1: {
    fontSize: '28px',
    fontWeight: 700,
    textAlign: 'center',
    marginBottom: '24px',
    color: gruvbox.light0,
  },
  modeSwitcher: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '24px',
    background: gruvbox.dark1,
    borderRadius: '12px',
    padding: '4px',
  },
  modeButton: (isActive) => ({
    padding: '10px 20px',
    borderRadius: '10px',
    background: isActive ? gruvbox.dark3 : 'transparent',
    color: gruvbox.light1,
    border: 'none',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background 0.2s ease-in-out',
  }),
  card: {
    background: gruvbox.dark1,
    borderRadius: '16px',
    padding: '20px',
    display: 'grid',
    gap: '16px',
    maxWidth: 480,
    margin: '0 auto',
    border: `1px solid ${gruvbox.dark2}`,
  },
  label: {
    marginBottom: '8px',
    color: gruvbox.light2,
    fontWeight: 500,
    fontSize: '14px',
  },
  input: {
    border: `1px solid ${gruvbox.dark3}`,
    background: gruvbox.dark0,
    borderRadius: '10px',
    padding: '12px',
    fontSize: '16px',
    width: '100%',
    boxSizing: 'border-box',
    color: gruvbox.light1,
  },
  resultCard: {
    padding: '20px',
    borderRadius: '12px',
    textAlign: 'center',
    background: gruvbox.dark0,
    border: `1px solid ${gruvbox.dark2}`,
  },
  resultText: {
    fontSize: '14px',
    color: gruvbox.gray,
  },
  resultIndex: {
    fontSize: '28px',
    fontWeight: 700,
    marginTop: '8px',
  },
  toothGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '16px',
  },
  toothCard: {
    border: `1px solid ${gruvbox.dark2}`,
    padding: '12px',
    borderRadius: '12px',
    background: gruvbox.dark1,
  },
  toothHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
  },
  toothButton: (isPresent) => ({
    padding: '6px 12px',
    borderRadius: '8px',
    background: isPresent ? gruvbox.aqua : gruvbox.dark2,
    color: isPresent ? gruvbox.dark0 : gruvbox.light2,
    border: 'none',
    fontWeight: 600,
  }),
  toothPresence: (isPresent) => ({
    fontSize: '12px',
    fontWeight: 600,
    color: isPresent ? gruvbox.aqua : gruvbox.gray,
  }),
  surfaceGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '6px',
  },
  surfaceButton: (isActive, isPresent) => ({
    padding: '10px',
    borderRadius: '8px',
    border: 'none',
    fontSize: '14px',
    fontWeight: 500,
    background: isActive ? gruvbox.red : gruvbox.dark2,
    color: isActive ? gruvbox.light0 : gruvbox.light1,
    opacity: isPresent ? 1 : 0.5,
    cursor: isPresent ? 'pointer' : 'not-allowed',
  }),
};

// --- Helper Functions ---
function formatPercent(n) {
  if (Number.isNaN(n)) return "0.0%";
  return `${n.toFixed(1)}%`;
}

function calcIndex(plaque, examined) {
  if (examined === 0) return 0;
  return (plaque / examined) * 100;
}

// --- Main Component ---
export default function App() {
  const [mode, setMode] = useState('simple');

  // --- State ---
  const [teethCount, setTeethCount] = useState(28);
  const [surfacesPerTooth, setSurfacesPerTooth] = useState(4);
  const [surfacesWithPlaque, setSurfacesWithPlaque] = useState(0);
  const [present, setPresent] = useState(FDI_TEETH.reduce((acc, t) => ({ ...acc, [t]: true }), {}));
  const [plaque, setPlaque] = useState({});

  // --- Memoized Calculations ---
  const totalExaminedSimple = useMemo(() => Math.max(0, teethCount) * Math.max(1, surfacesPerTooth), [teethCount, surfacesPerTooth]);
  const indexSimple = useMemo(() => calcIndex(Math.min(surfacesWithPlaque, totalExaminedSimple), totalExaminedSimple), [surfacesWithPlaque, totalExaminedSimple]);
  const totalExaminedGrid = useMemo(() => Object.values(present).filter(v => v).length * 4, [present]);
  const totalPlaqueGrid = useMemo(() => Object.values(plaque).filter(v => v).length, [plaque]);
  const indexGrid = useMemo(() => calcIndex(totalPlaqueGrid, totalExaminedGrid), [totalPlaqueGrid, totalExaminedGrid]);

  // --- Event Handlers ---
  const togglePresence = (tooth) => {
    setPresent(p => ({ ...p, [tooth]: !p[tooth] }));
    setPlaque(prev => {
      const next = { ...prev };
      SURFACES.forEach(s => delete next[`${tooth}-${s}`]);
      return next;
    });
  };

  const togglePlaque = (tooth, surface) => {
    if (!present[tooth]) return;
    const key = `${tooth}-${surface}`;
    setPlaque(p => ({ ...p, [key]: !p[key] }));
  };

  // --- Dynamic Styles ---
  const resultIndex = mode === 'simple' ? indexSimple : indexGrid;
  const resultColor = resultIndex > 20 ? gruvbox.red : (resultIndex > 10 ? gruvbox.yellow : gruvbox.green);

  return (
    <div style={styles.body}>
      <motion.h1 style={styles.h1} initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        Calculadora O’Leary
      </motion.h1>

      <div style={styles.modeSwitcher}>
        <button onClick={() => setMode('simple')} style={styles.modeButton(mode === 'simple')}>Simple</button>
        <button onClick={() => setMode('grid')} style={styles.modeButton(mode === 'grid')}>Por Diente</button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.25 }}
        >
          {mode === 'simple' ? (
            <div style={styles.card}>
              <div>
                <label style={styles.label}># de dientes examinados</label>
                <input type="number" min={0} max={32} value={teethCount} onChange={e => setTeethCount(parseInt(e.target.value) || 0)} style={styles.input} />
              </div>
              <div>
                <label style={styles.label}>Superficies por diente</label>
                <input type="number" min={1} max={4} value={surfacesPerTooth} onChange={e => setSurfacesPerTooth(parseInt(e.target.value) || 1)} style={styles.input} />
              </div>
              <div>
                <label style={styles.label}>Superficies con placa</label>
                <input type="number" min={0} max={totalExaminedSimple} value={surfacesWithPlaque} onChange={e => setSurfacesWithPlaque(parseInt(e.target.value) || 0)} style={styles.input} />
              </div>
              <div style={styles.resultCard}>
                <div style={styles.resultText}>Superficies examinadas: {totalExaminedSimple}</div>
                <div style={styles.resultText}>Superficies con placa: {Math.min(surfacesWithPlaque, totalExaminedSimple)}</div>
                <div style={{ ...styles.resultIndex, color: resultColor, marginTop: 8 }}>Índice de Placa: {formatPercent(indexSimple)}</div>
              </div>
            </div>
          ) : (
            <div>
              <div style={styles.toothGrid}>
                {FDI_TEETH.map(tooth => (
                  <motion.div key={tooth} style={styles.toothCard} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                    <div style={styles.toothHeader}>
                      <button onClick={() => togglePresence(tooth)} style={styles.toothButton(present[tooth])}>{tooth}</button>
                      <span style={styles.toothPresence(present[tooth])}>{present[tooth] ? 'Presente' : 'Ausente'}</span>
                    </div>
                    <div style={styles.surfaceGrid}>
                      {SURFACES.map(surface => {
                        const key = `${tooth}-${surface}`;
                        const active = !!plaque[key];
                        return (
                          <button key={key} onClick={() => togglePlaque(tooth, surface)} disabled={!present[tooth]} style={styles.surfaceButton(active, present[tooth])}>{surface}</button>
                        );
                      })}
                    </div>
                  </motion.div>
                ))}
              </div>
              <div style={{ ...styles.card, background: 'transparent', border: 'none', marginTop: 24 }}>
                <div style={styles.resultCard}>
                    <div style={styles.resultText}>Superficies examinadas: {totalExaminedGrid}</div>
                    <div style={styles.resultText}>Superficies con placa: {totalPlaqueGrid}</div>
                    <div style={{ ...styles.resultIndex, color: resultColor, marginTop: 8 }}>Índice de Placa: {formatPercent(indexGrid)}</div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}