import { useCallback, useEffect, useState } from "react";
import { getBooks } from "../api/booksApi";
import BookCard from "./BookCard";

function SavedBooks({ refreshKey }) {
  const [books, setBooks] = useState([]);
  const [selectedBookId, setSelectedBookId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBooks = useCallback(async function loadBooks() {
    setIsLoading(true);
    setError("");

    try {
      const response = await getBooks();
      setBooks(response.data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "No se pudo cargar la biblioteca",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      loadBooks();
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, [loadBooks, refreshKey]);

  useEffect(() => {
    if (!selectedBookId) {
      return undefined;
    }

    function closeSelectedBook() {
      setSelectedBookId(null);
    }

    document.addEventListener("click", closeSelectedBook);

    return () => {
      document.removeEventListener("click", closeSelectedBook);
    };
  }, [selectedBookId]);

  function handleBookChange(action) {
    if (action === "deleted") {
      setSelectedBookId(null);
    }

    loadBooks();
  }

  return (
    <section className="app-section saved-section">
      <div className="section-heading">
        <h2>Libros guardados</h2>
        <span className="eyebrow">PostgreSQL</span>
      </div>

      {isLoading && <p className="muted">Cargando libros...</p>}
      {error && <p className="error-message">{error}</p>}

      {!isLoading && !error && books.length === 0 && (
        <p className="empty-state">Todavia no hay libros guardados.</p>
      )}

      <div className="books-grid">
        {books.map((book) => (
          <BookCard
            key={book.id}
            book={book}
            type="saved"
            isSelected={selectedBookId === book.id}
            onSelect={setSelectedBookId}
            onChange={handleBookChange}
          />
        ))}
      </div>
    </section>
  );
}

export default SavedBooks;
