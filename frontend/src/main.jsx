// import { StrictMode } from "react";
import ReactDom from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import ShopContextProvider from "./context/ShopContext.jsx";
import NotificationProvider from "./context/NotificationContext.jsx";

ReactDom.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <ShopContextProvider>
      <NotificationProvider>
        <App />
      </NotificationProvider>
    </ShopContextProvider>
  </BrowserRouter>
);
