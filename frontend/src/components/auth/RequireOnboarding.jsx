import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * 
 * @param {object} props
 */
const RequireOnboarding = ({ children }) => {
  const { authTokens, onboardingCompleted } = useAuth();
  const location = useLocation();

  if (!authTokens) {
    // Jeśli brak tokenów - przekirowanie na stronę logowania ALE użytkownik może wrócić tam gdzie chciał wejść po zalogowaniu
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (onboardingCompleted === null) {
    // Czekając na odpowiedź z serwera - ekran ładowania
    return <div>Sprawdzanie statusu użytkownika...</div>; // TODO: Spinner
  }
  if (!onboardingCompleted) {
    // Jeśli brak onboardingu - przekierowanie na stronę onboardingu
    return <Navigate to="/onboarding" replace />;
  }
  // DOSTĘP PRZYZNANY jeśli kod dotarł tutaj
  return children;
};

export default RequireOnboarding;