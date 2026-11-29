import { ChakraProvider, ColorModeScript } from '@chakra-ui/react';
import ReactDOM from 'react-dom/client';
import reportWebVitals from './reportWebVitals';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterMoment } from '@mui/x-date-pickers/AdapterMoment';
import { chakraTheme, muiTheme } from './utils/theme';
import { ThemeProvider } from '@mui/material/styles';

import 'moment/locale/pt-br';
import AppContextProvider from './context/AppContext';
import { GoogleOAuthProvider } from '@react-oauth/google';

// Providers, Contexts
import FeatureGuideProvider from './context/FeatureGuideContext';
import UIContextProvider from './context/UIContext';

import AppRoutes from './AppRoutes';
import { BrowserRouter } from 'react-router-dom';
import ErrorBoundary from './components/common/ErrorBoundary';
import { initClarity } from './services/analytics/clarity';
import { unlockOrientation } from './services/platform/screen-orientation.service';
import { isCapacitor } from './utils/isCapacitor';

const clientId = import.meta.env.VITE_GOOGLE_AUTH_CLIENT_ID;

initClarity();

// No app Android, libera a rotação de tela.
if (isCapacitor()) {
  unlockOrientation();
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <ThemeProvider theme={muiTheme} defaultMode='light'>
    <ChakraProvider theme={chakraTheme}>
      <ColorModeScript initialColorMode={chakraTheme.config.initialColorMode} />
      <GoogleOAuthProvider clientId={clientId!}>
        <AppContextProvider>
          <UIContextProvider>
            <LocalizationProvider
              dateAdapter={AdapterMoment}
              adapterLocale='pt-br'
            >
              <FeatureGuideProvider>
                <BrowserRouter>
                  <ErrorBoundary>
                    <AppRoutes />
                  </ErrorBoundary>
                </BrowserRouter>
              </FeatureGuideProvider>
            </LocalizationProvider>
          </UIContextProvider>
        </AppContextProvider>
      </GoogleOAuthProvider>
    </ChakraProvider>
  </ThemeProvider>,
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
