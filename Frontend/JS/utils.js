'use strict';

// CONFIG 
const API = 'http://localhost:5231';

// TOKEN HELPERS 
function getToken()        { return localStorage.getItem('token'); }
function setToken(token)   { localStorage.setItem('token', token); }
function removeToken()     { localStorage.removeItem('token'); }
function isLoggedIn()      { return !!getToken(); }

// HEADER FACTORIES 
function authHeaders() {
  return {
    'Content-Type':  'application/json',
    'Authorization': `Bearer ${getToken()}`
  };
}

function jsonHeaders() {
  return { 'Content-Type': 'application/json' };
}

// UNITS & MEASUREMENT TYPES 
const UNITS = {
  Length:      ['Feet', 'Inch', 'Yard', 'Centimeter', 'Meter', 'Kilometer'],
  Weight:      ['Kilogram', 'Gram', 'Pound', 'Ounce'],
  Volume:      ['Litre', 'Millilitre', 'Gallon'],
  Temperature: ['Celsius', 'Fahrenheit', 'Kelvin']
};

const MEASUREMENT_TYPES = Object.keys(UNITS);

function getTypeForUnit(unit) {
  for (const [type, units] of Object.entries(UNITS)) {
    if (units.includes(unit)) return type;
  }
  return null;
}

// REAL API — HISTORY 
// Fetches this user's history from the backend (GET /api/history)
// Backend automatically saves history after every operation via the service layer
// so we never need to POST history manually from the frontend

async function fetchHistory() {
  try {
    const res = await fetch(`${API}/api/history`, {
      headers: authHeaders()
    });
    if (!res.ok) return [];
    return await res.json();
  } catch (e) {
    console.warn('Could not load history from server.', e);
    return [];
  }
}

// ROUTE GUARDS 
function requireAuth() {
  if (!isLoggedIn()) window.location.href = 'index.html';
}

function redirectIfLoggedIn() {
  if (isLoggedIn()) window.location.href = 'dashboard.html';
}