import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Home, Compass, Calendar, MessageSquare, Wallet, User, 
  Menu, X, Star, TrendingUp
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

const navigationItems = [
  { title: "Home", url: createPageUrl("Home"), icon: Home },
  { title: "Explore", url: createPageUrl("Explore"), icon: Compass },
  { title: "Sessions", url: createPageUrl("Sessions"), icon: Calendar },
  { title: "Messages", url: createPageUrl("Messages"), icon: MessageSquare },
  { title: "Credits", url: createPageUrl("Credits"), icon: Wallet },
  { title: "Profile", url: createPageUrl("Profile"), icon: User },
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me().catch(() => null),
  });

  const { data: unreadCount } = useQuery({
    queryKey: ['unreadMessages', user?.email],
    queryFn: async () => {
      if (!user) return 0;
      const messages = await base44.entities.Message.filter({ 
        receiver_id: user.email, 
        read: false 
      });
      return messages.length;
    },
    enabled: !!user,
  });

  return (
    <SidebarProvider>
      <style dangerouslySetInnerHTML={{
        __html: `
        :root {
          --primary-50: #FFF7ED;
          --primary-100: #FFEDD5;
          --primary-200: #FED7AA;
          --primary-500: #F97316;
          --primary-600: #EA580C;
          --primary-700: #C2410C;
          --secondary-500: #8B5CF6;
          --secondary-600: #7C3AED;
        }
        `
      }} />
      
      <div className="min-h-screen flex w-full bg-gradient-to-br from-orange-50 via-purple-50 to-pink-50">
        <Sidebar className="border-r border-orange-100 bg-white/80 backdrop-blur-xl">
          <SidebarHeader className="border-b border-orange-100 p-6">
            <Link to={createPageUrl("Home")} className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-xl text-gray-900">TradeCraft</h2>
                <p className="text-xs text-gray-500">Exchange Skills</p>
              </div>
            </Link>
          </SidebarHeader>
          
          <SidebarContent className="p-3">
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navigationItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        className={`hover:bg-orange-50 hover:text-orange-700 transition-all duration-200 rounded-xl mb-1 relative ${
                          location.pathname === item.url 
                            ? 'bg-gradient-to-r from-orange-500 to-purple-600 text-white hover:text-white shadow-md' 
                            : ''
                        }`}
                      >
                        <Link to={item.url} className="flex items-center gap-3 px-4 py-3">
                          <item.icon className="w-5 h-5" />
                          <span className="font-medium">{item.title}</span>
                          {item.title === "Messages" && unreadCount > 0 && (
                            <Badge className="ml-auto bg-red-500 text-white">
                              {unreadCount}
                            </Badge>
                          )}
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            {user && (
              <SidebarGroup className="mt-6">
                <div className="px-4 py-3 bg-gradient-to-br from-orange-50 to-purple-50 rounded-xl border border-orange-100">
                  <div className="flex items-center gap-2 mb-2">
                    <Wallet className="w-4 h-4 text-orange-600" />
                    <span className="text-sm font-medium text-gray-700">Your Credits</span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-purple-600">
                      {user.credits || 10}
                    </span>
                    <span className="text-sm text-gray-500">credits</span>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <span className="text-sm text-gray-600">
                      {user.average_rating > 0 ? user.average_rating.toFixed(1) : 'New'} rating
                    </span>
                  </div>
                </div>
              </SidebarGroup>
            )}
          </SidebarContent>

          <SidebarFooter className="border-t border-orange-100 p-4">
            {user ? (
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10 border-2 border-orange-200">
                  <AvatarImage src={user.profile_image} />
                  <AvatarFallback className="bg-gradient-to-br from-orange-400 to-purple-500 text-white font-semibold">
                    {user.full_name?.charAt(0) || user.email?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 text-sm truncate">
                    {user.full_name || 'User'}
                  </p>
                  <p className="text-xs text-gray-500 truncate">{user.email}</p>
                </div>
              </div>
            ) : (
              <Link to={createPageUrl("Home")}>
                <button className="w-full px-4 py-2 bg-gradient-to-r from-orange-500 to-purple-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200">
                  Sign In
                </button>
              </Link>
            )}
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col overflow-hidden">
          <header className="bg-white/80 backdrop-blur-xl border-b border-orange-100 px-6 py-4 md:hidden">
            <div className="flex items-center justify-between">
              <SidebarTrigger className="hover:bg-orange-50 p-2 rounded-lg transition-colors duration-200" />
              <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-purple-600">
                TradeCraft
              </h1>
              <div className="w-10" />
            </div>
          </header>

          <div className="flex-1 overflow-auto">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}