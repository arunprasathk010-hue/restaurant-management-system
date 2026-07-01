import Order from '../models/Order.js';
import User from '../models/User.js';
import Reservation from '../models/Reservation.js';
import Food from '../models/Food.js';

// @desc    Get dashboard metrics & analytics charts
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getAdminStats = async (req, res) => {
  try {
    // 1. Core KPIs
    const totalOrders = await Order.countDocuments({});
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const totalReservations = await Reservation.countDocuments({});
    
    const revenueStats = await Order.aggregate([
      { $match: { paymentStatus: 'completed' } },
      { $group: { _id: null, total: { $sum: '$finalAmount' } } }
    ]);
    const totalRevenue = revenueStats.length > 0 ? revenueStats[0].total : 0;

    // 2. Sales Timeline (Last 7 days revenue grouping)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const salesTimeline = await Order.aggregate([
      { 
        $match: { 
          createdAt: { $gte: sevenDaysAgo },
          paymentStatus: 'completed'
        } 
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$finalAmount' },
          orders: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Fill missing dates in timeline for clean charts
    const timelineData = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const match = salesTimeline.find(t => t._id === dateStr);
      timelineData.push({
        date: dateStr,
        revenue: match ? match.revenue : 0,
        orders: match ? match.orders : 0
      });
    }

    // 3. Top 5 Selling Dishes
    const topFoods = await Order.aggregate([
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.food',
          name: { $first: '$items.name' },
          totalQty: { $sum: '$items.quantity' },
          revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } }
        }
      },
      { $sort: { totalQty: -1 } },
      { $limit: 5 }
    ]);

    // 4. Category distribution count
    const categoryStats = await Food.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    res.json({
      summary: {
        totalRevenue,
        totalOrders,
        totalCustomers,
        totalReservations
      },
      salesTimeline: timelineData,
      topSellingFoods: topFoods,
      categoryDistribution: categoryStats.map(c => ({ category: c._id, count: c.count }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
