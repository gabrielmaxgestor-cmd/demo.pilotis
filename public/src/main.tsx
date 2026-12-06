import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { installDemoApi } from './demo/api';
import { loadDemoSeed } from './demo/seed';

installDemoApi();
loadDemoSeed();

createRoot(document.getElementById('root')!).render(<App />);
