import { clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

export function createPageUrl(pageName) {
  // Convert page name to URL path
  const pageMap = {
    "Home": "/",
    "Explore": "/explore",
    "Sessions": "/sessions",
    "Messages": "/messages",
    "Credits": "/credits",
    "Profile": "/profile",
    "UserProfile": "/user-profile"
  };
  
  return pageMap[pageName] || "/";
}
