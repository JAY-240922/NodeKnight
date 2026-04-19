import "./app.scss";
import { createBrowserRouter, Navigate, Outlet, RouterProvider } from "react-router-dom";
import React from "react";
import Navbar from "./components/navbar/Navbar";
import Footer from "./components/footer/Footer";
import Home from "./pages/home/Home";
import Gigs from "./pages/gigs/Gigs";
import Gig from "./pages/gig/Gig";
import Login from "./pages/login/Login";
import Register from "./pages/register/Register";
import Clients from "./pages/clients/Clients";
import ClientDetail from "./pages/clients/ClientDetail";
import Freelancers from "./pages/freelancers/Freelancers";
import FreelancerDetail from "./pages/freelancers/FreelancerDetail";
import ClientDashboard from "./pages/clientDashboard/ClientDashboard";
import FreelancerDashboard from "./pages/freelancerDashboard/FreelancerDashboard";
import Add from "./pages/add/Add";
import Orders from "./pages/orders/Orders";
import Messages from "./pages/messages/Messages";
import Message from "./pages/message/Message";
import MyGigs from "./pages/myGigs/MyGigs";
import Settings from "./pages/settings/Settings";
import {
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import Pay from "./pages/pay/Pay";
import Success from "./pages/success/Success";
function App() {
  const queryClient = new QueryClient();

  const Layout = () => {
    return (
      <div className="app">
        <QueryClientProvider client={queryClient}>
          <Navbar />
          <Outlet />
          <Footer />
        </QueryClientProvider>
      </div>
    );
  };

  const router = createBrowserRouter([
    {
      path: "/",
      element: <Layout />,
      children: [
        {
          path: "/",
          element: <Home />,
        },
        {
          path: "/gigs",
          element: <Gigs />,
        },
        {
          path: "/clients",
          element: <Clients />,
        },
        {
          path: "/clients/:id",
          element: <ClientDetail />,
        },
        {
          path: "/freelancers",
          element: <Freelancers />,
        },
        {
          path: "/freelancers/:id",
          element: <FreelancerDetail />,
        },
        {
          path: "/myGigs",
          element: <MyGigs />,
        },
        {
          path: "/orders",
          element: <Orders />,
        },
        {
          path: "/messages",
          element: <Messages />,
        },
        {
          path: "/message/:id",
          element: <Message />,
        },
        {
          path: "/add",
          element: <Add />,
        },
        {
          path: "/gig/:id",
          element: <Gig />,
        },
        {
          path: "/register",
          element: <Register />,
        },
        {
          path: "/login",
          element: <Login />,
        },
        {
          path: "client-dashboard",
          element: <ClientDashboard />,
        },
        {
          path: "freelancer-dashboard",
          element: <FreelancerDashboard />,
        },
        {
          path: "settings",
          element: <Settings />,
        },
        {
          path: "pay/:id",
          element: <Pay />,
        },
        {
          path: "success",
          element: <Success />,
        },
        {
          path: "*",
          element: <Navigate to="/" replace />,
        },
      ],
    },
  ]);

  return <RouterProvider router={router} />;
}

export default App;
