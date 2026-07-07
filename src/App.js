import { useState } from 'react'
import Encuesta from './Encuesta'
import Admin from './Admin'

export default function App() {
  const path = window.location.pathname
  if (path === '/admin') return <Admin />
  return <Encuesta />
}
