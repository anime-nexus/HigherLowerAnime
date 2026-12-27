import { useEffect, useRef, useState } from 'react';
import './ThemePicker.css';

const DEFAULT_COLOR = '#00fff2';
const STORAGE_KEY = 'hl-accent-color';

const PRESETS = [
  { name: 'Cian', value: '#00fff2' },
  { name: 'Violeta', value: '#b388ff' },
  { name: 'Fucsia', value: '#ff4da6' },
  { name: 'Azul', value: '#4da6ff' },
  { name: 'Dorado', value: '#ffd166' },
  { name: 'Naranja', value: '#ff8c42' },
];

function hexToRgbString(hex) {
  const num = parseInt(hex.slice(1), 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `${r}, ${g}, ${b}`;
}

function applyAccentColor(hex) {
  const validHex = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : DEFAULT_COLOR;
  const rgb = hexToRgbString(validHex);
  const root = document.documentElement;
  root.style.setProperty('--accent', validHex);
  root.style.setProperty('--accent-rgb', rgb);
  root.style.setProperty('--accent-ui', `rgba(${rgb}, 0.82)`);
}

function getInitialColor() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved && /^#[0-9a-fA-F]{6}$/.test(saved) ? saved : DEFAULT_COLOR;
  } catch {
    return DEFAULT_COLOR;
  }
}

export default function ThemePicker() {
  const [open, setOpen] = useState(false);
  const [color, setColor] = useState(getInitialColor);
  const pickerRef = useRef(null);

  useEffect(() => {
    applyAccentColor(color);
    try {
      localStorage.setItem(STORAGE_KEY, color);
    } catch {
      // Ignora si el navegador bloquea localStorage
    }
  }, [color]);

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(e) {
      if (pickerRef.current && !pickerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }

    function handleEscape(e) {
      if (e.key === 'Escape') setOpen(false);
    }

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div className="theme-picker" ref={pickerRef}>
      <button
        type="button"
        className={`theme-toggle ${open ? 'open' : ''}`}
        aria-expanded={open}
        aria-label="Cambiar color de la interfaz"
        onClick={() => setOpen((current) => !current)}
      >
        <span className="theme-dot" style={{ backgroundColor: color }} />
        Colores
      </button>

      {open && (
        <div
          className="theme-panel"
          role="dialog"
          aria-label="Selector de color"
        >
          <p className="theme-label">Color de interfaz</p>

          <div className="theme-swatches">
            {PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                className={`theme-swatch ${color.toLowerCase() === preset.value ? 'selected' : ''}`}
                style={{ backgroundColor: preset.value }}
                title={preset.name}
                aria-label={preset.name}
                onClick={() => setColor(preset.value)}
              />
            ))}
          </div>

          <label className="theme-custom">
            <span>Personalizado</span>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
            />
          </label>

          <button
            type="button"
            className="theme-reset"
            onClick={() => setColor(DEFAULT_COLOR)}
          >
            Restablecer cian
          </button>
        </div>
      )}
    </div>
  );
}
