import { Home, Users, Package, Truck, DollarSign, Wrench, BarChart3, MapPin } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Link, useLocation } from "wouter";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

const menuItems = [
  {
    title: "Dashboard",
    url: "/",
    icon,
  {
    title: "Labour",
    url: "/labour",
    icon,
  {
    title: "Inventory",
    url: "/inventory",
    icon,
  {
    title: "Rentals",
    url: "/rentals",
    icon,
  {
    title: "Sites",
    url: "/sites",
    icon,
  {
    title: "Finance",
    url: "/finance",
    icon,
  {
    title: "Services",
    url: "/services",
    icon,
  {
    title: "Reports",
    url: "/reports",
    icon,
];

export function AppSidebar() {
  const [location] = useLocation();

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground font-bold text-lg">
            C
          </div>
          <div className="flex flex-col">
            <span className="text-base font-semibold">Consolv</span>
            <span className="text-xs text-muted-foreground">Construction ERP</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild isActive={location === item.url} data-testid={`link-${item.title.toLowerCase()}`}>
                    <Link href={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary text-primary-foreground text-sm">AM</AvatarFallback>
          </Avatar>
          <div className="flex flex-col flex-1 min-w-0">
            <span className="text-sm font-medium truncate">Admin Manager</span>
            <span className="text-xs text-muted-foreground truncate">admin@consolv.ai</span>
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
