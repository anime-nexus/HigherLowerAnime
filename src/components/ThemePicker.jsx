import { useEffect, useRef, useState } from 'react';
import './ThemePicker.css';

const STORAGE_KEY = 'hl-accent-color';

const PRESETS = [
  { name: 'Cian', value: '#00fff2', rgb: '0, 255, 242' },
  { name: 'Violeta', value: '#b388ff', rgb: '179, 136, 255' },
  { name: 'Fucsia', value: '#ff4da6', rgb: '255, 77, 166' },
  { name: 'Azul', value: '#4da6ff', rgb: '77, 166, 255' },
  { name: 'Dorado', value: '#ffd166', rgb: '255, 209, 102' },
  { name: 'Naranja', value: '#ff8c42', rgb: '255, 140, 66' },
  { name: 'Menta', value: '#38ef7d', rgb: '56, 239, 125' },
  { name: 'Lima', value: '#b8ff4d', rgb: '184, 255, 77' },
  { name: 'Coral', value: '#ff5e6c', rgb: '255, 94, 108' },
  { name: 'Sakura', value: '#ff99c8', rgb: '255, 153, 200' },
  { name: 'Índigo', value: '#7c8cff', rgb: '124, 140, 255' },
  { name: 'Plateado', value: '#e2e8f0', rgb: '226, 232, 240' },
];

function applyAccentColor(preset) {
  const root = document.documentElement;
  root.style.setProperty('--accent', preset.value);
  root.style.setProperty('--accent-rgb', preset.rgb);
  root.style.setProperty('--accent-ui', `rgba(${preset.rgb}, 0.82)`);
}

function getInitialPreset() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return PRESETS.find((preset) => preset.value === saved) || PRESETS[0];
  } catch {
    return PRESETS[0];
  }
}

export default function ThemePicker() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(getInitialPreset);
  const pickerRef = useRef(null);

  useEffect(() => {
    applyAccentColor(selected);
    try {
      localStorage.setItem(STORAGE_KEY, selected.value);
    } catch {
      // Ignora si el navegador bloquea localStorage
    }
  }, [selected]);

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
        <span
          className="theme-dot"
          style={{ backgroundColor: selected.value }}
        />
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
                className={`theme-swatch ${selected.value === preset.value ? 'selected' : ''}`}
                style={{ backgroundColor: preset.value }}
                title={preset.name}
                aria-label={preset.name}
                onClick={() => setSelected(preset)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
