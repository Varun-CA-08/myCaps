// import React, { useState } from "react";
// import { Box, Typography } from "@mui/material";
// import Login from "./components/Login.jsx";
// import Register from "./components/Register.jsx";

// const images = [
//   `url(/Flight1.jpg)`, // Ensure Flight1.jpg and Flight2.jpg are in the public folder
//   `url(/Flight2.jpg)`,
// ];

// export default function App() {
//   const [isLogin, setIsLogin] = useState(true);
//   const [bgIndex, setBgIndex] = useState(0);

//   const toggleForm = () => {
//     setIsLogin((prev) => !prev);
//   };

//   const handleMouseMove = (e) => {
//     const width = window.innerWidth;
//     if (e.clientX < width / 2) {
//       setBgIndex(0);
//     } else {
//       setBgIndex(1);
//     }
//   };

//   return (
    
//     <Box
//       onMouseMove={handleMouseMove}
//       sx={{
//         height: "100vh",
//         width: "100vw",
//         backgroundImage: images[bgIndex],
//         backgroundRepeat: "no-repeat",
//         backgroundSize: "cover",
//         backgroundPosition: "center",
//         display: "flex",
//         justifyContent: "flex-start",
//         alignItems: "flex-start",
//         padding: "80px",
//         boxSizing: "border-box",
//         fontFamily: "'Roboto', sans-serif",
//       }}
//     >
//       {/* Left side: Text + Form stacked vertically */}
//       <Box
//         sx={{
//           display: "flex",
//           flexDirection: "column",
//           justifyContent: "flex-start",
//           alignItems: "flex-start",
//           width: 450,
//         }}
//       >
//         {/* Heading text */}
//         <Box
//           sx={{
//             color: "white",
//             fontWeight: "bold",
//             textShadow: "1px 1px 4px rgba(0,0,0,0.7)",
//             textTransform: "uppercase",
//             mb: 4,
//           }}
//         >
//           <Typography
//             variant="h4"
//             sx={{
//               mb: 1,
//               lineHeight: 1.2,
//               fontWeight: 700,
//               fontSize: "2.2rem",
//             }}
//           >
//             To those who love aviation,
//           </Typography>
//           <Typography
//             variant="h4"
//             sx={{
//               lineHeight: 1.2,
//               fontWeight: 700,
//               fontSize: "2.2rem",
//             }}
//           >
//             the sky is home.
//           </Typography>
//         </Box>

//         {/* Login or Register form */}
//         <Box
//           sx={{
//             width: "100%",
//           }}
//         >
//           {isLogin ? (
//             <Login onSwitch={toggleForm} />
//           ) : (
//             <Register onSwitch={toggleForm} />
//           )}
//         </Box>
//       </Box>
//     </Box>
    
//   );
  
// }



// import React from "react";
// import Dashboard from "./components/Dashboard.jsx";  // Adjust the path if Dashboard.jsx is in a different folder

// export default function App() {
//   return (
//     <div>
//       <Dashboard />
//     </div>
//   );
// }






// // src/App.jsx
// import React from 'react';
// import { Box, CssBaseline } from '@mui/material';
// import AuthForm from './components/Authform';

// const App = () => {
//   return (
//     <>
//       <CssBaseline />
//       <Box
//         sx={{
//           height: '100vh',
//           width: '100vw',
//           // backgroundImage: 'url(/Flight6.jpg)',
//           backgroundRepeat: 'no-repeat',          // ✅ Show only once
//           backgroundSize: 'cover',                // ✅ Fill the screen
//           backgroundPosition: 'center',           // ✅ Centered image
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'center',
//           backgroundColor:"#f0eef3ff"
//         }}
//       >
//         <AuthForm />
//       </Box>
//     </>
//   );
// };

// export default App;





