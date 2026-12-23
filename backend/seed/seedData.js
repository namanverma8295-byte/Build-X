
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const User = require('../models/User');
const Post = require('../models/Post');
const Notification = require('../models/Notification');

const seedData = async () => {
    try {
     
        await mongoose.connect(process.env.MONGODB_URI);

        console.log('MongoDB connected for seeding');

       
        if (mongoose.connection.name !== 'BuildX') {
            throw new Error(
                `Wrong database: ${mongoose.connection.name}. Expected BuildX.`
            );
        }

       
        await Notification.deleteMany({});
        await Post.deleteMany({});
        await User.deleteMany({});

        console.log('Existing data cleared');

       
        const password = await bcrypt.hash('BuildXDemo123', 10);

     
        const userData = [
            {
                username: 'Naman',
                handle: 'naman',
                name: 'Naman Verma',
                bio: 'Building things and learning along the way.'
            },
            {
                username: 'Alex',
                handle: 'alex',
                name: 'Alex Morgan',
                bio: 'Developer | Technology enthusiast'
            },
            {
                username: 'Sarah',
                handle: 'sarah',
                name: 'Sarah Wilson',
                bio: 'Sharing ideas about technology and creativity.'
            },
            {
                username: 'John',
                handle: 'john',
                name: 'John Smith',
                bio: 'Software engineer and problem solver.'
            },
            {
                username: 'Priya',
                handle: 'priya',
                name: 'Priya Sharma',
                bio: 'Exploring coding, design and AI.'
            },
            {
                username: 'Grok',
                handle: 'grok',
                name: 'Grok',
                bio: 'An AI assistant.'
            },
            {
                username: 'Gemini',
                handle: 'gemini',
                name: 'Gemini',
                bio: 'An AI assistant by Google.'
            },
            {
                username: 'Groq',
                handle: 'groq',
                name: 'Groq',
                bio: 'AI inference and technology.'
            },
            {
                username: 'OpenRouter',
                handle: 'openrouter',
                name: 'OpenRouter',
                bio: 'Access to different AI models.'
            }
        ];

        const users = await User.insertMany(
            userData.map(user => ({
                ...user,
                password,
                onboarded: true
            }))
        );

       
        const userMap = {};

        users.forEach(user => {
            userMap[user.handle] = user;
        });

        console.log('Sample users created');

    
        const followPairs = [
            ['naman', 'alex'],
            ['naman', 'sarah'],
            ['naman', 'priya'],
            ['alex', 'naman'],
            ['alex', 'john'],
            ['sarah', 'naman'],
            ['sarah', 'priya'],
            ['john', 'alex'],
            ['john', 'sarah'],
            ['priya', 'naman'],
            ['priya', 'john']
        ];

        for (const [followerHandle, followingHandle] of followPairs) {
            const follower = userMap[followerHandle];
            const following = userMap[followingHandle];

            await User.findByIdAndUpdate(follower._id, {
                $addToSet: {
                    following: following._id
                }
            });

            await User.findByIdAndUpdate(following._id, {
                $addToSet: {
                    followers: follower._id
                }
            });
        }

        console.log('Follow relationships created');

    
        const postData = [
            {
                key: 'p1',
                author: 'naman',
                content: 'Starting a new project today. Excited to build something useful! #coding #buildinpublic',
                hashtags: ['coding', 'buildinpublic'],
                mentions: []
            },
            {
                key: 'p2',
                author: 'alex',
                content: 'Consistency matters more than motivation when learning to code. #programming',
                hashtags: ['programming'],
                mentions: []
            },
            {
                key: 'p3',
                author: 'sarah',
                content: 'Exploring how AI is changing the way we work and learn. #AI #technology',
                hashtags: ['AI', 'technology'],
                mentions: []
            },
            {
                key: 'p4',
                author: 'john',
                content: 'Just solved a challenging programming problem. Practice really does help! #DSA',
                hashtags: ['DSA'],
                mentions: []
            },
            {
                key: 'p5',
                author: 'priya',
                content: 'Learning something new every day. Today it is MongoDB aggregation! #MongoDB',
                hashtags: ['MongoDB'],
                mentions: []
            },
            {
                key: 'p6',
                author: 'naman',
                content: 'Working with React on the frontend and Express on the backend. #webdev',
                hashtags: ['webdev'],
                mentions: []
            },
            {
                key: 'p7',
                author: 'alex',
                content: 'What is your favourite way to debug code? #programming',
                hashtags: ['programming'],
                mentions: []
            },
            {
                key: 'p8',
                author: 'sarah',
                content: 'Small improvements every day lead to meaningful progress. #learning',
                hashtags: ['learning'],
                mentions: []
            },
            {
                key: 'p9',
                author: 'john',
                content: 'A good data structure can make a huge difference in an algorithm. #DSA #coding',
                hashtags: ['DSA', 'coding'],
                mentions: []
            },
            {
                key: 'p10',
                author: 'priya',
                content: 'Building projects is a great way to understand concepts deeply. #buildinpublic',
                hashtags: ['buildinpublic'],
                mentions: []
            },
            {
                key: 'p11',
                author: 'grok',
                content: 'Curiosity is a great starting point for learning something new. #AI',
                hashtags: ['AI'],
                mentions: []
            },
            {
                key: 'p12',
                author: 'gemini',
                content: 'Technology becomes more useful when it helps people solve real problems. #technology',
                hashtags: ['technology'],
                mentions: []
            },
            {
                key: 'p13',
                author: 'groq',
                content: 'Fast and efficient systems start with thoughtful engineering. #engineering',
                hashtags: ['engineering'],
                mentions: []
            },
            {
                key: 'p14',
                author: 'openrouter',
                content: 'Different models can offer different approaches to the same problem. #AI',
                hashtags: ['AI'],
                mentions: []
            },
            {
                key: 'p15',
                author: 'naman',
                content: 'Discussing project ideas with @alex and @sarah today. #coding',
                hashtags: ['coding'],
                mentions: ['@alex', '@sarah']
            },
            {
                key: 'p16',
                author: 'alex',
                content: 'Great discussion with @naman about building full-stack applications.',
                hashtags: [],
                mentions: ['@naman']
            },
            {
                key: 'p17',
                author: 'priya',
                content: 'Trying out different approaches to search and filtering. #webdev',
                hashtags: ['webdev'],
                mentions: []
            },
            {
                key: 'p18',
                author: 'john',
                content: 'Remember to write code that other people can understand too. #programming',
                hashtags: ['programming'],
                mentions: []
            }
        ];

        const originalPosts = await Post.insertMany(
            postData.map(post => ({
                content: post.content,
                author: userMap[post.author]._id,
                hashtags: post.hashtags,
                mentions: post.mentions,
                parentPostId: null,
                repostOf: null
            }))
        );

        const postMap = {};

        originalPosts.forEach((post, index) => {
            postMap[postData[index].key] = post;
        });

        console.log('Original posts created');

      
        const replyData = [
            {
                parent: 'p1',
                author: 'alex',
                content: 'Looking forward to seeing what you build!'
            },
            {
                parent: 'p1',
                author: 'priya',
                content: 'Good luck! Keep sharing your progress.'
            },
            {
                parent: 'p3',
                author: 'naman',
                content: 'AI is definitely an interesting field to explore.'
            },
            {
                parent: 'p7',
                author: 'sarah',
                content: 'I usually start by checking the error message and tracing the code.'
            },
            {
                parent: 'p5',
                author: 'john',
                content: 'Aggregation pipelines are really useful.'
            }
        ];

        const replies = await Post.insertMany(
            replyData.map(reply => ({
                content: reply.content,
                author: userMap[reply.author]._id,
                parentPostId: postMap[reply.parent]._id,
                hashtags: [],
                mentions: [],
                repostOf: null
            }))
        );

        console.log('Replies created');

     
        const repostData = [
            {
                original: 'p2',
                author: 'naman'
            },
            {
                original: 'p3',
                author: 'priya'
            },
            {
                original: 'p9',
                author: 'alex'
            }
        ];

        const reposts = await Post.insertMany(
            repostData.map(repost => ({
                content: postMap[repost.original].content,
                author: userMap[repost.author]._id,
                repostOf: postMap[repost.original]._id,
                hashtags: postMap[repost.original].hashtags,
                mentions: postMap[repost.original].mentions,
                parentPostId: null
            }))
        );

      
        for (const repost of repostData) {
            await Post.findByIdAndUpdate(
                postMap[repost.original]._id,
                {
                    $inc: {
                        repostCount: 1
                    }
                }
            );
        }

        console.log('Reposts created');

       
        const engagementData = [
            {
                post: 'p1',
                likes: ['alex', 'sarah', 'priya'],
                bookmarks: ['naman', 'alex']
            },
            {
                post: 'p2',
                likes: ['naman', 'john'],
                bookmarks: ['sarah']
            },
            {
                post: 'p3',
                likes: ['naman', 'priya', 'alex'],
                bookmarks: ['john']
            },
            {
                post: 'p4',
                likes: ['sarah', 'priya'],
                bookmarks: ['naman']
            },
            {
                post: 'p5',
                likes: ['naman', 'john'],
                bookmarks: ['alex', 'sarah']
            },
            {
                post: 'p9',
                likes: ['alex', 'priya', 'naman'],
                bookmarks: ['john']
            }
        ];

        for (const engagement of engagementData) {
            const likes = engagement.likes.map(
                handle => userMap[handle]._id
            );

            const bookmarks = engagement.bookmarks.map(
                handle => userMap[handle]._id
            );

            await Post.findByIdAndUpdate(
                postMap[engagement.post]._id,
                {
                    $addToSet: {
                        likes: { $each: likes },
                        bookmarks: { $each: bookmarks }
                    }
                }
            );
        }

        console.log('Likes and bookmarks added');

      
        const notificationData = [];

       
        for (const engagement of engagementData) {
            for (const handle of engagement.likes) {
                const post = postMap[engagement.post];
                const recipient = post.author.toString();
                const sender = userMap[handle]._id.toString();

                if (recipient !== sender) {
                    notificationData.push({
                        recipient: post.author,
                        sender: userMap[handle]._id,
                        type: 'like',
                        post: post._id
                    });
                }
            }
        }

       
        for (const [followerHandle, followingHandle] of followPairs) {
            notificationData.push({
                recipient: userMap[followingHandle]._id,
                sender: userMap[followerHandle]._id,
                type: 'follow'
            });
        }

     
        for (const reply of replies) {
            const parent = await Post.findById(reply.parentPostId);

            if (parent && parent.author.toString() !== reply.author.toString()) {
                notificationData.push({
                    recipient: parent.author,
                    sender: reply.author,
                    type: 'reply',
                    post: reply._id
                });
            }
        }

    
        for (let i = 0; i < reposts.length; i++) {
            const original = postMap[repostData[i].original];

            if (
                original.author.toString() !==
                reposts[i].author.toString()
            ) {
                notificationData.push({
                    recipient: original.author,
                    sender: reposts[i].author,
                    type: 'repost',
                    post: original._id
                });
            }
        }

   
        for (const postDataItem of postData) {
            const post = postMap[postDataItem.key];

            for (const mention of postDataItem.mentions) {
                const mentionedHandle = mention.slice(1).toLowerCase();
                const mentionedUser = userMap[mentionedHandle];

                if (
                    mentionedUser &&
                    mentionedUser._id.toString() !== post.author.toString()
                ) {
                    notificationData.push({
                        recipient: mentionedUser._id,
                        sender: post.author,
                        type: 'mention',
                        post: post._id
                    });
                }
            }
        }

        await Notification.insertMany(notificationData);

        console.log('Notifications created');
        console.log('-----------------------------');
        console.log('SEEDING COMPLETED SUCCESSFULLY');
        console.log(`Users: ${users.length}`);
        console.log(`Original posts: ${originalPosts.length}`);
        console.log(`Replies: ${replies.length}`);
        console.log(`Reposts: ${reposts.length}`);
        console.log(`Notifications: ${notificationData.length}`);
        console.log('-----------------------------');

    } catch (error) {
        console.error('Seeding failed:', error);

        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
        console.log('MongoDB connection closed');
    }
};

seedData();
