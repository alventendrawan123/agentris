import { Route, Routes } from 'react-router-dom'
import Catatan from './pages/Catatan'
import Dashboard from './pages/Dashboard'
import Riwayat from './pages/Riwayat'
import Ulasan from './pages/Ulasan'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/catat" element={<Catatan />} />
      <Route path="/riwayat" element={<Riwayat />} />
      <Route path="/ulasan" element={<Ulasan />} />
    </Routes>
  )
}

export default App
