import os

import psycopg2
import requests
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS
from psycopg2.extras import RealDictCursor


load_dotenv()

app = Flask(__name__)
CORS(app)


def get_connection():
    database_url = os.getenv("DATABASE_URL")

    if not database_url:
        raise RuntimeError("DATABASE_URL no esta configurada en el archivo .env")

    return psycopg2.connect(database_url)


def init_db():
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        CREATE TABLE IF NOT EXISTS books (
            id SERIAL PRIMARY KEY,
            title VARCHAR(255) NOT NULL,
            author VARCHAR(255),
            year INTEGER,
            cover_url TEXT,
            status VARCHAR(50) DEFAULT 'to_read',
            notes TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        """
    )

    conn.commit()
    cursor.close()
    conn.close()


def book_to_dict(book):
    return {
        "id": book["id"],
        "title": book["title"],
        "author": book["author"],
        "year": book["year"],
        "cover_url": book["cover_url"],
        "status": book["status"],
        "notes": book["notes"],
        "created_at": book["created_at"].isoformat() if book["created_at"] else None,
    }


@app.route("/health", methods=["GET"])
def health():
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute("SELECT NOW();")
        result = cursor.fetchone()
        cursor.close()
        conn.close()

        return jsonify({"status": "ok", "database_time": str(result[0])})
    except Exception as error:
        return jsonify({"status": "error", "message": str(error)}), 500


@app.route("/api/books", methods=["GET"])
def get_books():
    try:
        conn = get_connection()
        cursor = conn.cursor(cursor_factory=RealDictCursor)

        cursor.execute("SELECT * FROM books ORDER BY created_at DESC;")
        books = cursor.fetchall()

        cursor.close()
        conn.close()

        return jsonify([book_to_dict(book) for book in books])
    except Exception as error:
        return jsonify({"message": str(error)}), 500


@app.route("/api/books/search", methods=["GET"])
def search_books():
    query = request.args.get("q", "").strip()

    if not query:
        return jsonify({"message": "El parametro q es obligatorio"}), 400

    try:
        response = requests.get(
            "https://openlibrary.org/search.json",
            params={"q": query, "limit": 10},
            timeout=10,
        )
        response.raise_for_status()

        data = response.json()
        results = []

        for book in data.get("docs", []):
            cover_id = book.get("cover_i")
            cover_url = None

            if cover_id:
                cover_url = f"https://covers.openlibrary.org/b/id/{cover_id}-M.jpg"

            results.append(
                {
                    "title": book.get("title"),
                    "author": book.get("author_name", ["Autor desconocido"])[0],
                    "year": book.get("first_publish_year"),
                    "cover_url": cover_url,
                }
            )

        return jsonify(results)
    except requests.RequestException as error:
        return jsonify({"message": "Error al buscar en Open Library", "error": str(error)}), 500


@app.route("/api/books", methods=["POST"])
def create_book():
    data = request.get_json()

    if not data:
        return jsonify({"message": "Debes enviar un JSON"}), 400

    if not data.get("title"):
        return jsonify({"message": "El campo title es obligatorio"}), 400

    try:
        conn = get_connection()
        cursor = conn.cursor(cursor_factory=RealDictCursor)

        cursor.execute(
            """
            INSERT INTO books (title, author, year, cover_url, status, notes)
            VALUES (%s, %s, %s, %s, %s, %s)
            RETURNING *;
            """,
            (
                data.get("title"),
                data.get("author"),
                data.get("year"),
                data.get("cover_url"),
                data.get("status", "to_read"),
                data.get("notes"),
            ),
        )

        new_book = cursor.fetchone()
        conn.commit()

        cursor.close()
        conn.close()

        return jsonify(book_to_dict(new_book)), 201
    except Exception as error:
        return jsonify({"message": str(error)}), 500


@app.route("/api/books/<int:book_id>", methods=["PUT"])
def update_book(book_id):
    data = request.get_json()

    if not data:
        return jsonify({"message": "Debes enviar un JSON"}), 400

    try:
        conn = get_connection()
        cursor = conn.cursor(cursor_factory=RealDictCursor)

        cursor.execute(
            """
            UPDATE books
            SET title = %s,
                author = %s,
                year = %s,
                cover_url = %s,
                status = %s,
                notes = %s
            WHERE id = %s
            RETURNING *;
            """,
            (
                data.get("title"),
                data.get("author"),
                data.get("year"),
                data.get("cover_url"),
                data.get("status"),
                data.get("notes"),
                book_id,
            ),
        )

        updated_book = cursor.fetchone()
        conn.commit()

        cursor.close()
        conn.close()

        if not updated_book:
            return jsonify({"message": "Libro no encontrado"}), 404

        return jsonify(book_to_dict(updated_book))
    except Exception as error:
        return jsonify({"message": str(error)}), 500


@app.route("/api/books/<int:book_id>", methods=["DELETE"])
def delete_book(book_id):
    try:
        conn = get_connection()
        cursor = conn.cursor(cursor_factory=RealDictCursor)

        cursor.execute("DELETE FROM books WHERE id = %s RETURNING *;", (book_id,))
        deleted_book = cursor.fetchone()
        conn.commit()

        cursor.close()
        conn.close()

        if not deleted_book:
            return jsonify({"message": "Libro no encontrado"}), 404

        return jsonify({"message": "Libro eliminado correctamente"})
    except Exception as error:
        return jsonify({"message": str(error)}), 500


if __name__ == "__main__":
    init_db()
    port = int(os.getenv("PORT", 5000))
    app.run(debug=True, port=port)
