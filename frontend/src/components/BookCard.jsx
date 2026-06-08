import { useState } from 'react'
import { createBook, deleteBook, updateBook } from '../api/booksApi'

const statusOptions = [
  { value: 'to_read', label: 'Por leer' },
  { value: 'reading', label: 'Leyendo' },
  { value: 'finished', label: 'Terminado' },
  { value: 'paused', label: 'Pausado' },
]

function BookCover({ coverUrl, title }) {
  if (coverUrl) {
    return <img className="book-cover" src={coverUrl} alt={`Portada de ${title}`} />
  }

  return (
    <div className="book-cover cover-placeholder" aria-label="Sin portada">
      <span>Sin portada</span>
    </div>
  )
}

function BookCard({ book, type = 'search', isSelected = false, onSelect, onChange }) {
  const [status, setStatus] = useState(book.status || 'to_read')
  const [notes, setNotes] = useState(book.notes || '')
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState('')

  const isSavedBook = type === 'saved'
  const statusLabel =
    statusOptions.find((option) => option.value === (book.status || status))?.label ||
    book.status ||
    status

  function handleSelectBook(event) {
    if (isSavedBook) {
      event.stopPropagation()
      onSelect?.(book.id)
    }
  }

  function handleCloseEditor(event) {
    event.stopPropagation()
    onSelect?.(null)
  }

  async function handleSaveBook() {
    setIsSaving(true)
    setMessage('')

    try {
      await createBook({
        title: book.title,
        author: book.author,
        year: book.year,
        cover_url: book.cover_url,
        status: 'to_read',
        notes: '',
      })
      setMessage('Guardado')
      onChange?.()
    } catch (error) {
      setMessage(error.response?.data?.message || 'No se pudo guardar')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleUpdateBook() {
    setIsSaving(true)
    setMessage('')

    try {
      await updateBook(book.id, {
        title: book.title,
        author: book.author,
        year: book.year,
        cover_url: book.cover_url,
        status,
        notes,
      })
      setMessage('Actualizado')
      onChange?.()
    } catch (error) {
      setMessage(error.response?.data?.message || 'No se pudo actualizar')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDeleteBook() {
    setIsSaving(true)
    setMessage('')

    try {
      await deleteBook(book.id)
      onChange?.('deleted')
    } catch (error) {
      setMessage(error.response?.data?.message || 'No se pudo eliminar')
      setIsSaving(false)
    }
  }

  return (
    <article
      className={`book-card ${isSavedBook ? 'selectable' : ''} ${isSelected ? 'selected' : ''}`}
      onClick={handleSelectBook}
    >
      {isSavedBook && isSelected && (
        <button
          type="button"
          className="card-close-button"
          onClick={handleCloseEditor}
          aria-label="Cerrar libro seleccionado"
        >
          x
        </button>
      )}

      <BookCover coverUrl={book.cover_url} title={book.title} />

      <div className="book-info">
        <div>
          <h3>{book.title}</h3>
          <p className="book-meta">
            {book.author || 'Autor desconocido'}
            {book.year ? `, ${book.year}` : ''}
          </p>
        </div>

        {isSavedBook && !isSelected && (
          <div className="book-summary">
            <span className="status-pill">{statusLabel}</span>
            {book.notes && <p className="notes-preview">{book.notes}</p>}
          </div>
        )}

        {isSavedBook && isSelected ? (
          <div className="book-editor" onClick={(event) => event.stopPropagation()}>
            <label>
              Status
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Notes
              <textarea
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                rows="3"
                placeholder="Notas del libro"
              />
            </label>

            <div className="card-actions">
              <button type="button" onClick={handleUpdateBook} disabled={isSaving}>
                {isSaving ? 'Guardando...' : 'Actualizar'}
              </button>
              <button
                type="button"
                className="secondary danger"
                onClick={handleDeleteBook}
                disabled={isSaving}
              >
                Eliminar
              </button>
            </div>
          </div>
        ) : null}

        {!isSavedBook && (
          <div className="card-actions">
            <button type="button" onClick={handleSaveBook} disabled={isSaving}>
              {isSaving ? 'Guardando...' : 'Guardar libro'}
            </button>
          </div>
        )}

        {message && <p className="card-message">{message}</p>}
      </div>
    </article>
  )
}

export default BookCard
