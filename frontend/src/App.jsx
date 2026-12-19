import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ExplorePage from './pages/ExplorePage'
import PredictionPage from './pages/PredictionPage'

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<ExplorePage />} />
                  <Route path="/predict" element={<PredictionPage />} />
              </Routes>
        </BrowserRouter>
    )
}

export default App