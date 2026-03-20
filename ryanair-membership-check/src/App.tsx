import { Routes, Route } from 'react-router-dom'
import { HomePage } from './pages/HomePage'
import { CallbackPage } from './pages/CallbackPage'
import { ResultPage } from './pages/ResultPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/oauth/callback" element={<CallbackPage />} />
      <Route path="/result" element={<ResultPage />} />
    </Routes>
  )
}
