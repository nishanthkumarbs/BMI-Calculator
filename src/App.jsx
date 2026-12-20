import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeProvider';
import Navbar from './Components/Navbar/Navbar';
import Home from './Components/Home/Home';
import Calculator from './Components/Calculator/Calculator';
import About from './Components/About/About';
import { AdBanner320x50, NativeAdSlot, SponsoredLinkSlot } from './Components/Ads/AdSlots';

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
                    <footer className="app-footer">
                        <p>
                            FitMetrics Pro &bull; Educational health &amp; fitness metrics. Not a
                            substitute for clinical medical advice.
                        </p>
                    </footer>
                </div>
            </BrowserRouter>
        </ThemeProvider>
    );
};

export default App;
