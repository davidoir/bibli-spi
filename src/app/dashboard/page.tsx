"use client";

import { useAuth } from "@/hooks/useAuth";
import { useBooks } from "@/hooks/useBooks";
import { useBorrows } from "@/hooks/useBorrows";
import { useUsers } from "@/hooks/useUsers";
import { Book, BarChart3, Users, Clock, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDate } from "@/lib/utils";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
  const { session, signOut, isAuthenticated } = useAuth();
  const { books, loading: booksLoading } = useBooks();
  const { borrows, loading: borrowsLoading } = useBorrows();
  const { users, loading: usersLoading } = useUsers();
  const router = useRouter();

  if (!isAuthenticated || !session) {
    // Only redirect on client side
    if (typeof window !== "undefined") {
      router.push("/login");
    }
    return null;
  }

  const activeBorrows = borrows.filter(borrow => borrow.status === "ACTIVE").length;
  const availableBooks = books.filter(book => book.status === "AVAILABLE").length;

  const recentBorrows = borrows
    .filter(borrow => borrow.status === "ACTIVE" && borrow.borrowDate)
    .sort((a, b) => {
      if (!a.borrowDate || !b.borrowDate) return 0;
      return new Date(b.borrowDate).getTime() - new Date(a.borrowDate).getTime();
    })
    .slice(0, 5);

  const quickActions = [
    {
      title: "Ajouter un livre",
      description: "Scanner ou saisir les informations d'un nouveau livre",
      icon: Book,
      action: () => router.push("/dashboard/books/add"),
      roles: ["ADMIN", "VOLUNTEER"],
    },
    {
      title: "Rechercher un livre",
      description: "Rechercher dans le catalogue",
      icon: BarChart3,
      action: () => router.push("/dashboard/books"),
      roles: ["ADMIN", "VOLUNTEER", "USER"],
    },
    {
      title: "Gérer les emprunts",
      description: "Voir et modifier les emprunts",
      icon: Clock,
      action: () => router.push("/dashboard/borrows"),
      roles: ["ADMIN", "VOLUNTEER"],
    },
    {
      title: "Gérer les utilisateurs",
      description: "Ajouter ou modifier des utilisateurs",
      icon: Users,
      action: () => router.push("/dashboard/users"),
      roles: ["ADMIN", "VOLUNTEER"],
    },
  ];

  const filteredActions = quickActions.filter(action => 
    action.roles.includes(session.user?.role || "USER")
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Book className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">
                BiblioParoisse
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                {session.user?.name}
              </div>
              <Button variant="ghost" size="sm" onClick={() => router.push("/profile")}>
                Mon Profil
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
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>
          <p className="text-gray-600 mt-2">
            Bienvenue sur le système de gestion de la bibliothèque paroissiale
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Total des livres
              </CardTitle>
            </CardHeader>
            <CardContent>
              {booksLoading ? (
                <>
                  <Skeleton className="h-8 w-16 mb-1" />
                  <Skeleton className="h-4 w-24" />
                </>
              ) : (
                <>
                  <div className="text-2xl font-bold text-gray-900">{books.length}</div>
                  <div className="text-sm text-green-600">{availableBooks} disponibles</div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Emprunts actifs
              </CardTitle>
            </CardHeader>
            <CardContent>
              {borrowsLoading ? (
                <>
                  <Skeleton className="h-8 w-12 mb-1" />
                  <Skeleton className="h-4 w-32" />
                </>
              ) : (
                <>
                  <div className="text-2xl font-bold text-gray-900">{activeBorrows}</div>
                  <div className="text-sm text-blue-600">
                    {activeBorrows > 0 ? `${Math.round((activeBorrows / books.length) * 100)}% des livres empruntés` : "Aucun emprunt"}
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Utilisateurs
              </CardTitle>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <>
                  <Skeleton className="h-8 w-12 mb-1" />
                  <Skeleton className="h-4 w-36" />
                </>
              ) : (
                <>
                  <div className="text-2xl font-bold text-gray-900">{users.length}</div>
                  <div className="text-sm text-gray-500">Membres de la bibliothèque</div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Rôle
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">
                {session.user?.role}
              </div>
              <div className="text-sm text-gray-500">
                Permissions du compte
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <h2 className="text-lg font-semibold text-gray-900">Actions rapides</h2>
            <div className="grid grid-cols-1 gap-4">
              {filteredActions.map((action, index) => (
                <Card key={index} onClick={action.action} className="cursor-pointer hover:border-blue-500 transition-colors">
                  <CardHeader>
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <action.icon className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-base">{action.title}</CardTitle>
                        <CardDescription className="text-sm">
                          {action.description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-lg font-semibold text-gray-900">
                Emprunts récents
              </h2>
              {session.user?.role !== "USER" && (
                <Button variant="ghost" size="sm" onClick={() => router.push("/dashboard/borrows")}>
                  Voir tout
                </Button>
              )}
            </div>
            <div className="space-y-4">
              {borrowsLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Card key={i} className="bg-white">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <Skeleton className="h-5 w-40" />
                          <Skeleton className="h-4 w-24" />
                        </div>
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-4 w-28" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                recentBorrows.map((borrow) => (
                  <Card key={borrow.id} className="bg-white">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-gray-900">
                            {borrow.book.title}
                          </p>
                          <p className="text-sm text-gray-600">
                            {borrow.user.name}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600">
                            Emprunté le: {borrow.borrowDate && formatDate(borrow.borrowDate)}
                          </p>
                          <p className="text-sm text-orange-600">
                            Rendu le: {borrow.dueDate && formatDate(borrow.dueDate)}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
