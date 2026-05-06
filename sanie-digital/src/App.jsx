import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Shop from './pages/Shop'
import Report from './pages/Report'
import ReportProblem from './pages/ReportProblem'
import Admin from './pages/Admin'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Shop />} />
      <Route path="/warranty" element={<Report />} />
      <Route path="/report" element={<ReportProblem />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
