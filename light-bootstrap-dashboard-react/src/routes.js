import Dashboard from "./views/Dashboard.js";
import UserProfile from "./views/UserProfile.js";
import TableList from "./views/TableList.js";
import Managers from "./views/Management.js";
import FinanceHome from "./views/FinanceHome.js";
import Finance from "./views/Finance.js";
import FinanceInventory from "./views/FinanceInventory.js";
import Chatbot from "./views/Chatbot.js";
import Tasks from "./views/Tasks.js";
import TaskDetails from "./views/TaskDetails.js";
import SitesList from "./views/Sites/SitesList.js";
import SiteDetails from "./views/Sites/SiteDetails.js";

const dashboardRoutes = [
  {
    path: "/dashboard",
    name: "Dashboard",
    icon: "nc-icon nc-chart-pie-35",
    component: Dashboard,
    layout: "/admin",
    adminOnly: true
  },
  {
    path: "/labour",
    name: "Labour Management",
    icon: "nc-icon nc-circle-09",
    component: UserProfile,
    layout: "/admin"
  },
  {
    path: "/invent",
    name: "Inventory Management",
    icon: "nc-icon nc-notes",
    component: TableList,
    layout: "/admin"
  },
  {
    path: "/management",
    name: "Management",
    icon: "nc-icon nc-circle-09",
    component: Managers,
    layout: "/admin",
    adminOnly: true
  },
  {
    path: "/finance",
    name: "Finance",
    icon: "nc-icon nc-money-coins",
    component: FinanceHome,
    layout: "/admin",
    adminOnly: true
  },
  {
    path: "/finance-payments",
    name: "Payment History",
    icon: "nc-icon nc-money-coins",
    component: Finance,
    layout: "/admin",
    adminOnly: true,
    invisible: true
  },
  {
    path: "/finance-inventory",
    name: "Inventory Equipment Finance",
    icon: "nc-icon nc-bank",
    component: FinanceInventory,
    layout: "/admin",
    adminOnly: true,
    invisible: true
  },
  {
    path: "/chatbot",
    name: "Chatbot",
    icon: "nc-icon nc-chat-33",
    component: Chatbot,
    layout: "/admin"
  },
  {
    path: "/sites/:siteId",
    name: "Site Details",
    icon: "nc-icon nc-bank",
    component: SiteDetails,
    layout: "/admin",
    invisible: true
  },
  {
    path: "/sites",
    name: "Task",
    icon: "nc-icon nc-bank",
    component: SitesList,
    layout: "/admin"
  },
  {
    path: "/tasks",
    name: "Tasks",
    icon: "nc-icon nc-bullet-list-67",
    component: Tasks,
    layout: "/admin",
    invisible: true
  },
  {
    path: "/task/:id",
    name: "Task Details",
    icon: "nc-icon nc-bullet-list-67",
    component: TaskDetails,
    layout: "/admin",
    invisible: true
  },
];

export default dashboardRoutes;