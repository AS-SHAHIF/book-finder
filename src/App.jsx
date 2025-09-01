import { useState, useEffect } from "react";
import "./index.css";

export default function App() {
  const [query, setQuery] = useState("");
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [yearFilter, setYearFilter] = useState("");
  const [authorFilter, setAuthorFilter] = useState("");
  const [darkMode, setDarkMode] = useState(false);

  const searchBooks = async () => {
    if (!query) return;
    setLoading(true);
    try {
      const res = await fetch(
        `https://openlibrary.org/search.json?title=${query}&page=${page}`
      );
      const data = await res.json();

      let results = data.docs;
      if (yearFilter) {
        results = results.filter(
          (book) => book.first_publish_year == yearFilter
        );
      }
      if (authorFilter) {
        results = results.filter((book) =>
          book.author_name?.some((a) =>
            a.toLowerCase().includes(authorFilter.toLowerCase())
          )
        );
      }

      setBooks(results.slice(0, 18));
    } catch (err) {
      console.error("Error fetching books:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    searchBooks();
    // eslint-disable-next-line
  }, [page]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    searchBooks();
  };

  return (
    <div className={darkMode ? "app dark" : "app"}>
      {/* Header */}
      <header className="header">
        <h1>📚 Book Finder</h1>
        <button className="toggle-btn" onClick={() => setDarkMode(!darkMode)}>
          {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
        </button>
      </header>

      {/* Search + Filters */}
      <form className="search-box" onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="🔍 Search by book title..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <input
          type="text"
          placeholder="✍️ Author"
          value={authorFilter}
          onChange={(e) => setAuthorFilter(e.target.value)}
        />
        <input
          type="number"
          placeholder="📅 Year"
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
        />
        <button type="submit">Search</button>
      </form>

      {/* Loading & Empty */}
      {loading && <p className="loading">Loading...</p>}
      {!loading && books.length === 0 && query && (
        <p className="loading">No results found 😢</p>
      )}

      {/* Books Grid */}
      <div className="grid">
        {books.map((book, i) => (
          <div className="card" key={i}>
            <img
              src={
                book.cover_i
                  ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
                  : "https://via.placeholder.com/200x300?text=No+Cover"
              }
              alt={book.title}
            />
            <div className="info">
              <h2>{book.title}</h2>
              <p>{book.author_name ? book.author_name.join(", ") : "Unknown"}</p>
              <span>{book.first_publish_year || "N/A"}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {books.length > 0 && (
        <div className="pagination">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>
            ⬅️ Prev
          </button>
          <span>Page {page}</span>
          <button onClick={() => setPage(page + 1)}>Next ➡️</button>
        </div>
      )}
    </div>
  );
}
