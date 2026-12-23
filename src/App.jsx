import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeProvider';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';
import Home from './pages/Home/Home';
import Calculator from './pages/Calculator/Calculator';
import About from './pages/About/About';
import { AdBanner320x50, NativeAdSlot, SponsoredLinkSlot } from './components/Ads/AdSlots';

const App = () => {
    return (
        <ThemeProvider>
            <BrowserRouter>
                <div className="app-shell">
                    <Navbar />
                    <main className="app-main">
                        <AdBanner320x50 />
                        <Routes>
                            <Route path="/" element={<Home />} />
                            <Route path="/calculator" element={<Calculator />} />
                            <Route path="/about" element={<About />} />
                        </Routes>
                        <SponsoredLinkSlot />
                        <NativeAdSlot />
                    </main>
                    <Footer />
                </div>
            </BrowserRouter>
        </ThemeProvider>
    );
};

export default App;
