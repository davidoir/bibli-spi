import { useState, useEffect } from "react";
import { Notification, NotificationWithRelations, NotificationSearchParams } from "@/types";
import axios from "axios";

export const useNotifications = (params: NotificationSearchParams = {}) => {
  const [notifications, setNotifications] = useState<NotificationWithRelations[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        const queryParams = new URLSearchParams();
        if (params.userId) queryParams.set("userId", params.userId);
        if (params.isRead !== undefined) queryParams.set("isRead", params.isRead.toString());

        const response = await axios.get(`/api/notifications?${queryParams.toString()}`);
        setNotifications(response.data);
        setError(null);
      } catch (err) {
        setError("Failed to fetch notifications");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [params]);

  const createNotification = async (notificationData: Omit<Notification, "id" | "isRead" | "sentAt">) => {
    try {
      const response = await axios.post("/api/notifications", notificationData);
      setNotifications((prev) => [...prev, response.data]);
      return response.data;
    } catch (err) {
      setError("Failed to create notification");
      console.error(err);
      throw err;
    }
  };

  const updateNotification = async (id: string, notificationData: Partial<Notification>) => {
    try {
      const response = await axios.put(`/api/notifications/${id}`, notificationData);
      setNotifications((prev) =>
        prev.map((notification) => (notification.id === id ? response.data : notification))
      );
      return response.data;
    } catch (err) {
      setError("Failed to update notification");
      console.error(err);
      throw err;
    }
  };

  const markAsRead = async (id: string) => {
    try {
      const response = await axios.patch(`/api/notifications/${id}`, { isRead: true });
      setNotifications((prev) =>
        prev.map((notification) => (notification.id === id ? response.data : notification))
      );
      return response.data;
    } catch (err) {
      setError("Failed to mark notification as read");
      console.error(err);
      throw err;
    }
  };

  const deleteNotification = async (id: string) => {
    try {
      await axios.delete(`/api/notifications/${id}`);
      setNotifications((prev) => prev.filter((notification) => notification.id !== id));
    } catch (err) {
      setError("Failed to delete notification");
      console.error(err);
      throw err;
    }
  };

  return {
    notifications,
    loading,
    error,
    createNotification,
    updateNotification,
    markAsRead,
    deleteNotification,
  };
};

export const useNotification = (id: string | null) => {
  const [notification, setNotification] = useState<NotificationWithRelations | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    const fetchNotification = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/notifications/${id}`);
        setNotification(response.data);
        setError(null);
      } catch (err) {
        setError("Failed to fetch notification");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchNotification();
  }, [id]);

  return {
    notification,
    loading,
    error,
  };
};
