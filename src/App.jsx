import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeProvider';
import Navbar from './components/Navbar/Navbar';
import Footer from './components/Footer/Footer';

const Home = lazy(() => import('./pages/Home/Home'));
const Calculator = lazy(() => import('./pages/Calculator/Calculator'));
const About = lazy(() => import('./pages/About/About'));

const App = () => {
    return (
        <ThemeProvider>
            <BrowserRouter>
                <div className="app-shell">
                    <Navbar />
                    <main className="app-main">
                        <Suspense fallback={<div className="route-loader">Loading page...</div>}>
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/calculator" element={<Calculator />} />
                                <Route path="/about" element={<About />} />
                                <Route path="*" element={<Navigate to="/" replace />} />
                            </Routes>
                        </Suspense>
                    </main>
                    <Footer />
                </div>
            </BrowserRouter>
        </ThemeProvider>
    );
};

export default App;
