import { useState, useEffect } from "react";
import { Book, BookWithRelations, BookSearchParams } from "@/types";
import axios from "axios";

export const useBooks = (params: BookSearchParams = {}) => {
  const [books, setBooks] = useState<BookWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBooks = async () => {
      try {
        setLoading(true);
        const queryParams = new URLSearchParams();
        if (params.q) queryParams.set("q", params.q);
        if (params.category) queryParams.set("category", params.category);
        if (params.status) queryParams.set("status", params.status);

        const response = await axios.get(`/api/books?${queryParams.toString()}`);
        setBooks(response.data);
        setError(null);
      } catch (err) {
        setError("Failed to fetch books");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchBooks();
  }, [params]);

  const createBook = async (bookData: Omit<Book, "id" | "createdAt" | "updatedAt">) => {
    try {
      const response = await axios.post("/api/books", bookData);
      setBooks((prev) => [...prev, response.data]);
      return response.data;
    } catch (err) {
      setError("Failed to create book");
      console.error(err);
      throw err;
    }
  };

  const updateBook = async (id: string, bookData: Partial<Book>) => {
    try {
      const response = await axios.put(`/api/books/${id}`, bookData);
      setBooks((prev) =>
        prev.map((book) => (book.id === id ? response.data : book))
      );
      return response.data;
    } catch (err) {
      setError("Failed to update book");
      console.error(err);
      throw err;
    }
  };

  const deleteBook = async (id: string) => {
    try {
      await axios.delete(`/api/books/${id}`);
      setBooks((prev) => prev.filter((book) => book.id !== id));
    } catch (err) {
      setError("Failed to delete book");
      console.error(err);
      throw err;
    }
  };

  return {
    books,
    loading,
    error,
    createBook,
    updateBook,
    deleteBook,
  };
};

export const useBook = (id: string | null) => {
  const [book, setBook] = useState<BookWithRelations | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    const fetchBook = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/books/${id}`);
        setBook(response.data);
        setError(null);
      } catch (err) {
        setError("Failed to fetch book");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchBook();
  }, [id]);

  return {
    book,
    loading,
    error,
  };
};
