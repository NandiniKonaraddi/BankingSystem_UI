import Index from "views/Index.js";
import Profile from "views/examples/Profile.js";
import Register from "views/examples/Register.js";
import Login from "views/examples/Login.js";
import CreateAccount from "views/examples/createaccount";
import Depositwithdrawal from "views/examples/depositwithdrawal";
import TransactionHistory from "views/examples/transactionhistory";
import Budget from "views/examples/budget";
import ReportsChart from "views/examples/reportchart";

var routes = [
  {
    path: "/index",
    name: "Dashboard",
    icon: "ni ni-tv-2 text-primary",
    component: <Index />,
    layout: "/admin",
  },
  {
    path: "/user-profile",
    name: "User Profile",
    icon: "ni ni-single-02 text-yellow",
    component: <Profile />,
    layout: "/admin",
  },
  {
    path: "/account",
    name: "Create Account",
    icon: "ni ni-credit-card text-blue",
    component: <CreateAccount />,
    layout: "/admin",
  },
  {
    path: "/deposit",
    name: "Deposit/Withdrawal",
    icon: "ni ni-money-coins text-success",
    component: <Depositwithdrawal />,
    layout: "/admin",
  },
  {
    path: "/budgets",
    name: "Budgets",
    icon: "ni ni-chart-pie-35 text-orange",
    component: <Budget />,
    layout: "/admin",
  },
  {
    path: "/charts",
    name: "Reports Chart",
    icon: "ni ni-chart-bar-32 text-info",
    component: <ReportsChart />,
    layout: "/admin",
  },
  {
    path: "/history",
    name: "Transaction History",
    icon: "ni ni-bullet-list-67 text-red",
    component: <TransactionHistory />,
    layout: "/admin",
  },
  {
    path: "/login",
    name: "Login",
    icon: "ni ni-key-25 text-info",
    component: <Login />,
    layout: "/auth",
  },
  {
    path: "/register",
    name: "Register",
    icon: "ni ni-circle-08 text-pink",
    component: <Register />,
    layout: "/auth",
  },
];

export default routes;
