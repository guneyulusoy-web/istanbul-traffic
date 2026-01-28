import React from 'react'
import { createRoot } from 'react-dom/client'
import IstanbulTrafficPredictor from './IstanbulTrafficPredictor.jsx'

const root = createRoot(document.getElementById('root'))
root.render(
  <React.StrictMode>
    <IstanbulTrafficPredictor />
  </React.StrictMode>
)
