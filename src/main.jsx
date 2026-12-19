import React from 'react'
import {createRoot} from 'react-dom/client'
import App from './page'
import './globals.css'
if(new URLSearchParams(location.search).has('scorer')) location.replace('https://cricdaily-dcc-deli.salman237.chatgpt.site/?scorer=1')
else createRoot(document.getElementById('root')).render(<App/>)
