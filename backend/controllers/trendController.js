
const Post = require('../models/Post');

const getTrends = async (req, res) => {
    try {
        const trends = await Post.aggregate([
            {
                $unwind: '$hashtags'
            },
            {
                $group: {
                    _id: '$hashtags',
                    postCount: { $sum: 1 }
                }
            },
            {
                $sort: {
                    postCount: -1
                }
            },
            {
                $limit: 10
            }
        ]);

        res.status(200).json({
            message: 'Trends fetched successfully',
            trends
        });

    } catch (error) {
        console.error('Trends error:', error);

        res.status(500).json({
            message: 'Error fetching trends'
        });
    }
};

module.exports = { getTrends };