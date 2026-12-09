
import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'

import Layout from './components/Layout'
import Home from './pages/Home'
import Menu from './pages/Menu'
import Detail from './pages/Detail'
import Visit from './pages/Visit'
import Admin from './pages/Admin'

import './style.css'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>

        {/* Public Website Routes */}
        <Route element={<Layout />}>
          <Route index element={<Home />} />

          {['coffee', 'tea', 'desserts', 'new', 'offers'].map(
            (path) => (
              <Route
                key={path}
                path={path}
                element={<Menu />}
              />
            )
          )}

          <Route path="menu/:id" element={<Detail />} />
          <Route path="visit" element={<Visit />} />

          <Route
            path="*"
            element={
              <section className="shell section">
                <h1>Nothing brewing here.</h1>
                <Link className="btn primary" to="/">
                  Go home
                </Link>
              </section>
            }
          />
        </Route>

        {/* Independent Admin Routes */}
        <Route path="/admin" element={<Admin />} />

      </Routes>
    </BrowserRouter>
  </React.StrictMode>
)
