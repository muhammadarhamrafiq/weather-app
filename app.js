// Weather App JavaScript
class WeatherApp {
    constructor() {
        this.form = document.getElementById('weatherForm');
        this.locationInput = document.getElementById('location');
        this.unitSelect = document.getElementById('unit');
        this.loading = document.getElementById('loading');
        this.weatherResult = document.getElementById('weatherResult');
        this.errorMessage = document.getElementById('errorMessage');
        
        this.initializeEventListeners();
        this.addInputAnimations();
    }

    initializeEventListeners() {
        this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        this.locationInput.addEventListener('input', () => this.clearMessages());
    }

    addInputAnimations() {
        // Add focus animations to inputs
        const inputs = document.querySelectorAll('.form-input, .form-select');
        inputs.forEach(input => {
            input.addEventListener('focus', (e) => {
                e.target.style.transform = 'translateY(-2px)';
            });
            
            input.addEventListener('blur', (e) => {
                if (!e.target.value) {
                    e.target.style.transform = 'translateY(0)';
                }
            });
        });
    }

    async handleFormSubmit(e) {
        e.preventDefault();
        
        const location = this.locationInput.value.trim();
        const unit = this.unitSelect.value;
        
        if (!location) {
            this.showError('Please enter a location');
            return;
        }

        this.clearMessages();
        this.showLoading();
        
        try {
            // Mock weather data - replace with actual API call
            const weatherData = await this.getMockWeatherData(location, unit);
            this.displayWeatherData(weatherData);
           
        }
         catch (error) {
            this.showError('Failed to fetch weather data. Please try again.');
        } finally {
            this.hideLoading();
        }
    }

    // Mock weather data generator - replace with actual API integration
    async getMockWeatherData(location, unit) {
        const APIKEY = "KGVW65ZLATH9FV6XUHT5G9MVQ" // should be in the env but its the public key so not a big deal

        const iconset = {
            snow: '❄️',
            rain: '🌧️',
            fog: '🌫️',
            wind: '🌬️',
            cloudy: '☁️',
            "partly-cloudy-day": '⛅',
            "partly-cloudy-night": '☁️🌙',
            "clear-day": '☀️',
            "clear-night": '🌕'
        };

        const dataStream = await fetch(`https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${location}?key=${APIKEY}&unitGroup=${unit}`);
        const weatherData = await dataStream.json();


        console.log(weatherData)

        return {
            location: this.capitalizeLocation(weatherData.resolvedAddress),
            temperature: weatherData.currentConditions.temp,
            feels_like: weatherData.currentConditions.feelslike,
            unit: unit,
            description: weatherData.description,
            icon: iconset[weatherData.currentConditions.icon],
            humidity: weatherData.currentConditions.humidity, // 40-80%
            wind_speed: weatherData.currentConditions.windspeed, // 5-25 km/h or mph
            pressure: weatherData.currentConditions.pressure // 1000-1050 hPa
        };
    }

    capitalizeLocation(location) {
        return location.split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
    }

    displayWeatherData(data) {
        // Update weather icon in header
        document.querySelector('.weather-icon').textContent = data.icon;
        
        const tempUnit = {
            us: "°F",
            metric: "°C",
            uk: "°C",
            base: "K"
        }[data.unit];

        // Update weather information
        document.getElementById('weatherLocation').textContent = data.location;
        document.getElementById('weatherTemp').textContent = `${data.temperature}${tempUnit}`;
        document.getElementById('weatherDescription').textContent = data.description;
        document.getElementById('feelsLike').textContent = `${data.feels_like}${tempUnit}`;
        document.getElementById('humidity').textContent = `${data.humidity}%`;
        

        const windUnit = {
            us: "mph",
            uk: "mph",
            metric: "km/h",
            base: "m/s"
        }[data.unit];
        document.getElementById('windSpeed').textContent = `${data.wind_speed} ${windUnit}`;
        document.getElementById('pressure').textContent = `${data.pressure} hPa`;
        
        // Show result with animation
        this.weatherResult.classList.add('show');
        
        // Update form button text
        const submitBtn = document.querySelector('.submit-btn span');
        submitBtn.textContent = 'Update Weather';
    }

    showLoading() {
        this.loading.style.display = 'flex';
        this.weatherResult.classList.remove('show');
        this.errorMessage.classList.remove('show');
    }

    hideLoading() {
        this.loading.style.display = 'none';
    }

    showError(message) {
        this.errorMessage.querySelector('p').textContent = message;
        this.errorMessage.classList.add('show');
        this.weatherResult.classList.remove('show');
    }

    clearMessages() {
        this.errorMessage.classList.remove('show');
        this.weatherResult.classList.remove('show');
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Add some interactive features
document.addEventListener('DOMContentLoaded', () => {
    // Initialize weather app
    new WeatherApp();
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && e.ctrlKey) {
            document.getElementById('weatherForm').dispatchEvent(new Event('submit'));
        }
    });
    
    // Add weather icon rotation on hover
    const weatherIcon = document.querySelector('.weather-icon');
    weatherIcon.addEventListener('mouseenter', () => {
        weatherIcon.style.transform = 'rotate(360deg)';
        weatherIcon.style.transition = 'transform 0.6s ease';
    });
    
    weatherIcon.addEventListener('mouseleave', () => {
        weatherIcon.style.transform = 'rotate(0deg)';
    });
    
    // Add subtle parallax effect to container
    document.addEventListener('mousemove', (e) => {
        const container = document.querySelector('.container');
        const x = (e.clientX / window.innerWidth) * 10;
        const y = (e.clientY / window.innerHeight) * 10;
        
        container.style.transform = `perspective(1000px) rotateX(${y - 5}deg) rotateY(${x - 5}deg)`;
    });
});

// Add some weather-related Easter eggs
const weatherEmojis = ['🌤️', '☀️', '🌧️', '⛈️', '🌈', '❄️', '🌪️', '🌊'];
let emojiIndex = 0;

setInterval(() => {
    const icon = document.querySelector('.weather-icon');
    if (!document.querySelector('.weather-result.show')) {
        emojiIndex = (emojiIndex + 1) % weatherEmojis.length;
        icon.textContent = weatherEmojis[emojiIndex];
    }
}, 3000);

/* 
TODO: Integration with actual weather API
To connect this app with a real weather service:

1. Sign up for a weather API (e.g., OpenWeatherMap, WeatherAPI)
2. Replace the getMockWeatherData method with actual API calls
3. Add error handling for network issues
4. Implement geolocation for automatic location detection
5. Add weather forecasts and historical data

Example API integration:
async function fetchWeatherData(location, unit) {
    const API_KEY = 'your_api_key_here';
    const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${location}&units=${unit}&appid=${API_KEY}`
    );
    return await response.json();
}
*/
