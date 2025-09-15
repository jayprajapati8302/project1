import React, { createContext } from "react";
import { io } from "socket.io-client";
const socket = io(import.meta.env.VITE_API_URL || "http://localhost:5000");
export const SocketContext = createContext(socket);
export const SocketProvider = ({ children }) => (
  <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
);
