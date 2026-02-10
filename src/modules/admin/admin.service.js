import { AdminRepository } from './admin.repository.js';

const calculateChange = (current, previous) => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
};

const formatChange = (change) => {
  const sign = change >= 0 ? '+' : '';
  return `${sign}${change.toFixed(1)}% from last month`;
};

const getChangeType = (change) => (change >= 0 ? 'positive' : 'negative');

const fetchStats = async (dateLimit = null) => {
  const filter = dateLimit ? { createdAt: { $lt: dateLimit } } : {};
  const [users, providers, bookings, revenueResult] = await Promise.all([
    AdminRepository.countUsers('user', filter),
    AdminRepository.countProviders('approved', filter),
    AdminRepository.countBookings(filter),
    AdminRepository.getRevenue(filter),
  ]);

  return {
    users,
    providers,
    bookings,
    revenue: revenueResult[0]?.total || 0,
  };
};

const metricsConfig = [
  { key: 'users', title: 'Total Users', icon: 'Users' },
  { key: 'providers', title: 'Active Providers', icon: 'UserCheck' },
  { key: 'bookings', title: 'Total Bookings', icon: 'Calendar' },
  {
    key: 'revenue',
    title: 'Total Revenue',
    icon: 'DollarSign',
    format: (v) => `$${v.toLocaleString()}`,
  },
];

export const AdminService = {
  async getDashboardStats() {
    const today = new Date();
    const lastMonth = new Date(today);
    lastMonth.setMonth(today.getMonth() - 1);

    const [currentStats, lastMonthStats] = await Promise.all([fetchStats(), fetchStats(lastMonth)]);

    return metricsConfig.map(({ key, title, icon, format }) => {
      const current = currentStats[key];
      const previous = lastMonthStats[key];
      const change = calculateChange(current, previous);

      return {
        title,
        value: format ? format(current) : current.toLocaleString(),
        change: formatChange(change),
        changeType: getChangeType(change),
        icon,
      };
    });
  },
};
