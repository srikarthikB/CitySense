import './App.css'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ExplorePage from './pages/ExplorePage'
import PredictionPage from './pages/PredictionPage'
import InformationPage from './pages/InformationPage'
import HelpCenterPage from './pages/HelpCenterPage'
import ContactPage from './pages/ContactPage'
import FeedbackPage from './pages/FeedbackPage'

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<ExplorePage />} />
                <Route path="/predict" element={<PredictionPage />} />
                <Route path="/about" element={<InformationPage />} />
                <Route path="/how-it-works" element={<InformationPage />} />
                <Route path="/help" element={<HelpCenterPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/feedback" element={<FeedbackPage />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App
