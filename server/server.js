const jsonServer = require('json-server');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const middlewares = jsonServer.defaults();

const PORT = process.env.PORT || 3001;

// Enable CORS
server.use(cors({
    origin: ['http://localhost:3000', 'http://localhost:5173'],
    credentials: true
}));

// Parse JSON bodies
server.use(jsonServer.bodyParser);

// Custom middlewares
server.use(middlewares);

// Custom routes BEFORE json-server router

// Health check endpoint
server.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
    });
});

// Auth endpoints
server.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    const db = router.db;

    const user = db.get('users')
        .find({ email, password })
        .value();

    if (!user) {
        return res.status(401).json({
            message: 'Email hoặc mật khẩu không đúng'
        });
    }

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
        user: userWithoutPassword,
        token: `token_${user.id}_${Date.now()}`,
        message: 'Đăng nhập thành công'
    });
});

server.post('/api/auth/register', (req, res) => {
    const { email, password, fullName, phone, dateOfBirth, gender } = req.body;
    const db = router.db;

    // Check if user exists
    const existingUser = db.get('users')
        .find({ email })
        .value();

    if (existingUser) {
        return res.status(400).json({
            message: 'Email đã được sử dụng'
        });
    }

    // Create new user
    const users = db.get('users').value();
    const newUser = {
        id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
        email,
        password,
        fullName,
        phone,
        dateOfBirth,
        gender,
        role: 'user',
        membershipLevel: 'bronze',
        points: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    db.get('users').push(newUser).write();

    const { password: _, ...userWithoutPassword } = newUser;

    res.status(201).json({
        user: userWithoutPassword,
        token: `token_${newUser.id}_${Date.now()}`,
        message: 'Đăng ký thành công'
    });
});

// Add /api prefix to all routes
server.use('/api', router);

// Custom routes MUST be defined BEFORE router middleware
// Search movies
router.render = (req, res) => {
    res.jsonp(res.locals.data)
}

server.get('/api/movies/search', (req, res, next) => {
    const query = req.query.q?.toLowerCase();
    const db = router.db;
    const movies = db.get('movies').value();

    if (!query) {
        return res.json(movies);
    }

    const filtered = movies.filter(movie => {
        const titleMatch = movie.title.toLowerCase().includes(query);
        const englishTitleMatch = movie.englishTitle.toLowerCase().includes(query);
        const descMatch = movie.description.toLowerCase().includes(query);

        return titleMatch || englishTitleMatch || descMatch;
    });

    res.json(filtered);
});

// Get movies by theater
server.get('/api/movies/theater/:theaterId', (req, res) => {
    const theaterId = parseInt(req.params.theaterId);
    const db = router.db;

    // Get all showtimes for this theater
    const showtimes = db.get('showtimes')
        .filter({ theaterId })
        .value();

    // Get unique movie IDs
    const movieIds = [...new Set(showtimes.map(st => st.movieId))];

    // Get movies
    const movies = db.get('movies')
        .filter(movie => movieIds.includes(movie.id))
        .value();

    res.json(movies);
});

// Backward compatibility: cinema alias for theater
server.get('/api/movies/cinema/:cinemaId', (req, res) => {
    req.params.theaterId = req.params.cinemaId;
    server._router.handle(req, res);
});

// Get showtimes by movie
server.get('/api/showtimes/movie/:movieId', (req, res) => {
    const movieId = parseInt(req.params.movieId);
    const db = router.db;

    const showtimes = db.get('showtimes')
        .filter({ movieId })
        .value();

    res.json(showtimes);
});

// Get seats by showtime
server.get('/api/seats/showtime/:showtimeId', (req, res) => {
    const showtimeId = parseInt(req.params.showtimeId);
    const db = router.db;

    const showtime = db.get('showtimes').find({ id: showtimeId }).value();
    if (!showtime) {
        return res.status(404).json({ error: 'Showtime not found' });
    }

    const screen = db.get('screens').find({ id: showtime.screenId }).value();
    if (!screen) {
        return res.status(404).json({ error: 'Screen not found' });
    }

    // Get booked seats
    const bookings = db.get('bookings')
        .filter({ showtimeId, bookingStatus: 'confirmed' })
        .value();

    const bookedSeats = bookings.flatMap(b => b.seatIds || []);

    // Generate seat map
    const seats = [];
    const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

    for (let i = 0; i < screen.rows; i++) {
        for (let j = 1; j <= screen.seatsPerRow; j++) {
            const seatId = `${showtimeId}-${screen.id}-${rows[i]}-${j}`;
            const isBooked = bookedSeats.includes(seatId);

            seats.push({
                id: seatId,
                row: rows[i],
                number: j,
                type: j >= screen.seatsPerRow - 2 ? 'vip' : 'standard',
                status: isBooked ? 'booked' : 'available',
                price: j >= screen.seatsPerRow - 2 ? 150000 : 75000
            });
        }
    }

    res.json({
        showtimeId,
        screenId: screen.id,
        screenName: screen.name,
        totalSeats: screen.totalSeats,
        availableSeats: showtime.availableSeats,
        seats
    });
});

// Validate booking (check seat availability)
server.post('/api/bookings/validate', (req, res) => {
    const { showtimeId, seatIds } = req.body;
    const db = router.db;

    if (!seatIds || seatIds.length === 0) {
        return res.status(400).json({ error: 'No seats selected' });
    }

    // Get showtime
    const showtime = db.get('showtimes')
        .find({ id: showtimeId })
        .value();

    if (!showtime) {
        return res.status(404).json({ error: 'Showtime not found' });
    }

    // Check if seats are available
    const existingBookings = db.get('bookings')
        .filter({ showtimeId, bookingStatus: 'confirmed' })
        .value();

    const bookedSeats = existingBookings.flatMap(b => b.seatIds || []);
    const unavailableSeats = seatIds.filter(seat => bookedSeats.includes(seat));

    if (unavailableSeats.length > 0) {
        return res.status(400).json({
            error: 'Some seats are already booked',
            unavailableSeats
        });
    }

    // Check if enough seats available
    if (showtime.availableSeats < seatIds.length) {
        return res.status(400).json({
            error: 'Not enough seats available'
        });
    }

    res.json({
        valid: true,
        message: 'Seats are available',
        availableSeats: showtime.availableSeats - seatIds.length
    });
});

// Generate booking code and set defaults
server.use((req, res, next) => {
    if (req.method === 'POST' && req.path === '/api/bookings') {
        const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
        const now = new Date().toISOString();

        req.body.bookingCode = `BK${date}${random}`;
        req.body.bookingDate = now;
        req.body.bookingStatus = req.body.bookingStatus || 'pending';
        req.body.paymentStatus = req.body.paymentStatus || 'pending';
        req.body.createdAt = now;
        req.body.updatedAt = now;
        req.body.isUsed = false;

        // Set expiry time (5 minutes from now)
        const expiryTime = new Date(Date.now() + 5 * 60 * 1000);
        req.body.expiryTime = expiryTime.toISOString();
    }
    next();
});

// Update showtime available seats after booking
server.use((req, res, next) => {
    if (req.method === 'POST' && req.path === '/api/bookings') {
        const originalSend = res.send;
        res.send = function (data) {
            try {
                const db = router.db;
                const booking = JSON.parse(data);

                if (booking && booking.showtimeId && booking.seatIds) {
                    const showtime = db.get('showtimes')
                        .find({ id: booking.showtimeId })
                        .value();

                    if (showtime) {
                        const newAvailableSeats = Math.max(0, showtime.availableSeats - booking.seatIds.length);
                        db.get('showtimes')
                            .find({ id: booking.showtimeId })
                            .assign({ availableSeats: newAvailableSeats })
                            .write();
                    }
                }
            } catch (error) {
                console.error('Error updating showtime:', error);
            }

            originalSend.call(this, data);
        };
    }
    next();
});

// Error handling middleware
server.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
        error: 'Internal server error',
        message: err.message
    });
});

// Start server
server.listen(PORT, () => {
    console.log(`🚀 JSON Server is running`);
    console.log(`📡 Server: http://localhost:${PORT}`);
    console.log(`📊 API: http://localhost:${PORT}/api`);
    console.log(`💊 Health: http://localhost:${PORT}/health`);
    console.log(`\n📝 Available endpoints:`);
    console.log(`   GET    /api/movies`);
    console.log(`   GET    /api/movies/:id`);
    console.log(`   GET    /api/movies/search?q=keyword`);
    console.log(`   GET    /api/movies/theater/:theaterId`);
    console.log(`   GET    /api/theaters`);
    console.log(`   GET    /api/theaters/:id`);
    console.log(`   GET    /api/screens`);
    console.log(`   GET    /api/showtimes`);
    console.log(`   GET    /api/showtimes/:id`);
    console.log(`   GET    /api/showtimes/movie/:movieId`);
    console.log(`   GET    /api/seats/showtime/:showtimeId`);
    console.log(`   POST   /api/bookings`);
    console.log(`   POST   /api/bookings/validate`);
    console.log(`   GET    /api/bookings`);
    console.log(`   GET    /api/news`);
    console.log(`   GET    /api/promotions`);
    console.log(`   GET    /api/festivals`);
    console.log(`   GET    /api/genres`);
    console.log(`   GET    /api/ticket_prices`);
});

module.exports = server;
