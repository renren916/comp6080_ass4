import { useMemo } from 'react';
import PropTypes from 'prop-types';
import { Paper, Typography, Box, Grid, Card, CardContent } from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';

function ProfitGraph({ bookings }) {
  const profitData = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dailyProfit = {};
    for (let i = 0; i <= 30; i++) {
      dailyProfit[i] = 0;
    }

    bookings.forEach(booking => {
      if (booking.status !== 'accepted') return;

      const startDate = new Date(booking.dateRange.start);
      const endDate = new Date(booking.dateRange.end);
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(0, 0, 0, 0);

      const nights = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
      const pricePerNight = nights > 0 ? booking.totalPrice / nights : 0;

      let currentDate = new Date(startDate);
      while (currentDate < endDate) {
        const daysAgo = Math.floor((today - currentDate) / (1000 * 60 * 60 * 24));

        if (daysAgo >= 0 && daysAgo <= 30) {
          dailyProfit[daysAgo] += pricePerNight;
        }

        currentDate.setDate(currentDate.getDate() + 1);
      }
    });

    const chartData = [];
    for (let i = 30; i >= 0; i--) {
      chartData.push({
        daysAgo: i,
        profit: Math.round(dailyProfit[i] * 100) / 100
      });
    }

    return chartData;
  }, [bookings]);

  const { totalProfit, acceptedBookings, totalBookings } = useMemo(() => {
    const total = profitData.reduce((sum, day) => sum + day.profit, 0);
    const accepted = bookings.filter(b => b.status === 'accepted').length;
    const allBookings = bookings.length;
    return {
      totalProfit: total,
      acceptedBookings: accepted,
      totalBookings: allBookings
    };
  }, [profitData, bookings]);

  return (
    <Paper sx={{ p: 3, mb: 4 }} elevation={2}>
      <Typography variant="h5" component="h2" gutterBottom fontWeight="medium">
        Profit Overview - Past 30 Days
      </Typography>
      
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <Card variant="outlined">
            <CardContent>
              <Typography color="text.secondary" variant="body2" gutterBottom>
                Total Profit (30 days)
              </Typography>
              <Typography variant="h4" color="primary">
                ${totalProfit.toFixed(2)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Box sx={{ width: '100%', height: 350 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={profitData}
            margin={{
              top: 10,
              right: 30,
              left: 10,
              bottom: 30,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis
              dataKey="daysAgo"
              label={{ value: 'Days Ago', position: 'insideBottom', offset: -10 }}
              tick={{ fontSize: 12 }}
            />
            <YAxis
              label={{ value: 'Profit ($)', angle: -90, position: 'insideLeft' }}
              tick={{ fontSize: 12 }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.95)',
                border: '1px solid #ccc',
                borderRadius: '4px',
                padding: '8px'
              }}
              formatter={(value) => [`$${value.toFixed(2)}`, 'Profit']}
              labelFormatter={(label) => `${label} days ago`}
            />
            <Line
              type="monotone"
              dataKey="profit"
              stroke="#1976d2"
              strokeWidth={2}
              dot={{ r: 2, fill: '#1976d2' }}
              activeDot={{ r: 5, fill: '#1565c0' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </Box>
    </Paper>
  );
}

ProfitGraph.propTypes = {
  bookings: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number,
      status: PropTypes.string,
      totalPrice: PropTypes.number,
      dateRange: PropTypes.shape({
        start: PropTypes.string,
        end: PropTypes.string,
      }),
    })
  ).isRequired,
};

export default ProfitGraph;
