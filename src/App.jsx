import { Routes, Route } from 'react-router-dom'
import WargaLayout from './layouts/WargaLayout'
import AdminLayout from './layouts/AdminLayout'
import Beranda from './pages/warga/Beranda'
import Iuran from './pages/warga/Iuran'
import Mutasi from './pages/warga/Mutasi'
import Agenda from './pages/warga/Agenda'
import AgendaDetail from './pages/warga/AgendaDetail'
import Pengeluaran from './pages/warga/Pengeluaran'
import Login from './pages/admin/Login'
import Dashboard from './pages/admin/Dashboard'
import AdminAgenda from './pages/admin/AdminAgenda'
import Audit from './pages/admin/Audit'
export default function App() {
  return (<Routes>
    <Route element={<WargaLayout />}><Route index element={<Beranda />} /><Route path="iuran" element={<Iuran />} /><Route path="mutasi" element={<Mutasi />} /><Route path="agenda" element={<Agenda />} /><Route path="agenda/:id" element={<AgendaDetail />} /><Route path="pengeluaran" element={<Pengeluaran />} /></Route>
    <Route path="admin/login" element={<Login />} />
    <Route path="admin" element={<AdminLayout />}><Route index element={<Dashboard />} /><Route path="agenda" element={<AdminAgenda />} /><Route path="riwayat" element={<Audit />} /></Route>
  </Routes>)
}
