import { useState, useEffect } from "react";
import { Setting } from "@/types";
import axios from "axios";

export const useSettings = () => {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        const response = await axios.get("/api/settings");
        setSettings(response.data);
        setError(null);
      } catch (err) {
        setError("Failed to fetch settings");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const createSetting = async (settingData: Omit<Setting, "id" | "createdAt" | "updatedAt">) => {
    try {
      const response = await axios.post("/api/settings", settingData);
      setSettings((prev) => [...prev, response.data]);
      return response.data;
    } catch (err) {
      setError("Failed to create setting");
      console.error(err);
      throw err;
    }
  };

  const updateSetting = async (id: string, settingData: Partial<Setting>) => {
    try {
      const response = await axios.put(`/api/settings/${id}`, settingData);
      setSettings((prev) =>
        prev.map((setting) => (setting.id === id ? response.data : setting))
      );
      return response.data;
    } catch (err) {
      setError("Failed to update setting");
      console.error(err);
      throw err;
    }
  };

  const deleteSetting = async (id: string) => {
    try {
      await axios.delete(`/api/settings/${id}`);
      setSettings((prev) => prev.filter((setting) => setting.id !== id));
    } catch (err) {
      setError("Failed to delete setting");
      console.error(err);
      throw err;
    }
  };

  const getSetting = (key: string): string | null => {
    const setting = settings.find((s) => s.key === key);
    return setting?.value ?? null;
  };

  return {
    settings,
    loading,
    error,
    createSetting,
    updateSetting,
    deleteSetting,
    getSetting,
  };
};

export const useSetting = (id: string | null) => {
  const [setting, setSetting] = useState<Setting | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    const fetchSetting = async () => {
      try {
        setLoading(true);
        const response = await axios.get(`/api/settings/${id}`);
        setSetting(response.data);
        setError(null);
      } catch (err) {
        setError("Failed to fetch setting");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSetting();
  }, [id]);

  return {
    setting,
    loading,
    error,
  };
};
