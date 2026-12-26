import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Note: StrictMode double-effect unmount is omitted to keep react-leaflet v4 MapContainer
// from calling map.remove() on an active callback-ref Leaflet instance in Vite dev mode.
ReactDOM.createRoot(document.getElementById('root')!).render(<App />);
