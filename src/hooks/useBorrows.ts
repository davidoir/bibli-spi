import { useState, useEffect } from "react";
import { Borrow, BorrowWithRelations, BorrowSearchParams } from "@/types";
import axios from "axios";

export const useBorrows = (params: BorrowSearchParams = {}) => {
  const [borrows, setBorrows] = useState<BorrowWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBorrows = async () => {
      try {
        setLoading(true);
        const queryParams = new URLSearchParams();
        if (params.userId) queryParams.set("userId", params.userId);
        if (params.bookId) queryParams.set("bookId", params.bookId);
        if (params.status) queryParams.set("status", params.status);

        const response = await axios.get(`/api/borrows?${queryParams.toString()}`);
        setBorrows(response.data);
        setError(null);
      } catch (err) {
        setError("Failed to fetch borrows");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchBorrows();
  }, [params]);

  const createBorrow = async (borrowData: Omit<Borrow, "id">) => {
    try {
      const response = await axios.post("/api/borrows", borrowData);
      setBorrows((prev) => [...prev, response.data]);
      return response.data;
    } catch (err) {
      setError("Failed to create borrow");
      console.error(err);
      throw err;
    }
  };

  const updateBorrow = async (id: string, borrowData: Partial<Borrow>) => {
    try {
      const response = await axios.put(`/api/borrows/${id}`, borrowData);
      setBorrows((prev) =>
        prev.map((borrow) => (borrow.id === id ? response.data : borrow))
      );
      return response.data;
    } catch (err) {
      setError("Failed to update borrow");
      console.error(err);
      throw err;
    }
  };

  const deleteBorrow = async (id: string) => {
    try {
      await axios.delete(`/api/borrows/${id}`);
      setBorrows((prev) => prev.filter((borrow) => borrow.id !== id));
    } catch (err) {
      setError("Failed to delete borrow");
      console.error(err);
      throw err;
    }
  };

  return {
    borrows,
    loading,
    error,
    createBorrow,
    updateBorrow,
    deleteBorrow,
  };
};

export const useBorrow = (id: string | null) => {
  const [borrow, setBorrow] = useState<BorrowWithRelations | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    const fetchBorrow = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/borrows/${id}`);
        setBorrow(response.data);
        setError(null);
      } catch (err) {
        setError("Failed to fetch borrow");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchBorrow();
  }, [id]);

  return {
    borrow,
    loading,
    error,
  };
};
