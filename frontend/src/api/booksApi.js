import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000'

const api = axios.create({
  baseURL: API_URL,
})

export function getBooks() {
  return api.get('/api/books')
}

export function searchBooks(query) {
  return api.get('/api/books/search', {
    params: { q: query },
  })
}

export function createBook(book) {
  return api.post('/api/books', book)
}

export function updateBook(id, book) {
  return api.put(`/api/books/${id}`, book)
}

export function deleteBook(id) {
  return api.delete(`/api/books/${id}`)
}
