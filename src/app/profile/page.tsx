"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useUser, useUsers } from "@/hooks/useUsers";
import { useNotifications } from "@/hooks/useNotifications";
import { useBorrows } from "@/hooks/useBorrows";
import toast from "react-hot-toast";
import { User, Settings, Bell, Book, Edit, Save, LogOut, Camera } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, getBorrowStatusLabel } from "@/lib/utils";
import { useRouter } from "next/navigation";

export default function ProfilePage() {
  const { session, signOut, isAuthenticated } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const { user } = useUser(session?.user?.id || null);
  const { updateUser } = useUsers();
  const { notifications } = useNotifications({ userId: session?.user?.id });
  const { borrows } = useBorrows({ userId: session?.user?.id });
  const router = useRouter();

  if (!isAuthenticated || !session) {
    // Only redirect on client side
    if (typeof window !== "undefined") {
      router.push("/login");
    }
    return null;
  }

  // Initialize profile data when user data is available
  if (user && Object.keys(profileData).every(key => profileData[key as keyof typeof profileData] === "")) {
    setProfileData({
      name: user.name || "",
      email: user.email || "",
      phone: user.phone || "",
      address: user.address || "",
    });
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveProfile = async () => {
    setIsLoading(true);
    try {
      await updateUser(session.user.id, profileData);
      setIsEditing(false);
      toast.success("Profil mis à jour");
    } catch (error) {
      console.error("Failed to update profile:", error);
      toast.error("Erreur lors de la mise à jour du profil");
    } finally {
      setIsLoading(false);
    }
  };

  const unreadNotificationsCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">
                BiblioParoisse
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard")}>
                Retour au tableau de bord
              </Button>
              <Button variant="ghost" size="sm" onClick={() => signOut()}>
                <LogOut className="w-4 h-4 mr-2" />
                Déconnexion
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Mon Profil</h1>
            <p className="text-gray-600 mt-2">
              Gérez vos informations personnelles et vos préférences
            </p>
          </div>
          {isEditing ? (
            <Button onClick={handleSaveProfile} disabled={isLoading}>
              <Save className="w-4 h-4 mr-2" />
              {isLoading ? "Enregistrement..." : "Enregistrer"}
            </Button>
          ) : (
            <Button onClick={() => setIsEditing(true)}>
              <Edit className="w-4 h-4 mr-2" />
              Éditer le profil
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Information */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Informations personnelles</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nom complet</Label>
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    value={profileData.name}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={profileData.email}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Téléphone</Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={profileData.phone}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Adresse</Label>
                  <Input
                    id="address"
                    name="address"
                    type="text"
                    value={profileData.address}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Emprunts en cours</CardTitle>
              </CardHeader>
              <CardContent>
                {borrows.length === 0 ? (
                  <p className="text-gray-500">Aucun emprunt en cours</p>
                ) : (
                  <div className="space-y-4">
                    {borrows.map((borrow) => (
                      <div key={borrow.id} className="flex justify-between items-start p-3 border rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{borrow.book.title}</p>
                          <p className="text-sm text-gray-600">
                            Emprunté le {borrow.borrowDate ? formatDate(borrow.borrowDate) : "N/A"}
                          </p>
                          <p className="text-sm text-orange-600 mt-1">
                            Retour prévu le {formatDate(borrow.dueDate)}
                          </p>
                        </div>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          borrow.status === "ACTIVE" ? "bg-blue-100 text-blue-800" :
                          borrow.status === "RETURNED" ? "bg-green-100 text-green-800" :
                          borrow.status === "OVERDUE" ? "bg-red-100 text-red-800" :
                          "bg-orange-100 text-orange-800"
                        }`}>
                          {getBorrowStatusLabel(borrow.status)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Statistiques</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-gray-600">Emprunts totaux</span>
                  <span className="font-medium">{borrows.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Notifications</span>
                  <span className="font-medium">{notifications.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Non lues</span>
                  <span className="font-medium text-blue-600">{unreadNotificationsCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Rôle</span>
                  <span className="font-medium">{session.user.role}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button onClick={() => router.push("/dashboard/books")} className="w-full">
                  <Book className="w-4 h-4 mr-2" />
                  Rechercher des livres
                </Button>
                <Button onClick={() => router.push("/dashboard/notifications")} className="w-full">
                  <Bell className="w-4 h-4 mr-2" />
                  Notifications
                  {unreadNotificationsCount > 0 && (
                    <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-1">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </Button>
                <Button onClick={() => router.push("/dashboard/settings")} className="w-full">
                  <Settings className="w-4 h-4 mr-2" />
                  Paramètres
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Photo de profil</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center">
                <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center mb-4">
                  <User className="w-12 h-12 text-gray-500" />
                </div>
                <Button variant="outline" size="sm" disabled={!isEditing}>
                  <Camera className="w-4 h-4 mr-2" />
                  Changer la photo
                </Button>
                <p className="text-xs text-gray-500 mt-2">
                  JPEG, PNG ou GIF (max. 2MB)
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
