import React, { useState, useEffect } from 'react';

const slides = [
    { url: '/slides/slide1.png' },
    { url: '/slides/slide2.png' },
    { url: '/slides/slide3.png' },
];

const Slider = () => {
    const [current, setCurrent] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrent((prev) => (prev + 1) % slides.length);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    const nextSlide = () => setCurrent((prev) => (prev + 1) % slides.length);
    const prevSlide = () => setCurrent((prev) => (prev - 1 + slides.length) % slides.length);

    return (
        <div className="slider">
            {slides.map((slide, index) => (
                <div
                    key={index}
                    className={`slider-slide ${index === current ? 'active' : ''}`}
                    style={{ backgroundImage: `url(${slide.url})` }}
                >
                </div>
            ))}
            <div className="slider-controls">
                <button className="slider-btn" onClick={prevSlide}>&lt;</button>
                <button className="slider-btn" onClick={nextSlide}>&gt;</button>
            </div>
        </div>
    );
};

export default Slider;
