import { AdminRepository } from './admin.repository.js';
import { ProviderRepository } from '../provider/provider.repository.js';

const calculateChange = (current, previous) => {
  if (previous === 0) return current > 0 ? 100 : 0;
  return ((current - previous) / previous) * 100;
};

const formatChange = (change) => {
  const sign = change >= 0 ? '+' : '';
  return `${sign}${change.toFixed(1)}% from last month`;
};

const getChangeType = (change) => (change >= 0 ? 'positive' : 'negative');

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

export class AdminService {
  constructor() {
    this.adminRepository = new AdminRepository();
    this.providerRepository = new ProviderRepository();
  }

  async getDashboardStats() {
    const today = new Date();
    const lastMonth = new Date(today);
    lastMonth.setMonth(today.getMonth() - 1);

    const [currentStats, lastMonthStats] = await Promise.all([
      this.fetchStats(),
      this.fetchStats(lastMonth),
    ]);

    return metricsConfig.map(({ key, title, format }) => {
      const current = currentStats[key];
      const previous = lastMonthStats[key];
      const change = calculateChange(current, previous);

      return {
        title,
        value: format ? format(current) : current.toLocaleString(),
        change: formatChange(change),
        changeType: getChangeType(change),
      };
    });
  }

  async fetchStats(dateLimit = null) {
    const filter = dateLimit ? { createdAt: { $lt: dateLimit } } : {};
    const [users, providers, bookings, revenueResult] = await Promise.all([
      this.adminRepository.countUsers('user', filter),
      this.adminRepository.countProviders('approved', filter),
      this.adminRepository.countBookings(filter),
      this.adminRepository.getRevenue(filter),
    ]);

    return {
      users,
      providers,
      bookings,
      revenue: revenueResult[0]?.total || 0,
    };
  }

  async getProviders(query) {
    const { page = 1, limit = 10, status } = query;
    const filter = { page, limit };

    if (status && status !== 'all') {
      filter.status = status;
    }

    return await this.providerRepository.findAll({
      ...query,
      status: status !== 'all' ? status : undefined,
      isAdmin: true, // Admin can see all providers
    });
  }

  async getProviderById(id) {
    const provider = await this.providerRepository.findById(id);
    if (!provider) throw new Error('Provider not found');
    return provider;
  }

  async updateProviderStatus(id, status) {
    const p = await this.adminRepository.updateProvider(id, { status });
    if (!p) throw new Error('Provider not found');
    return p;
  }
}
