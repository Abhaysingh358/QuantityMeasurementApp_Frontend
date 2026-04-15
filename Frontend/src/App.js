import React, { useState } from 'react';
import { isLoggedIn, removeToken } from './utils/token';
import AuthPage from './components/AuthPage';
import DashboardPage from './components/DashboardPage';

export default function App() {
  const [loggedIn, setLoggedIn] = useState(isLoggedIn());

  function handleLogin() {
    setLoggedIn(true);
  }

  function handleLogout() {
    removeToken();
    setLoggedIn(false);
  }

  return loggedIn
    ? <DashboardPage onLogout={handleLogout} />
    : <AuthPage      onLogin={handleLogin}  />;
}
