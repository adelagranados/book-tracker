import { useState } from "react";
import { searchBooks } from "../api/booksApi";
import BookCard from "./BookCard";

function SearchBooks({ onBookSaved }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch(event) {
    event.preventDefault();

    if (!query.trim()) {
      setError("Escribe un titulo, autor o palabra clave");
      setResults([]);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await searchBooks(query.trim());
      setResults(response.data);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "No se pudo buscar libros",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="app-section">
      <div className="section-heading">
        <h2>Buscar libros</h2>
        <span className="eyebrow">Open Library</span>
      </div>

      <form className="search-form" onSubmit={handleSearch}>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Titulo, autor o palabra clave"
        />
        <button type="submit" disabled={isLoading}>
          {isLoading ? "Buscando..." : "Buscar"}
        </button>
      </form>

      {error && <p className="error-message">{error}</p>}

      <div className="books-grid">
        {results.map((book, index) => (
          <BookCard
            key={`${book.title}-${book.author}-${book.year}-${index}`}
            book={book}
            type="search"
            onChange={onBookSaved}
          />
        ))}
      </div>
    </section>
  );
}

export default SearchBooks;
