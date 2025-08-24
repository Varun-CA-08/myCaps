import { io } from "socket.io-client";

const API_BASE_URL = "http://localhost:4000"; 

// Create socket connection
const socket = io(API_BASE_URL);

// Export the socket to use in your app
export default socket;
