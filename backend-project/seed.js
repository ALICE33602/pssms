require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Car = require('./models/Car');
const ParkingSlot = require('./models/ParkingSlot');
const ParkingRecord = require('./models/ParkingRecord');
const Payment = require('./models/Payment');

const RATE = 500;

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
        User.deleteMany({}),
        Car.deleteMany({}),
        ParkingSlot.deleteMany({}),
        ParkingRecord.deleteMany({}),
        Payment.deleteMany({}),
    ]);
    console.log('🗑️  Cleared existing data');

    // ── 1. Users ──────────────────────────────────────────────
    await User.create([
        { username: 'admin', password: 'Admin@1234' },
        { username: 'manager', password: 'Manager@2025' },
    ]);
    console.log('👤 Users created');

    // ── 2. Parking Slots ──────────────────────────────────────
    const slotData = [
        'A1', 'A2', 'A3', 'A4', 'A5',
        'B1', 'B2', 'B3', 'B4', 'B5',
        'C1', 'C2', 'C3', 'C4', 'C5',
    ];
    const slots = await ParkingSlot.insertMany(
        slotData.map(s => ({ slotNumber: s, slotStatus: 'available' }))
    );
    console.log(`🅿️  ${slots.length} parking slots created`);

    // ── 3. Cars ───────────────────────────────────────────────
    const carData = [
        { plateNumber: 'RAB 123 A', driverName: 'Jean Baptiste Nkurunziza', phoneNumber: '0781234567' },
        { plateNumber: 'RAC 456 B', driverName: 'Marie Claire Uwimana', phoneNumber: '0792345678' },
        { plateNumber: 'RAD 789 C', driverName: 'Patrick Habimana', phoneNumber: '0783456789' },
        { plateNumber: 'RAE 012 D', driverName: 'Claudine Mukamana', phoneNumber: '0724567890' },
        { plateNumber: 'RAF 345 E', driverName: 'Emmanuel Bizimana', phoneNumber: '0735678901' },
        { plateNumber: 'RAG 678 F', driverName: 'Solange Nyiransabimana', phoneNumber: '0786789012' },
        { plateNumber: 'RAH 901 G', driverName: 'Innocent Nshimiyimana', phoneNumber: '0797890123' },
        { plateNumber: 'RAI 234 H', driverName: 'Vestine Umubyeyi', phoneNumber: '0728901234' },
        { plateNumber: 'RAJ 567 I', driverName: 'Celestin Hakizimana', phoneNumber: '0739012345' },
        { plateNumber: 'RAK 890 J', driverName: 'Alphonsine Mukagasana', phoneNumber: '0780123456' },
    ];
    const cars = await Car.insertMany(carData);
    console.log(`🚗 ${cars.length} cars created`);

    // ── 4. Parking Records & Payments (past sessions) ─────────
    // Helper: date offset from now
    const ago = (hours) => new Date(Date.now() - hours * 60 * 60 * 1000);

    const completedSessions = [
        // car index, slot index, entryHoursAgo, exitHoursAgo
        { car: 0, slot: 0, entry: ago(26), exit: ago(24) },  // 2 hrs
        { car: 1, slot: 1, entry: ago(25), exit: ago(22) },  // 3 hrs
        { car: 2, slot: 2, entry: ago(24), exit: ago(21) },  // 3 hrs
        { car: 3, slot: 3, entry: ago(23), exit: ago(20) },  // 3 hrs
        { car: 4, slot: 4, entry: ago(22), exit: ago(19) },  // 3 hrs
        { car: 5, slot: 5, entry: ago(10), exit: ago(8) },  // 2 hrs
        { car: 6, slot: 6, entry: ago(9), exit: ago(6) },  // 3 hrs
        { car: 7, slot: 7, entry: ago(8), exit: ago(5) },  // 3 hrs
        { car: 8, slot: 8, entry: ago(7), exit: ago(4) },  // 3 hrs
        { car: 9, slot: 9, entry: ago(6), exit: ago(3) },  // 3 hrs
        { car: 0, slot: 10, entry: ago(5), exit: ago(3) },  // 2 hrs
        { car: 1, slot: 11, entry: ago(4), exit: ago(2) },  // 2 hrs
    ];

    const records = [];
    for (const s of completedSessions) {
        const entryTime = s.entry;
        const exitTime = s.exit;
        const diffMs = exitTime - entryTime;
        const hours = diffMs / (1000 * 60 * 60);
        const duration = Math.max(1, Math.ceil(hours));

        const rec = await ParkingRecord.create({
            car: cars[s.car]._id,
            parkingSlot: slots[s.slot]._id,
            entryTime,
            exitTime,
            duration,
        });
        records.push({ rec, duration });
    }
    console.log(`📋 ${records.length} completed parking records created`);

    // Create payments for all completed sessions
    let paymentCount = 0;
    for (const { rec, duration } of records) {
        await Payment.create({
            parkingRecord: rec._id,
            amountPaid: duration * RATE,
            paymentDate: rec.exitTime,
        });
        paymentCount++;
    }
    console.log(`💳 ${paymentCount} payments created`);

    // ── 5. Active sessions (cars currently parked) ────────────
    const activeSessions = [
        { car: 2, slot: 12, entry: ago(2) },
        { car: 4, slot: 13, entry: ago(1.5) },
        { car: 6, slot: 14, entry: ago(0.5) },
    ];

    for (const s of activeSessions) {
        await ParkingRecord.create({
            car: cars[s.car]._id,
            parkingSlot: slots[s.slot]._id,
            entryTime: s.entry,
            exitTime: null,
            duration: 0,
        });
        // Mark slot as occupied
        await ParkingSlot.findByIdAndUpdate(slots[s.slot]._id, { slotStatus: 'occupied' });
    }
    console.log(`🔴 ${activeSessions.length} active sessions created (slots marked occupied)`);

    // ── Summary ───────────────────────────────────────────────
    const totalRevenue = records.reduce((sum, { duration }) => sum + duration * RATE, 0);
    console.log('\n✅ Database seeded successfully!');
    console.log('─────────────────────────────────');
    console.log(`  Users:           2  (admin / manager)`);
    console.log(`  Parking Slots:   ${slots.length}  (A1-A5, B1-B5, C1-C5)`);
    console.log(`  Cars:            ${cars.length}`);
    console.log(`  Completed trips: ${records.length}`);
    console.log(`  Active sessions: ${activeSessions.length}`);
    console.log(`  Payments:        ${paymentCount}`);
    console.log(`  Total Revenue:   ${totalRevenue.toLocaleString()} Rwf`);
    console.log('─────────────────────────────────');
    console.log('  Login: admin / Admin@1234');
    console.log('  Login: manager / Manager@2025');

    await mongoose.disconnect();
}

seed().catch(err => {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
});
