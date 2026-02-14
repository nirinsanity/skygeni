import React from 'react';
import { Typography, Box } from '@mui/material';

interface StatCardProps {
  title: string;
  value: string;
  change?: string;
  isPositive?: boolean;
  children?: React.ReactNode;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, change, isPositive, children }) => {
  return (
    <Box sx={{ mb: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 1 }}>
            <Typography variant="subtitle1" component="div" sx={{ fontWeight: 'bold' }}>
                {title}
            </Typography>
        </Box>
         <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="h6" component="div" sx={{ fontWeight: 'bold' }}>
                {value}
            </Typography>
             {change && (
                <Typography variant="body2" sx={{ color: isPositive ? 'success.main' : 'error.main', fontWeight: 'bold' }}>
                    {change}
                </Typography>
            )}
        </Box>
        {children}
    </Box>
  );
};

export default StatCard;
