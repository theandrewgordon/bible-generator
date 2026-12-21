import {Phone} from "./components/Jukebox.jsx";
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const token=location.hash.match(/^#song=([a-zA-Z0-9_-]{32})$/)?.[1];
createRoot(document.getElementById('root')).render(
  <StrictMode>
    {token?<Phone token={token}/>:<App />}
  </StrictMode>,
)
