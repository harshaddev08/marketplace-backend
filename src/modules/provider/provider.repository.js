import { Provider } from './provider.model.js';
export class ProviderRepository {
  async create(data) {
    return await Provider.create(data);
  }
  async findByUserId(userId) {
    return await Provider.findOne({ user: userId });
  }
  async findByLocation(long, lat, maxDistanceInMeters) {
    return await Provider.find({
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [long, lat] },
          $maxDistance: maxDistanceInMeters,
        },
      },
    });
  }
}
