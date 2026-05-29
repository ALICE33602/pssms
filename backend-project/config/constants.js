// Application-wide constants

const RATE_PER_HOUR = 500; // Parking rate in Rwf per hour

const SLOT_STATUS = {
    AVAILABLE: 'available',
    OCCUPIED: 'occupied'
};

const HTTP_STATUS = {
    OK: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    NOT_FOUND: 404,
    CONFLICT: 409,
    SERVER_ERROR: 500
};

module.exports = { RATE_PER_HOUR, SLOT_STATUS, HTTP_STATUS };
