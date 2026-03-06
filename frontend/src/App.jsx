import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { I18nProvider } from './i18n/I18nProvider';
import { ThemeProvider } from './theme/ThemeProvider';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Devices from './pages/Devices';
import DeviceDetail from './pages/DeviceDetail';
import DiffViewer from './pages/DiffViewer';
import ChangeLog from './pages/ChangeLog';
import Alerts from './pages/Alerts';
import Rollback from './pages/Rollback';
import Settings from './pages/Settings';
import './App.css';

function App() {
  return (
    <ThemeProvider>
      <I18nProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="devices" element={<Devices />} />
              <Route path="devices/:id" element={<DeviceDetail />} />
              <Route path="devices/:id/diff/:snapshotA/:snapshotB" element={<DiffViewer />} />
              <Route path="changelog" element={<ChangeLog />} />
              <Route path="alerts" element={<Alerts />} />
              <Route path="rollback" element={<Rollback />} />
              <Route path="settings" element={<Settings />} />
              <Route path="*" element={<div className="empty-state"><h3>Halaman Tidak Ditemukan</h3></div>} />
            </Route>
          </Routes>
        </BrowserRouter>
      </I18nProvider>
    </ThemeProvider>
  );
}

export default App;
