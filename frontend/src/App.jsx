import { useState } from 'react'
import './App.css'
import SavedBooks from './components/SavedBooks'
import SearchBooks from './components/SearchBooks'

function App() {
  const [refreshKey, setRefreshKey] = useState(0)

  function refreshSavedBooks() {
    setRefreshKey((currentKey) => currentKey + 1)
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <span className="eyebrow">Book Tracker</span>
          <h1>Book Tracker</h1>
        </div>
        <p>Busca libros, guardalos y lleva el seguimiento de tu lectura.</p>
      </header>

      <SearchBooks onBookSaved={refreshSavedBooks} />
      <SavedBooks refreshKey={refreshKey} />
    </main>
  )
}

export default App

