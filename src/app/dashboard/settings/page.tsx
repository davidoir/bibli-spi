"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useSettings } from "@/hooks/useSettings";
import toast from "react-hot-toast";
import { Settings, Save, ArrowLeft, Book, Clock, Users, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const { session } = useAuth();
  const [settingsData, setSettingsData] = useState({
    loanPeriodDays: "14",
    maxBorrowsPerUser: "5",
    emailNotifications: "true",
    lateFeePerDay: "0.50",
  });
  const [isLoading, setIsLoading] = useState(false);

  const { settings, updateSetting, createSetting } = useSettings();
  const router = useRouter();

  // Initialize settings when data is available
  if (settings.length > 0 && Object.values(settingsData).every(value => value === "" || value === "14" || value === "5" || value === "true" || value === "0.50")) {
    const settingsMap = new Map(settings.map(setting => [setting.key, setting.value]));
    setSettingsData({
      loanPeriodDays: settingsMap.get("loanPeriodDays") || "14",
      maxBorrowsPerUser: settingsMap.get("maxBorrowsPerUser") || "5",
      emailNotifications: settingsMap.get("emailNotifications") || "true",
      lateFeePerDay: settingsMap.get("lateFeePerDay") || "0.50",
    });
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setSettingsData(prev => ({
      ...prev,
      [name]: type === "checkbox" ? (checked ? "true" : "false") : value,
    }));
  };

  const handleSaveSettings = async () => {
    setIsLoading(true);
    try {
      for (const [key, value] of Object.entries(settingsData)) {
        const setting = settings.find(s => s.key === key);
        if (setting) {
          await updateSetting(setting.id, { value });
        } else {
          await createSetting({ key, value, description: "" });
        }
      }
      toast.success("Paramètres enregistrés avec succès");
    } catch (error) {
      console.error("Failed to update settings:", error);
      toast.error("Erreur lors de la sauvegarde des paramètres");
    } finally {
      setIsLoading(false);
    }
  };

  const canManageSettings = session?.user?.role === "ADMIN";

  if (!canManageSettings) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-3">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => router.push("/dashboard")}
                >
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Retour
                </Button>
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Settings className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold text-gray-900">
                  BiblioParoisse
                </span>
              </div>
            </div>
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Accès refusé</h1>
            <p className="text-gray-600">Vous n'avez pas les permissions nécessaires pour accéder à cette page.</p>
            <Button onClick={() => router.push("/dashboard")} className="mt-4">
              Retour au tableau de bord
            </Button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push("/dashboard")}
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Retour
              </Button>
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Settings className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">
                BiblioParoisse
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")}>
                Tableau de bord
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Paramètres</h1>
            <p className="text-gray-600 mt-2">
              Gérez les paramètres de la bibliothèque
            </p>
          </div>
          <Button onClick={handleSaveSettings} disabled={isLoading}>
            <Save className="w-4 h-4 mr-2" />
            {isLoading ? "Enregistrement..." : "Enregistrer"}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card>
            <CardHeader>
              <CardTitle>Emprunts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="loanPeriodDays">Période d'emprunt (jours)</Label>
                <div className="flex items-center space-x-2">
                  <Input
                    id="loanPeriodDays"
                    name="loanPeriodDays"
                    type="number"
                    value={settingsData.loanPeriodDays}
                    onChange={handleInputChange}
                    min="1"
                    max="90"
                    className="w-32"
                  />
                  <span className="text-gray-500">jours</span>
                </div>
                <p className="text-xs text-gray-500">
                  Durée maximale d'un emprunt avant retour
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="maxBorrowsPerUser">Maximum d'emprunts par utilisateur</Label>
                <div className="flex items-center space-x-2">
                  <Input
                    id="maxBorrowsPerUser"
                    name="maxBorrowsPerUser"
                    type="number"
                    value={settingsData.maxBorrowsPerUser}
                    onChange={handleInputChange}
                    min="1"
                    max="20"
                    className="w-32"
                  />
                  <span className="text-gray-500">livres</span>
                </div>
                <p className="text-xs text-gray-500">
                  Nombre maximum de livres qu'un utilisateur peut emprunter simultanément
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="lateFeePerDay">Frais de retard par jour (€)</Label>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-500">€</span>
                  <Input
                    id="lateFeePerDay"
                    name="lateFeePerDay"
                    type="number"
                    value={settingsData.lateFeePerDay}
                    onChange={handleInputChange}
                    min="0"
                    max="5"
                    step="0.01"
                    className="w-32"
                  />
                </div>
                <p className="text-xs text-gray-500">
                  Frais applicable par jour de retard
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Notifications</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="emailNotifications">Notifications par email</Label>
                  <Input
                    id="emailNotifications"
                    name="emailNotifications"
                    type="checkbox"
                    checked={settingsData.emailNotifications === "true"}
                    onChange={handleInputChange}
                  />
                </div>
                <p className="text-xs text-gray-500">
                  Active les notifications par email pour les utilisateurs
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Gestion de la bibliothèque</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3">
                <Button onClick={() => router.push("/dashboard/books")} className="justify-start">
                  <Book className="w-4 h-4 mr-2" />
                  Gestion des livres
                </Button>
                <Button onClick={() => router.push("/dashboard/users")} className="justify-start">
                  <Users className="w-4 h-4 mr-2" />
                  Gestion des utilisateurs
                </Button>
                <Button onClick={() => router.push("/dashboard/borrows")} className="justify-start">
                  <Clock className="w-4 h-4 mr-2" />
                  Gestion des emprunts
                </Button>
                <Button onClick={() => router.push("/dashboard/notifications")} className="justify-start">
                  <Bell className="w-4 h-4 mr-2" />
                  Notifications
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
