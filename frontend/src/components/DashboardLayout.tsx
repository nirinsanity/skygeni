import React from 'react';
import { AppBar, Toolbar, Typography, IconButton, Box, Container } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import MessageIcon from '@mui/icons-material/Message';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import DnsIcon from '@mui/icons-material/Dns'; // Using as a placeholder for the left icon

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  return (
    <Box sx={{ flexGrow: 1, backgroundColor: '#f0f2f5', minHeight: '100vh', pb: 4 }}>
      <AppBar position="static" sx={{ backgroundColor: '#1e4b8f' }}> {/* Dark blue color from screenshot */}
        <Toolbar>
           <Box component="div" sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
             {/* Logo placeholder - using a colorful circle icon to mimic the screenshot */}
              <Box sx={{ 
                  width: 32, 
                  height: 32, 
                  borderRadius: '50%', 
                  background: 'linear-gradient(45deg, #FE6B8B 30%, #FF8E53 90%)',
                  mr: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 'bold'
              }}>
                S
              </Box>
              <Typography variant="h6" component="div" sx={{ fontWeight: 'bold' }}>
                SkyGeni
              </Typography>
           </Box>
          <Box sx={{ flexGrow: 1 }} />
          <IconButton size="large" color="inherit">
            <DnsIcon />
          </IconButton>
          <IconButton size="large" color="inherit">
            <NotificationsIcon />
          </IconButton>
          <IconButton size="large" color="inherit">
            <MessageIcon />
          </IconButton>
          <IconButton size="large" edge="end" color="inherit">
            <AccountCircleIcon />
          </IconButton>
        </Toolbar>
      </AppBar>
      <Container maxWidth="xl" sx={{ mt: 3 }}>
        {children}
      </Container>
    </Box>
  );
};

export default DashboardLayout;
