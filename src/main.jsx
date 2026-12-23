import { createRoot } from 'react-dom/client'
import './App.css'
import App from './App.jsx'
import CssBaseline from '@mui/material/CssBaseline'
import { Experimental_CssVarsProvider as CssVarsProvider } from '@mui/material/styles'
import theme from './theme'
import 'react-toastify/dist/ReactToastify.css'
import { store } from './redux/store'
import { Provider } from 'react-redux'
import { BrowserRouter } from 'react-router-dom'
import { PersistGate } from 'redux-persist/integration/react'
import { persistStore } from 'redux-persist'
import { LanguageProvider } from '~/i18n'
import ThemedToastContainer from '~/components/ThemedToastContainer'
import { injectStore } from '~/utils/authorizeAxios'

const persistor = persistStore(store)
injectStore(store)

createRoot(document.getElementById('root')).render(
  <Provider store={store}>
    <PersistGate persistor={persistor}>
      <BrowserRouter basename='/'>
        <CssVarsProvider theme={theme}>
          <LanguageProvider>
            <CssBaseline />
            <App />
            <ThemedToastContainer />
          </LanguageProvider>
        </CssVarsProvider>
      </BrowserRouter>
    </PersistGate>
  </Provider>
)
