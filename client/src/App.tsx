import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import DataPage from './pages/DataPage'
import QRPage from './pages/QRPage'
import './index.css'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/qr" element={<QRPage />} />
        <Route path="/tiq-internal/dashboard" element={<DataPage />} />
      </Routes>
    </BrowserRouter>
  )
}
