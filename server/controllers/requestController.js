const Request = require('../models/Request');
const Skill = require('../models/Skill');
const User = require('../models/User');
const Message = require('../models/Message');

// @desc    Send a request
// @route   POST /api/requests
// @access  Private
const sendRequest = async (req, res) => {
    const { skillId, message, exchangeType, agreedAmount } = req.body;

    try {
        const skill = await Skill.findById(skillId).populate('owner', 'upiId');

        if (!skill) {
            return res.status(404).json({ message: 'Skill not found' });
        }

        if (skill.owner._id.toString() === req.user.id) {
            return res.status(400).json({ message: 'Cannot request your own skill' });
        }

        const resolvedType = exchangeType || 'SkillSwap';
        const resolvedAmount = Number(agreedAmount) || 0;

        // Auto-set paymentStatus based on exchange type
        const paymentStatus = resolvedType === 'SkillSwap' ? 'NotRequired' : 'Pending';

        // Pre-fill mentor's UPI id if it's a paid session
        const paymentDetails = resolvedType === 'PaidUPI'
            ? { upiId: skill.owner.upiId || '', utrNumber: '', paidAt: null }
            : { upiId: '', utrNumber: '', paidAt: null };

        const request = await Request.create({
            sender: req.user.id,
            receiver: skill.owner._id,
            skill: skillId,
            message,
            exchangeType: resolvedType,
            agreedAmount: resolvedAmount,
            paymentStatus,
            paymentDetails
        });

        res.status(201).json(request);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get my requests (both sent and received)
// @route   GET /api/requests
// @access  Private
const getRequests = async (req, res) => {
    try {
        const sentRequests = await Request.find({ sender: req.user.id })
            .populate('skill')
            .populate('receiver', 'name avatar')
            .populate('sender', 'name avatar');
        
        const receivedRequests = await Request.find({ receiver: req.user.id })
            .populate('skill')
            .populate('sender', 'name avatar')
            .populate('receiver', 'name avatar');

        res.status(200).json({ sent: sentRequests, received: receivedRequests });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update request status
// @route   PUT /api/requests/:id
// @access  Private
const updateRequestStatus = async (req, res) => {
    const { status } = req.body;

    try {
        const request = await Request.findById(req.params.id);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        const isSender = request.sender.toString() === req.user.id;
        const isReceiver = request.receiver.toString() === req.user.id;

        if (!isSender && !isReceiver) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        // Only receiver can Accept/Reject
        if (status === 'Accepted' || status === 'Rejected') {
             if (!isReceiver) {
                 return res.status(401).json({ message: 'Only receiver can accept/reject' });
             }
            request.status = status;
        }

        // Completion requires BOTH users to mark complete
        if (status === 'Completed') {
            if (request.status !== 'Accepted') {
                return res.status(400).json({ message: 'Session must be Accepted before completing' });
            }

            // Prevent duplicate marking by the same user
            const alreadyMarked = request.completedBy.some(id => id.toString() === req.user.id);
            if (alreadyMarked) {
                return res.status(400).json({ message: 'You already marked this session as complete' });
            }

            request.completedBy.push(req.user.id);

            // Mark fully Completed only when BOTH sender and receiver have confirmed
            if (request.completedBy.length >= 2) {
                request.status = 'Completed';
            }
        }

        await request.save();
        res.status(200).json(request);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get request by ID
// @route   GET /api/requests/:id
// @access  Private
const getRequestById = async (req, res) => {
    try {
        const request = await Request.findById(req.params.id)
            .populate('skill')
            .populate('sender', 'name email phone avatar rating reviewsCount')
            .populate('receiver', 'name email phone avatar rating reviewsCount');

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        // Verify that the logged in user is part of the request
        if (request.sender._id.toString() !== req.user.id && request.receiver._id.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized to view this request' });
        }

        res.status(200).json(request);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Mark a session as complete (requires both users)
// @route   POST /api/requests/:id/complete
// @access  Private
const markComplete = async (req, res) => {
    try {
        const request = await Request.findById(req.params.id);

        if (!request) {
            return res.status(404).json({ message: 'Request not found' });
        }

        const isSender = request.sender.toString() === req.user.id;
        const isReceiver = request.receiver.toString() === req.user.id;

        if (!isSender && !isReceiver) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        if (request.status !== 'Accepted') {
            return res.status(400).json({ message: 'Session must be Accepted before completing' });
        }

        // Server-side payment gate — treat undefined/null as 'SkillSwap' for backward compat
        const effectiveExchangeType = request.exchangeType || 'SkillSwap';
        if (
            effectiveExchangeType !== 'SkillSwap' &&
            request.paymentStatus !== 'Settled' &&
            request.paymentStatus !== 'NotRequired'
        ) {
            return res.status(400).json({
                message: effectiveExchangeType === 'PaidUPI'
                    ? 'Payment must be confirmed by the mentor before marking this session complete.'
                    : 'SkillCredit transfer must be completed before marking this session done.'
            });
        }

        // Prevent duplicate marking
        const alreadyMarked = request.completedBy.some(id => id.toString() === req.user.id);
        if (alreadyMarked) {
            return res.status(400).json({ message: 'You already marked this session as complete' });
        }

        request.completedBy.push(req.user.id);

        // Mark fully Completed only when BOTH parties have confirmed
        if (request.completedBy.length >= 2) {
            request.status = 'Completed';
        }

        await request.save();
        res.status(200).json(request);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get user notifications (new swap proposals, recent messages, session updates)
// @route   GET /api/requests/notifications
// @access  Private
const getNotifications = async (req, res) => {
    try {
        const userId = req.user.id;

        // 1. Fetch user's sent and received requests (populated)
        const requests = await Request.find({
            $or: [{ sender: userId }, { receiver: userId }]
        })
        .populate('skill', 'title category')
        .populate('sender', 'name avatar')
        .populate('receiver', 'name avatar')
        .sort({ updatedAt: -1 })
        .limit(20);

        const requestIds = requests.map(r => r._id);

        // 2. Fetch recent messages across these requests where sender !== userId
        const recentMessages = await Message.find({
            request: { $in: requestIds },
            sender: { $ne: userId }
        })
        .sort({ createdAt: -1 })
        .limit(30)
        .populate('sender', 'name avatar')
        .populate({
            path: 'request',
            populate: { path: 'skill', select: 'title' }
        });

        // 3. Build unified notifications array
        const notifications = [];

        // Add pending swap requests received by the user
        requests.forEach(reqItem => {
            const isReceiver = reqItem.receiver && reqItem.receiver._id.toString() === userId;
            const isSender = reqItem.sender && reqItem.sender._id.toString() === userId;
            const otherParty = isReceiver ? reqItem.sender : reqItem.receiver;

            if (isReceiver && reqItem.status === 'Pending') {
                notifications.push({
                    id: `swap-pending-${reqItem._id}`,
                    type: 'swap',
                    title: 'New Swap Proposal 🔄',
                    message: `${reqItem.sender?.name || 'A user'} proposed a swap for "${reqItem.skill?.title || 'Skill'}".`,
                    requestId: reqItem._id,
                    user: reqItem.sender,
                    timestamp: reqItem.createdAt,
                    status: reqItem.status,
                    exchangeType: reqItem.exchangeType
                });
            } else if (reqItem.status === 'Accepted' && isSender) {
                notifications.push({
                    id: `swap-accepted-${reqItem._id}`,
                    type: 'swap',
                    title: 'Swap Accepted! 🎉',
                    message: `${reqItem.receiver?.name || 'Your partner'} accepted your swap proposal for "${reqItem.skill?.title || 'Skill'}".`,
                    requestId: reqItem._id,
                    user: reqItem.receiver,
                    timestamp: reqItem.updatedAt,
                    status: reqItem.status
                });
            } else if (reqItem.status === 'Completed') {
                notifications.push({
                    id: `swap-completed-${reqItem._id}`,
                    type: 'status',
                    title: 'Session Completed ✅',
                    message: `Session for "${reqItem.skill?.title || 'Skill'}" is completed. Leave a review!`,
                    requestId: reqItem._id,
                    user: otherParty,
                    timestamp: reqItem.updatedAt,
                    status: reqItem.status
                });
            } else if (isReceiver && reqItem.paymentStatus === 'PaidByStudent') {
                notifications.push({
                    id: `payment-verify-${reqItem._id}`,
                    type: 'payment',
                    title: 'UPI Payment Submitted 💳',
                    message: `${reqItem.sender?.name || 'Learner'} submitted UTR for session payment.`,
                    requestId: reqItem._id,
                    user: reqItem.sender,
                    timestamp: reqItem.updatedAt,
                    status: reqItem.paymentStatus
                });
            }
        });

        // Add chat message notifications (grouped by session so latest message is shown)
        const seenRequests = new Set();
        recentMessages.forEach(msg => {
            if (!msg.request) return;
            const reqIdStr = msg.request._id.toString();
            if (!seenRequests.has(reqIdStr)) {
                seenRequests.add(reqIdStr);
                const isUnread = !(msg.readBy && msg.readBy.some(id => id.toString() === userId));
                notifications.push({
                    id: `msg-${msg._id}`,
                    type: 'message',
                    title: `Message from ${msg.sender?.name || 'User'} 💬`,
                    message: msg.text.length > 55 ? msg.text.substring(0, 55) + '...' : msg.text,
                    requestId: msg.request._id,
                    user: msg.sender,
                    timestamp: msg.createdAt,
                    isUnread
                });
            }
        });

        // Sort all notifications chronologically descending
        notifications.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        res.json({
            notifications: notifications.slice(0, 25),
            unreadCount: notifications.filter(n => n.type === 'swap' && n.status === 'Pending' || n.isUnread).length
        });
    } catch (error) {
        console.error('Error fetching notifications:', error);
        res.status(500).json({ message: 'Server error fetching notifications' });
    }
};

// @desc    Mark session messages as read
// @route   POST /api/requests/:id/read
// @access  Private
const markSessionRead = async (req, res) => {
    try {
        const { id } = req.params;
        await Message.updateMany(
            { request: id, sender: { $ne: req.user.id }, readBy: { $ne: req.user.id } },
            { $addToSet: { readBy: req.user.id } }
        );
        res.json({ message: 'Marked as read' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = {
    sendRequest,
    getRequests,
    updateRequestStatus,
    getRequestById,
    markComplete,
    getNotifications,
    markSessionRead
};
