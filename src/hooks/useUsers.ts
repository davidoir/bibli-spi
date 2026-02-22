import { useState, useEffect } from "react";
import { User, UserWithRelations, UserSearchParams } from "@/types";
import axios from "axios";

export const useUsers = (params: UserSearchParams = {}) => {
  const [users, setUsers] = useState<UserWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const queryParams = new URLSearchParams();
        if (params.q) queryParams.set("q", params.q);
        if (params.role) queryParams.set("role", params.role);
        if (params.isActive !== undefined) queryParams.set("isActive", params.isActive.toString());

        const response = await axios.get(`/api/users?${queryParams.toString()}`);
        setUsers(response.data);
        setError(null);
      } catch (err) {
        setError("Failed to fetch users");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [params]);

  const createUser = async (userData: Omit<User, "id" | "createdAt" | "updatedAt">) => {
    try {
      const response = await axios.post("/api/users", userData);
      setUsers((prev) => [...prev, response.data]);
      return response.data;
    } catch (err) {
      setError("Failed to create user");
      console.error(err);
      throw err;
    }
  };

  const updateUser = async (id: string, userData: Partial<User>) => {
    try {
      const response = await axios.put(`/api/users/${id}`, userData);
      setUsers((prev) =>
        prev.map((user) => (user.id === id ? response.data : user))
      );
      return response.data;
    } catch (err) {
      setError("Failed to update user");
      console.error(err);
      throw err;
    }
  };

  const deleteUser = async (id: string) => {
    try {
      await axios.delete(`/api/users/${id}`);
      setUsers((prev) => prev.filter((user) => user.id !== id));
    } catch (err) {
      setError("Failed to delete user");
      console.error(err);
      throw err;
    }
  };

  return {
    users,
    loading,
    error,
    createUser,
    updateUser,
    deleteUser,
  };
};

export const useUser = (id: string | null) => {
  const [user, setUser] = useState<UserWithRelations | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    const fetchUser = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/users/${id}`);
        setUser(response.data);
        setError(null);
      } catch (err) {
        setError("Failed to fetch user");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [id]);

  return {
    user,
    loading,
    error,
  };
};
