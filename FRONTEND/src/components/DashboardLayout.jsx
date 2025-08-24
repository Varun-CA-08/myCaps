// import * as React from 'react';
// import { styled, useTheme, createTheme, ThemeProvider } from '@mui/material/styles';
// import FlightSearch from './FlightContent'; // adjust path as needed
// import BaggageContent from './BaggageContent';

// import {
//   Box,
//   Drawer as MuiDrawer,
//   AppBar as MuiAppBar,
//   Toolbar,
//   List,
//   CssBaseline,
//   Typography,
//   Divider,
//   IconButton,
//   ListItem,
//   ListItemButton,
//   ListItemIcon,
//   ListItemText,
//   Paper,
// } from '@mui/material';

// import {
//   Menu as MenuIcon,
//   ChevronLeft as ChevronLeftIcon,
//   ChevronRight as ChevronRightIcon,
//   Dashboard as DashboardIcon,
//   Flight as FlightIcon,
//   Luggage as LuggageIcon,
//   Build as BuildIcon,
// } from '@mui/icons-material';

// const drawerWidth = 240;

// const coolTheme = createTheme({
//   palette: {
//     primary: { main: '#8f4caaff', contrastText: '#fff' },
//     secondary: { main: '#6a1b9a' },
//     background: { default: '#f4f6f8', paper: '#fff' },
//     text: { primary: '#a049bbff', secondary: '#555' },
//   },
//   typography: {
//     fontFamily: "'Roboto', 'Helvetica', 'Arial', sans-serif",
//     fontWeightMedium: 600,
//   },
// });

// const openedMixin = (theme) => ({
//   width: drawerWidth,
//   transition: theme.transitions.create('width', {
//     easing: theme.transitions.easing.sharp,
//     duration: theme.transitions.duration.enteringScreen,
//   }),
//   overflowX: 'hidden',
//   backgroundColor: coolTheme.palette.background.paper,
// });

// const closedMixin = (theme) => ({
//   transition: theme.transitions.create('width', {
//     easing: theme.transitions.easing.sharp,
//     duration: theme.transitions.duration.leavingScreen,
//   }),
//   overflowX: 'hidden',
//   width: `calc(${theme.spacing(7)} + 1px)`,
//   backgroundColor: coolTheme.palette.background.paper,
//   [theme.breakpoints.up('sm')]: { width: `calc(${theme.spacing(8)} + 1px)` },
// });

// const DrawerHeader = styled('div')(({ theme }) => ({
//   display: 'flex',
//   alignItems: 'center',
//   justifyContent: 'flex-end',
//   padding: theme.spacing(0, 1),
//   ...theme.mixins.toolbar,
// }));

// const AppBar = styled(MuiAppBar, {
//   shouldForwardProp: (prop) => prop !== 'open',
// })(({ theme, open }) => ({
//   backgroundColor: coolTheme.palette.primary.main,
//   color: '#fff',
//   zIndex: theme.zIndex.drawer + 1,
//   transition: theme.transitions.create(['width', 'margin'], {
//     easing: theme.transitions.easing.sharp,
//     duration: theme.transitions.duration.leavingScreen,
//   }),
//   ...(open && {
//     marginLeft: drawerWidth,
//     width: `calc(100% - ${drawerWidth}px)`,
//     transition: theme.transitions.create(['width', 'margin'], {
//       easing: theme.transitions.easing.sharp,
//       duration: theme.transitions.duration.enteringScreen,
//     }),
//   }),
// }));

// const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(
//   ({ theme, open }) => ({
//     width: drawerWidth,
//     flexShrink: 0,
//     whiteSpace: 'nowrap',
//     boxSizing: 'border-box',
//     ...(open
//       ? {
//           ...openedMixin(theme),
//           '& .MuiDrawer-paper': openedMixin(theme),
//         }
//       : {
//           ...closedMixin(theme),
//           '& .MuiDrawer-paper': closedMixin(theme),
//         }),
//   }),
// );

// // Components for each section content

// const DashboardContent = () => (
//   <Typography variant='h4'>
//    Welcome to the Airport Management Dashboard. Select a menu item to view details.
//   </Typography>
// );

// // const FlightContent = () => (
// //   <Paper sx={{ p: 2 }}>
// //     <Typography variant="h5" gutterBottom>Flight Details</Typography>
// //     <Typography>Here you can manage flights, schedules, and statuses.</Typography>
    
// //     {/* Add your flight data or components here */}
// //   </Paper>
// // );

// // const BaggageContent = () => (
// //   <Paper sx={{ p: 2 }}>
// //     <Typography variant="h5" gutterBottom>Baggage Information</Typography>
// //     <Typography>Track and manage baggage handling and status.</Typography>
// //     {/* Add your baggage data or components here */}
// //   </Paper>
// // );

// const OperationContent = () => (
//   <Paper sx={{ p: 2 }}>
//     <Typography variant="h5" gutterBottom>Operations Overview</Typography>
//     <Typography>Manage airport operations, maintenance, and logistics.</Typography>
//     {/* Add your operation data or components here */}
//   </Paper>
// );

// export default function MiniDrawer() {
//   const theme = useTheme();
//   const [open, setOpen] = React.useState(false);
//   const [selectedIndex, setSelectedIndex] = React.useState(0);

//   const handleDrawerOpen = () => setOpen(true);
//   const handleDrawerClose = () => setOpen(false);
//   const handleListItemClick = (index) => setSelectedIndex(index);

//   const menuItems = [
//     { text: 'Dashboard', icon: <DashboardIcon /> },
//     { text: 'Flight', icon: <FlightIcon /> },
//     { text: 'Baggage', icon: <LuggageIcon /> },
//     { text: 'Operation', icon: <BuildIcon /> },
//   ];

//   const renderContent = () => {
//     switch (selectedIndex) {
//       case 1:
//         return <FlightSearch />;
//       case 2:
//         return <BaggageContent />;
//       case 3:
//         return <OperationContent />;
//       default:
//         return <DashboardContent />;
//     }
//   };

//   return (
//     <ThemeProvider theme={coolTheme}>
//       <Box sx={{ display: 'flex', bgcolor: coolTheme.palette.background.default, height: '100vh' }}>
//         <CssBaseline />
//         <AppBar position="fixed" open={open}>
//           <Toolbar>
//             {!open && (
//               <IconButton color="inherit" aria-label="open drawer" onClick={handleDrawerOpen} edge="start" sx={{ mr: 5 }}>
//                 <MenuIcon />
//               </IconButton>
//             )}
//             <Typography variant="h6" noWrap sx={{ fontWeight: 'bold' }}>
//               Airport Management Dashboard
//             </Typography>
//           </Toolbar>
//         </AppBar>

//         <Drawer variant="permanent" open={open}>
//           <DrawerHeader>
//             <IconButton onClick={handleDrawerClose} sx={{ color: coolTheme.palette.primary.main }}>
//               {theme.direction === 'rtl' ? <ChevronRightIcon /> : <ChevronLeftIcon />}
//             </IconButton>
//           </DrawerHeader>
//           <Divider />
//           <List>
//             {menuItems.map(({ text, icon }, index) => (
//               <ListItem key={text} disablePadding sx={{ display: 'block' }}>
//                 <ListItemButton
//                   selected={selectedIndex === index}
//                   onClick={() => handleListItemClick(index)}
//                   sx={{
//                     minHeight: 48,
//                     px: open ? 3 : 2.5,
//                     justifyContent: open ? 'flex-start' : 'center',
//                     color: selectedIndex === index ? coolTheme.palette.secondary.main : coolTheme.palette.text.primary,
//                     my: 1,
//                     '&.Mui-selected': {
//                       backgroundColor: 'rgba(106, 27, 154, 0.15)',
//                       '& .MuiListItemIcon-root, & .MuiListItemText-primary': {
//                         color: coolTheme.palette.secondary.main,
//                         fontWeight: 'bold',
//                       },
//                     },
//                     '&:hover': {
//                       backgroundColor: 'rgba(40, 53, 147, 0.1)',
//                       color: coolTheme.palette.secondary.main,
//                       '& .MuiListItemIcon-root': {
//                         color: coolTheme.palette.secondary.main,
//                       },
//                     },
//                   }}
//                 >
//                   <ListItemIcon
//                     sx={{
//                       minWidth: 0,
//                       justifyContent: 'center',
//                       mr: 2,
//                       color: selectedIndex === index ? coolTheme.palette.secondary.main : coolTheme.palette.text.primary,
//                     }}
//                   >
//                     {icon}
//                   </ListItemIcon>
//                   <ListItemText primary={text} sx={{ opacity: open ? 1 : 0, transition: 'opacity 0.3s ease' }} />
//                 </ListItemButton>
//               </ListItem>
//             ))}
//           </List>
//         </Drawer>

//         <Box component="main" sx={{ flexGrow: 1, p: 3 }}>
//           <DrawerHeader />
//           {renderContent()}
//         </Box>
//       </Box>
//     </ThemeProvider>
//   );
// }


import * as React from 'react';
import { Outlet, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { styled, useTheme, createTheme, ThemeProvider } from '@mui/material/styles';
import {
  Box,
  Drawer as MuiDrawer,
  AppBar as MuiAppBar,
  Toolbar,
  List,
  CssBaseline,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Tooltip,
  Paper,
} from '@mui/material';

import {
  Menu as MenuIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Dashboard as DashboardIcon,
  Flight as FlightIcon,
  Luggage as LuggageIcon,
  Build as BuildIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';

const drawerWidth = 240;

const coolTheme = createTheme({
  palette: {
  primary: { main: '#003366', contrastText: '#ffffff' },  // Dark navy blue
  secondary: { main: '#00509E' },                         // Medium blue
  background: {
    default: '#F0F4F8',                                   // Light, clean grayish-blue
    paper: '#FFFFFF',
  },
  text: {
    primary: '#0D1B2A',                                   // Very dark blue, almost black
    secondary: '#1B263B',                                 // Dark slate blue
  },
},
  typography: {
    fontFamily: "'Roboto', 'Helvetica', 'Arial', sans-serif",
    fontWeightMedium: 600,
  },
});

const openedMixin = (theme) => ({
  width: drawerWidth,
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: 'hidden',
  backgroundColor: '#D9E2EC',
});

const closedMixin = (theme) => ({
  transition: theme.transitions.create('width', {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: 'hidden',
  width: `calc(${theme.spacing(7)} + 1px)`,
  backgroundColor: coolTheme.palette.background.paper,
  [theme.breakpoints.up('sm')]: { width: `calc(${theme.spacing(8)} + 1px)` },
});

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  padding: theme.spacing(0, 1),
  ...theme.mixins.toolbar,
}));

const AppBar = styled(MuiAppBar, {
  shouldForwardProp: (prop) => prop !== 'open',
})(({ theme, open }) => ({
  backgroundColor: coolTheme.palette.primary.main,
  color: '#fff',
  zIndex: theme.zIndex.drawer + 1,
  transition: theme.transitions.create(['width', 'margin'], {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  ...(open && {
    marginLeft: drawerWidth,
    width: `calc(100% - ${drawerWidth}px)`,
    transition: theme.transitions.create(['width', 'margin'], {
      easing: theme.transitions.easing.sharp,
      duration: theme.transitions.duration.enteringScreen,
    }),
  }),
}));

const Drawer = styled(MuiDrawer, { shouldForwardProp: (prop) => prop !== 'open' })(
  ({ theme, open }) => ({
    width: drawerWidth,
    flexShrink: 0,
    whiteSpace: 'nowrap',
    boxSizing: 'border-box',
    ...(open
      ? {
          ...openedMixin(theme),
          '& .MuiDrawer-paper': openedMixin(theme),
        }
      : {
          ...closedMixin(theme),
          '& .MuiDrawer-paper': closedMixin(theme),
        }),
  }),
);

const menuItems = [
  { text: 'Dashboard', icon: <DashboardIcon fontSize="medium"/>, path: '/dashboard/home' },
  { text: 'Flight', icon: <FlightIcon fontSize="medium"/>, path: '/dashboard/flight' },
  { text: 'Baggage', icon: <LuggageIcon fontSize="medium"/>, path: '/dashboard/baggage' },
  { text: 'Operation', icon: <BuildIcon fontSize="medium"/>, path: '/dashboard/operation' },
];

export default function DashboardLayout() {
  const theme = useTheme();
  const [open, setOpen] = React.useState(false);
  const [anchorEl, setAnchorEl] = React.useState(null);
  const location = useLocation();
  const navigate = useNavigate();

  const userName = localStorage.getItem('name');
  const selectedIndex = menuItems.findIndex((item) =>
    location.pathname.startsWith(item.path)
  );

  const handleDrawerOpen = () => setOpen(true);
  const handleDrawerClose = () => setOpen(false);

  // ✅ UPDATED LOGOUT FUNCTION
  const handleLogout = () => {
    localStorage.clear(); // remove token, name, etc.
    navigate('/Authform'); // redirect to login/register page
  };

  const handleAvatarClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  return (
    <ThemeProvider theme={coolTheme}>
      <Box sx={{ display: 'flex', bgcolor: coolTheme.palette.background.default, height: '100vh' }}>
        <CssBaseline />
        <AppBar position="fixed" open={open}>
          <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {!open && (
                <IconButton
                  color="inherit"
                  aria-label="open drawer"
                  onClick={handleDrawerOpen}
                  edge="start"
                  sx={{ mr: 3 }}
                >
                  <MenuIcon />
                </IconButton>
              )}
              <Typography variant="h6" noWrap sx={{ fontWeight: 'bold' }}>
                Airport Management Dashboard
              </Typography>
            </Box>

            <Box>
              <Tooltip title="User Menu">
                <IconButton onClick={handleAvatarClick} sx={{ p: 0 }}>
                  <Avatar alt={userName || 'User'} sx={{ bgcolor: '#BA68C8' }}>
                    {userName ? userName.charAt(0).toUpperCase() : '?'}
                  </Avatar>
                </IconButton>
              </Tooltip>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={handleCloseMenu}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              >
                <MenuItem disabled>Hello, {userName || 'User'}</MenuItem>
                <Divider />
                <MenuItem onClick={handleLogout}>
                  <LogoutIcon fontSize="small" sx={{ mr: 1 }} /> Logout
                </MenuItem>
              </Menu>
            </Box>
          </Toolbar>
        </AppBar>

        <Drawer variant="permanent" open={open} >
          <DrawerHeader>
            <IconButton onClick={handleDrawerClose} sx={{ color: coolTheme.palette.primary.main }}>
              {theme.direction === 'rtl' ? <ChevronRightIcon /> : <ChevronLeftIcon />}
            </IconButton>
          </DrawerHeader>
          <Divider />
          <List>
            {menuItems.map(({ text, icon, path }, index) => (
              <ListItem key={text} disablePadding sx={{ display: 'block' }}>
                <ListItemButton
                  component={NavLink}
                  to={path}
                  selected={selectedIndex === index}
                  sx={{
                    minHeight: 48,
                    px: open ? 3 : 2.5,
                    justifyContent: open ? 'flex-start' : 'center',
                    color:
                      selectedIndex === index
                        ? coolTheme.palette.secondary.main
                        : coolTheme.palette.text.primary,
                    my: 1,
                    '&.Mui-selected, &.Mui-selected:hover': {
                      backgroundColor: 'rgba(106, 27, 154, 0.15)',
                      '& .MuiListItemIcon-root, & .MuiListItemText-primary': {
                        color: coolTheme.palette.secondary.main,
                        fontWeight: 'bold',
                      },
                    },
                    '&:hover': {
                      backgroundColor: 'rgba(40, 53, 147, 0.1)',
                      color: coolTheme.palette.secondary.main,
                      '& .MuiListItemIcon-root': {
                        color: coolTheme.palette.secondary.main,
                      },
                    },
                  }}
                  end={index === 0}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: 0,
                      justifyContent: 'center',
                      mr: 2,
                      color:
                        selectedIndex === index
                          ? coolTheme.palette.secondary.main
                          : coolTheme.palette.text.primary,
                    }}
                  >
                    {icon}
                  </ListItemIcon>
                  <ListItemText
                    primary={text}
                    sx={{ opacity: open ? 1 : 0, transition: 'opacity 0.3s ease' }}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Drawer>

        <Box component="main" sx={{ flexGrow: 1, p: 3, overflowY: 'auto' }}>
          <DrawerHeader />
          <Outlet />
        </Box>
      </Box>
    </ThemeProvider>
  );
}
