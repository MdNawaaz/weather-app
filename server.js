const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.static('public'));

const API_KEY = process.env.WEATHERSTACK_API_KEY;
const BASE_URL = 'http://api.weatherstack.com';

app.get('/api/weather/current/:location', async (req, res) => {
  try {
    const { location } = req.params;
    const { units = 'm' } = req.query;
    
    const response = await axios.get(`${BASE_URL}/current`, {
      params: {
        access_key: API_KEY,
        query: location,
        units: units
      }
    });
    
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching current weather:', error.response?.data || error.message);
    res.status(500).json({ 
      error: 'Failed to fetch weather data',
      details: error.response?.data || error.message 
    });
  }
});

app.get('/api/weather/forecast/:location', async (req, res) => {
  try {
    const { location } = req.params;
    const { forecast_days = 7, hourly = 1, units = 'm' } = req.query;
    
    const response = await axios.get(`${BASE_URL}/forecast`, {
      params: {
        access_key: API_KEY,
        query: location,
        forecast_days: forecast_days,
        hourly: hourly,
        units: units
      }
    });
    
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching forecast:', error.response?.data || error.message);
    res.status(500).json({ 
      error: 'Failed to fetch forecast data',
      details: error.response?.data || error.message 
    });
  }
});

app.get('/api/weather/combined/:location', async (req, res) => {
  try {
    const { location } = req.params;
    const { forecast_days = 7, hourly = 1, units = 'm' } = req.query;
    
    const [currentResponse, forecastResponse] = await Promise.all([
      axios.get(`${BASE_URL}/current`, {
        params: {
          access_key: API_KEY,
          query: location,
          units: units
        }
      }),
      axios.get(`${BASE_URL}/forecast`, {
        params: {
          access_key: API_KEY,
          query: location,
          forecast_days: forecast_days,
          hourly: hourly,
          units: units
        }
      })
    ]);
    
    res.json({
      current: currentResponse.data,
      forecast: forecastResponse.data
    });
  } catch (error) {
    console.error('Error fetching combined weather data:', error.response?.data || error.message);
    res.status(500).json({ 
      error: 'Failed to fetch weather data',
      details: error.response?.data || error.message 
    });
  }
});

app.get('/api/weather/historical/:location', async (req, res) => {
  try {
    const { location } = req.params;
    const { historical_date, units = 'm' } = req.query;
    
    if (!historical_date) {
      return res.status(400).json({ error: 'historical_date parameter is required' });
    }
    
    const response = await axios.get(`${BASE_URL}/historical`, {
      params: {
        access_key: API_KEY,
        query: location,
        historical_date: historical_date,
        units: units
      }
    });
    
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching historical weather:', error.response?.data || error.message);
    res.status(500).json({ 
      error: 'Failed to fetch historical weather data',
      details: error.response?.data || error.message 
    });
  }
});

app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

app.listen(PORT, () => {
  console.log(`Weather monitoring server running on port ${PORT}`);
  console.log(`API Key configured: ${API_KEY ? 'Yes' : 'No'}`);
});
