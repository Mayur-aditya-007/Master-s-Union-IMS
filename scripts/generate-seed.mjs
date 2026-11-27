import fs from 'fs';
import path from 'path';

// Helper for dates relative to today
const now = new Date();
const daysAgo = (d, hours = 0) => {
  const date = new Date(now.getTime() - (d * 24 * 60 * 60 * 1000) - (hours * 60 * 60 * 1000));
  return date.toISOString();
};
const daysFromNow = (d) => {
  const date = new Date(now.getTime() + (d * 24 * 60 * 60 * 1000));
  return date.toISOString();
};

export function generateSeedData() {
  const students = [
    { id: 'STU-001', name: 'Aarav Sharma', rollNo: 'MU-TBM-2401', email: 'aarav.sharma@mastersunion.org', program: 'PGP TBM', batch: 'Co2025', phone: '+91 98112 34567', activeAllotmentsCount: 2, flaggedIssuesCount: 0 },
    { id: 'STU-002', name: 'Ananya Iyer', rollNo: 'MU-TBM-2414', email: 'ananya.iyer@mastersunion.org', program: 'PGP TBM', batch: 'Co2025', phone: '+91 98223 45678', activeAllotmentsCount: 1, flaggedIssuesCount: 0 },
    { id: 'STU-003', name: 'Rohan Verma', rollNo: 'MU-TBM-2428', email: 'rohan.verma@mastersunion.org', program: 'PGP TBM', batch: 'Co2025', phone: '+91 98334 56789', activeAllotmentsCount: 2, flaggedIssuesCount: 1 },
    { id: 'STU-004', name: 'Sneha Patel', rollNo: 'MU-TBM-2435', email: 'sneha.patel@mastersunion.org', program: 'PGP TBM', batch: 'Co2025', phone: '+91 98445 67890', activeAllotmentsCount: 1, flaggedIssuesCount: 0 },
    { id: 'STU-005', name: 'Vikramaditya Rao', rollNo: 'MU-TBM-2442', email: 'vikram.rao@mastersunion.org', program: 'PGP TBM', batch: 'Co2025', phone: '+91 98556 78901', activeAllotmentsCount: 1, flaggedIssuesCount: 0 },
    { id: 'STU-006', name: 'Meera Nambiar', rollNo: 'MU-TBM-2451', email: 'meera.nambiar@mastersunion.org', program: 'PGP TBM', batch: 'Co2025', phone: '+91 98667 89012', activeAllotmentsCount: 1, flaggedIssuesCount: 0 },
    { id: 'STU-007', name: 'Kabir Malhotra', rollNo: 'MU-RISE-2403', email: 'kabir.m@mastersunion.org', program: 'PGP Rise', batch: 'Co2025', phone: '+91 98778 90123', activeAllotmentsCount: 1, flaggedIssuesCount: 0 },
    { id: 'STU-008', name: 'Pooja Deshmukh', rollNo: 'MU-RISE-2411', email: 'pooja.d@mastersunion.org', program: 'PGP Rise', batch: 'Co2025', phone: '+91 98889 01234', activeAllotmentsCount: 0, flaggedIssuesCount: 0 },
    { id: 'STU-009', name: 'Ishaan Gupta', rollNo: 'MU-UG-2409', email: 'ishaan.gupta@mastersunion.org', program: 'UG Tech & Bus', batch: 'Co2027', phone: '+91 98990 12345', activeAllotmentsCount: 0, flaggedIssuesCount: 0 },
    { id: 'STU-010', name: 'Diya Sengupta', rollNo: 'MU-UG-2418', email: 'diya.s@mastersunion.org', program: 'UG Tech & Bus', batch: 'Co2027', phone: '+91 98101 23456', activeAllotmentsCount: 0, flaggedIssuesCount: 0 },
    { id: 'STU-011', name: 'Arjun Nair', rollNo: 'MU-TBM-2458', email: 'arjun.nair@mastersunion.org', program: 'PGP TBM', batch: 'Co2025', phone: '+91 98212 34567', activeAllotmentsCount: 0, flaggedIssuesCount: 0 },
    { id: 'STU-012', name: 'Tanvi Agarwal', rollNo: 'MU-TBM-2465', email: 'tanvi.a@mastersunion.org', program: 'PGP TBM', batch: 'Co2025', phone: '+91 98323 45678', activeAllotmentsCount: 0, flaggedIssuesCount: 0 },
  ];

  // 52 Real Items
  const items = [
    // --- COMPONENTS ---
    // MCU
    { code: 'MCU-001', name: 'Arduino Uno R3 (Original ATmega328P)', kind: 'component', category: 'MCU', subcategory: 'Microcontrollers', unit: 'pcs', zone: 'ZONE-A', bin: 'BIN-01', minStock: 5, maxStock: 25, reorderQty: 10, supplier: 'Robu.in', unitCost: 1450, leadTimeDays: 4, isAssetTracked: false, active: true, notes: 'Core prototyping board for hardware venture studio.' },
    { code: 'MCU-002', name: 'Arduino Nano V3 (CH340G)', kind: 'component', category: 'MCU', subcategory: 'Microcontrollers', unit: 'pcs', zone: 'ZONE-A', bin: 'BIN-02', minStock: 8, maxStock: 30, reorderQty: 15, supplier: 'Robocraze', unitCost: 280, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Compact breadboard-friendly controller.' },
    { code: 'MCU-003', name: 'ESP32 NodeMCU Wi-Fi + Bluetooth DevKit', kind: 'component', category: 'MCU', subcategory: 'IoT Controllers', unit: 'pcs', zone: 'ZONE-A', bin: 'BIN-03', minStock: 10, maxStock: 40, reorderQty: 20, supplier: 'Robu.in', unitCost: 420, leadTimeDays: 4, isAssetTracked: false, active: true, notes: 'Dual-core IoT processor with built-in BLE/WiFi.' },
    { code: 'MCU-004', name: 'ESP8266 NodeMCU Lua CP2102', kind: 'component', category: 'MCU', subcategory: 'IoT Controllers', unit: 'pcs', zone: 'ZONE-A', bin: 'BIN-04', minStock: 5, maxStock: 25, reorderQty: 10, supplier: 'Robocraze', unitCost: 310, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Cost-effective WiFi board.' },
    { code: 'MCU-005', name: 'Raspberry Pi 4 Model B (4GB RAM)', kind: 'component', category: 'MCU', subcategory: 'Single Board Computers', unit: 'pcs', zone: 'ZONE-A', bin: 'BIN-05', minStock: 4, maxStock: 12, reorderQty: 5, supplier: 'Robu.in', unitCost: 6200, leadTimeDays: 7, isAssetTracked: true, assets: [
      { tag: 'MCU-005-A01', status: 'Damaged', notes: 'Micro-HDMI port 0 broken, reported during Capstone' },
      { tag: 'MCU-005-A02', status: 'Operational' },
      { tag: 'MCU-005-A03', status: 'Operational' },
      { tag: 'MCU-005-A04', status: 'Operational' },
      { tag: 'MCU-005-A05', status: 'Operational' },
      { tag: 'MCU-005-A06', status: 'Operational' }
    ], active: true, notes: 'High-value single board computer for Edge AI.' },
    { code: 'MCU-006', name: 'Raspberry Pi Pico RP2040 Dual Core', kind: 'component', category: 'MCU', subcategory: 'Microcontrollers', unit: 'pcs', zone: 'ZONE-A', bin: 'BIN-06', minStock: 6, maxStock: 25, reorderQty: 10, supplier: 'Sharvi Electronics', unitCost: 450, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Dual ARM Cortex-M0+ processor.' },
    { code: 'MCU-007', name: 'STM32F103C8T6 Blue Pill ARM Board', kind: 'component', category: 'MCU', subcategory: 'Microcontrollers', unit: 'pcs', zone: 'ZONE-A', bin: 'BIN-07', minStock: 5, maxStock: 20, reorderQty: 10, supplier: 'Sharvi Electronics', unitCost: 350, leadTimeDays: 5, isAssetTracked: false, active: true, keepExempt: false, notes: 'Specialised industrial telemetry unit. Low recent lab usage.' },

    // SEN
    { code: 'SEN-001', name: 'HC-SR04 Ultrasonic Distance Sensor', kind: 'component', category: 'SEN', subcategory: 'Distance', unit: 'pcs', zone: 'ZONE-B', bin: 'BIN-01', minStock: 8, maxStock: 35, reorderQty: 15, supplier: 'Robu.in', unitCost: 95, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Sonar distance measurement 2cm-400cm.' },
    { code: 'SEN-002', name: 'DHT22 / AM2302 High Accuracy Temp & Humidity', kind: 'component', category: 'SEN', subcategory: 'Environmental', unit: 'pcs', zone: 'ZONE-B', bin: 'BIN-02', minStock: 5, maxStock: 20, reorderQty: 8, supplier: 'Robocraze', unitCost: 280, leadTimeDays: 4, isAssetTracked: false, active: true, notes: 'Calibrated digital temperature and humidity.' },
    { code: 'SEN-003', name: 'MPU6050 3-Axis Gyroscope & Accelerometer', kind: 'component', category: 'SEN', subcategory: 'Motion & IMU', unit: 'pcs', zone: 'ZONE-B', bin: 'BIN-03', minStock: 6, maxStock: 25, reorderQty: 10, supplier: 'Robu.in', unitCost: 185, leadTimeDays: 4, isAssetTracked: false, active: true, notes: 'I2C motion tracking 6-axis module.' },
    { code: 'SEN-004', name: 'IR Obstacle Avoidance Sensor Module', kind: 'component', category: 'SEN', subcategory: 'Proximity', unit: 'pcs', zone: 'ZONE-B', bin: 'BIN-04', minStock: 10, maxStock: 40, reorderQty: 15, supplier: 'Sharvi Electronics', unitCost: 45, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Infrared reflective proximity detector.' },
    { code: 'SEN-005', name: 'MQ-2 Flammable Gas & Smoke Sensor Module', kind: 'component', category: 'SEN', subcategory: 'Gas Sensors', unit: 'pcs', zone: 'ZONE-B', bin: 'BIN-05', minStock: 4, maxStock: 15, reorderQty: 5, supplier: 'Robu.in', unitCost: 140, leadTimeDays: 4, isAssetTracked: false, active: true, notes: 'Detects LPG, smoke, methane, alcohol.' },
    { code: 'SEN-006', name: 'VL53L0X Time-of-Flight (ToF) Laser Distance', kind: 'component', category: 'SEN', subcategory: 'Optical Distance', unit: 'pcs', zone: 'ZONE-B', bin: 'BIN-06', minStock: 4, maxStock: 15, reorderQty: 5, supplier: 'Mouser India', unitCost: 520, leadTimeDays: 8, isAssetTracked: false, active: true, keepExempt: false, notes: 'Millimeter-accurate precision laser ranging. Dead stock review.' },
    { code: 'SEN-007', name: 'HC-SR501 PIR Motion Detector Module', kind: 'component', category: 'SEN', subcategory: 'Motion & IMU', unit: 'pcs', zone: 'ZONE-B', bin: 'BIN-07', minStock: 5, maxStock: 20, reorderQty: 8, supplier: 'Robocraze', unitCost: 85, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Pyroelectric infrared passive motion sensor.' },
    { code: 'SEN-008', name: 'Capacitive Soil Moisture Sensor V1.2', kind: 'component', category: 'SEN', subcategory: 'Agricultural', unit: 'pcs', zone: 'ZONE-B', bin: 'BIN-08', minStock: 5, maxStock: 20, reorderQty: 10, supplier: 'Robu.in', unitCost: 75, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Corrosion resistant analog capacitive probe.' },

    // MOT
    { code: 'MOT-001', name: 'TowerPro SG90 9g Micro Servo 180°', kind: 'component', category: 'MOT', subcategory: 'Servos', unit: 'pcs', zone: 'ZONE-C', bin: 'BIN-01', minStock: 10, maxStock: 50, reorderQty: 25, supplier: 'Robu.in', unitCost: 120, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'High turnover micro servo for robotics models.' },
    { code: 'MOT-002', name: 'MG996R Metal Gear High Torque Servo', kind: 'component', category: 'MOT', subcategory: 'Servos', unit: 'pcs', zone: 'ZONE-C', bin: 'BIN-02', minStock: 6, maxStock: 24, reorderQty: 10, supplier: 'Robu.in', unitCost: 480, leadTimeDays: 4, isAssetTracked: false, active: true, notes: 'Heavy duty metal gear servo up to 11kg-cm torque.' },
    { code: 'MOT-003', name: 'N20 Micro Metal Gear Motor 12V 300RPM', kind: 'component', category: 'MOT', subcategory: 'DC Motors', unit: 'pcs', zone: 'ZONE-C', bin: 'BIN-03', minStock: 6, maxStock: 24, reorderQty: 10, supplier: 'Sharvi Electronics', unitCost: 195, leadTimeDays: 5, isAssetTracked: false, active: true, notes: 'Miniature precision geared motor with encoder mounting.' },
    { code: 'MOT-004', name: 'NEMA 17 Stepper Motor 1.5A 42BYGH48', kind: 'component', category: 'MOT', subcategory: 'Steppers', unit: 'pcs', zone: 'ZONE-C', bin: 'BIN-04', minStock: 4, maxStock: 16, reorderQty: 6, supplier: 'Robu.in', unitCost: 850, leadTimeDays: 5, isAssetTracked: false, active: true, notes: 'Bipolar stepper for CNC and 3D printing test benches.' },
    { code: 'MOT-005', name: 'A4988 Stepper Motor Driver with Heat Sink', kind: 'component', category: 'MOT', subcategory: 'Motor Drivers', unit: 'pcs', zone: 'ZONE-C', bin: 'BIN-05', minStock: 8, maxStock: 30, reorderQty: 15, supplier: 'Robocraze', unitCost: 110, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Microstepping driver with thermal protection.' },
    { code: 'MOT-006', name: 'L298N Dual H-Bridge Motor Driver Module', kind: 'component', category: 'MOT', subcategory: 'Motor Drivers', unit: 'pcs', zone: 'ZONE-C', bin: 'BIN-06', minStock: 6, maxStock: 25, reorderQty: 10, supplier: 'Robu.in', unitCost: 160, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Dual DC motor control up to 2A per channel.' },

    // BAT
    { code: 'BAT-001', name: '18650 Li-Ion Rechargeable Cell 2600mAh 3.7V', kind: 'component', category: 'BAT', subcategory: 'Lithium Cells', unit: 'pcs', zone: 'ZONE-D', bin: 'BIN-01', minStock: 12, maxStock: 48, reorderQty: 24, supplier: 'Sharvi Electronics', unitCost: 220, leadTimeDays: 5, isAssetTracked: false, active: true, notes: 'Grade A protected lithium cells for portable projects.' },
    { code: 'BAT-002', name: 'LiPo Battery Pack 3.7V 1200mAh 25C with JST', kind: 'component', category: 'BAT', subcategory: 'LiPo Packs', unit: 'pcs', zone: 'ZONE-D', bin: 'BIN-02', minStock: 8, maxStock: 30, reorderQty: 15, supplier: 'Robu.in', unitCost: 450, leadTimeDays: 6, isAssetTracked: false, active: true, notes: 'Compact high-discharge cell for drones and wearable tech.' },
    { code: 'BAT-003', name: 'TP4056 USB-C 1A Lithium Battery Charging Module', kind: 'component', category: 'BAT', subcategory: 'Chargers', unit: 'pcs', zone: 'ZONE-D', bin: 'BIN-03', minStock: 10, maxStock: 40, reorderQty: 20, supplier: 'Robocraze', unitCost: 35, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Charging module with overcharge and over-discharge protection.' },

    // PWR
    { code: 'PWR-001', name: '12V 5A Industrial SMPS Power Supply Adapter', kind: 'component', category: 'PWR', subcategory: 'SMPS', unit: 'pcs', zone: 'ZONE-D', bin: 'BIN-05', minStock: 4, maxStock: 15, reorderQty: 5, supplier: 'Amazon Business', unitCost: 650, leadTimeDays: 4, isAssetTracked: false, active: true, notes: 'High power DC supply for motor drivers and heavy test loads.' },
    { code: 'PWR-002', name: 'LM2596 DC-DC Buck Step-Down Converter Module', kind: 'component', category: 'PWR', subcategory: 'Converters', unit: 'pcs', zone: 'ZONE-D', bin: 'BIN-06', minStock: 8, maxStock: 30, reorderQty: 15, supplier: 'Robu.in', unitCost: 85, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Adjustable voltage regulator 1.25V-35V 3A.' },
    { code: 'PWR-003', name: 'XL6009 DC-DC Step-Up Boost Converter Module', kind: 'component', category: 'PWR', subcategory: 'Converters', unit: 'pcs', zone: 'ZONE-D', bin: 'BIN-07', minStock: 6, maxStock: 25, reorderQty: 10, supplier: 'Robocraze', unitCost: 105, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'High performance boost regulator up to 4A.' },

    // DSP
    { code: 'DSP-001', name: '0.96 inch I2C OLED Display (128x64 Blue/Yellow)', kind: 'component', category: 'DSP', subcategory: 'OLED', unit: 'pcs', zone: 'ZONE-B', bin: 'BIN-10', minStock: 8, maxStock: 30, reorderQty: 15, supplier: 'Robu.in', unitCost: 240, leadTimeDays: 4, isAssetTracked: false, active: true, notes: 'SSD1306 high contrast I2C graphical display.' },
    { code: 'DSP-002', name: '16x2 Character LCD with I2C Backpack', kind: 'component', category: 'DSP', subcategory: 'LCD', unit: 'pcs', zone: 'ZONE-B', bin: 'BIN-11', minStock: 6, maxStock: 25, reorderQty: 10, supplier: 'Sharvi Electronics', unitCost: 210, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Standard alphanumeric screen with PCF8574 backpack.' },

    // MOD
    { code: 'MOD-001', name: '2-Channel 5V Relay Module with Optocoupler', kind: 'component', category: 'MOD', subcategory: 'Relays', unit: 'pcs', zone: 'ZONE-B', bin: 'BIN-15', minStock: 6, maxStock: 25, reorderQty: 10, supplier: 'Robu.in', unitCost: 135, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Galvanically isolated mains switching up to 10A 250VAC.' },
    { code: 'MOD-002', name: 'RC522 13.56MHz RFID Reader + Key Fob Kit', kind: 'component', category: 'MOD', subcategory: 'Wireless & Comm', unit: 'pcs', zone: 'ZONE-B', bin: 'BIN-16', minStock: 5, maxStock: 20, reorderQty: 8, supplier: 'Robocraze', unitCost: 195, leadTimeDays: 4, isAssetTracked: false, active: true, keepExempt: false, notes: 'Contactless smartcard interface.' },
    { code: 'MOD-003', name: 'HC-05 Bluetooth Serial Transceiver Module', kind: 'component', category: 'MOD', subcategory: 'Wireless & Comm', unit: 'pcs', zone: 'ZONE-B', bin: 'BIN-17', minStock: 5, maxStock: 20, reorderQty: 8, supplier: 'Robu.in', unitCost: 290, leadTimeDays: 4, isAssetTracked: false, active: true, notes: 'Master/Slave UART Bluetooth 2.0 module.' },

    // TLS (Tools - Asset Tracked)
    { code: 'TLS-001', name: 'Fluke 101 Pocket Digital Multimeter', kind: 'component', category: 'TLS', subcategory: 'Measurement', unit: 'pcs', zone: 'ZONE-G', bin: 'BIN-01', minStock: 4, maxStock: 8, reorderQty: 3, supplier: 'Amazon Business', unitCost: 3450, leadTimeDays: 5, isAssetTracked: true, assets: [
      { tag: 'TLS-001-A01', status: 'Operational' },
      { tag: 'TLS-001-A02', status: 'Damaged', notes: 'Blown internal 10A current fuse; waiting for ceramic replacement' },
      { tag: 'TLS-001-A03', status: 'Operational' },
      { tag: 'TLS-001-A04', status: 'Operational' }
    ], active: true, notes: 'CAT III 600V safety rated multimeter for student benches.' },
    { code: 'TLS-002', name: 'Soldering Station 60W Temperature Controlled (T12)', kind: 'component', category: 'TLS', subcategory: 'Soldering', unit: 'pcs', zone: 'ZONE-G', bin: 'BIN-02', minStock: 3, maxStock: 6, reorderQty: 2, supplier: 'Robu.in', unitCost: 2890, leadTimeDays: 4, isAssetTracked: true, assets: [
      { tag: 'TLS-002-A01', status: 'Operational' },
      { tag: 'TLS-002-A02', status: 'Operational' },
      { tag: 'TLS-002-A03', status: 'Under Maintenance', notes: 'Calibrating PID heater loop' }
    ], active: true, notes: 'Fast heat-up quick-change tip soldering station.' },
    { code: 'TLS-003', name: 'Rigol DS1054Z 50MHz 4-Channel Digital Oscilloscope', kind: 'component', category: 'TLS', subcategory: 'Measurement', unit: 'pcs', zone: 'ZONE-G', bin: 'BIN-03', minStock: 2, maxStock: 4, reorderQty: 1, supplier: 'Mouser India', unitCost: 38500, leadTimeDays: 14, isAssetTracked: true, assets: [
      { tag: 'TLS-003-A01', status: 'Operational' },
      { tag: 'TLS-003-A02', status: 'Operational' }
    ], active: true, notes: 'Benchtop 4-channel DSO for signal analysis.' },
    { code: 'TLS-004', name: 'Precision Wire Stripper & Cutter (0.2-6mm²)', kind: 'component', category: 'TLS', subcategory: 'Hand Tools', unit: 'pcs', zone: 'ZONE-G', bin: 'BIN-04', minStock: 6, maxStock: 15, reorderQty: 5, supplier: 'Amazon Business', unitCost: 380, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Ergonomic automatic cable stripper.' },

    // --- CONSUMABLES ---
    // WIR
    { code: 'WIR-001', name: 'Male-to-Male Premium Jumper Wires 20cm (40 pcs)', kind: 'consumable', category: 'WIR', subcategory: 'Jumper Wires', unit: 'pack', zone: 'ZONE-F', bin: 'BIN-01', minStock: 12, maxStock: 60, reorderQty: 30, supplier: 'Robu.in', unitCost: 75, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Standard prototype hookup ribbon.' },
    { code: 'WIR-002', name: 'Male-to-Female Jumper Wires 20cm (40 pcs)', kind: 'consumable', category: 'WIR', subcategory: 'Jumper Wires', unit: 'pack', zone: 'ZONE-F', bin: 'BIN-02', minStock: 10, maxStock: 50, reorderQty: 25, supplier: 'Robu.in', unitCost: 75, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Essential for breadboard-to-module interfaces.' },
    { code: 'WIR-003', name: 'Female-to-Female Jumper Wires 20cm (40 pcs)', kind: 'consumable', category: 'WIR', subcategory: 'Jumper Wires', unit: 'pack', zone: 'ZONE-F', bin: 'BIN-03', minStock: 8, maxStock: 40, reorderQty: 20, supplier: 'Robu.in', unitCost: 75, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Module to module direct interconnect.' },
    { code: 'WIR-004', name: '22 AWG Solid Core Hookup Wire Spool (6-Pack Assorted)', kind: 'consumable', category: 'WIR', subcategory: 'Hookup Wire', unit: 'box', zone: 'ZONE-F', bin: 'BIN-04', minStock: 4, maxStock: 16, reorderQty: 6, supplier: 'Sharvi Electronics', unitCost: 650, leadTimeDays: 4, isAssetTracked: false, active: true, notes: 'Tinned copper breadboard wire.' },
    { code: 'WIR-005', name: 'Heat Shrink Tubing Assortment Box 328 pcs', kind: 'consumable', category: 'WIR', subcategory: 'Insulation', unit: 'box', zone: 'ZONE-F', bin: 'BIN-05', minStock: 4, maxStock: 15, reorderQty: 6, supplier: 'Amazon Business', unitCost: 320, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Polyolefin heat shrink sleeves 1mm - 14mm.' },

    // PAS
    { code: 'PAS-001', name: '1/4W Metal Film Resistors 220 Ohm (100 pcs pack)', kind: 'consumable', category: 'PAS', subcategory: 'Resistors', unit: 'pack', zone: 'ZONE-E', bin: 'BIN-01', minStock: 5, maxStock: 25, reorderQty: 10, supplier: 'Robocraze', unitCost: 65, leadTimeDays: 2, isAssetTracked: false, active: true, notes: 'Standard LED current limiting resistors.' },
    { code: 'PAS-002', name: '1/4W Metal Film Resistors 10k Ohm (100 pcs pack)', kind: 'consumable', category: 'PAS', subcategory: 'Resistors', unit: 'pack', zone: 'ZONE-E', bin: 'BIN-02', minStock: 5, maxStock: 25, reorderQty: 10, supplier: 'Robocraze', unitCost: 65, leadTimeDays: 2, isAssetTracked: false, active: true, notes: 'Standard I2C & button pull-up resistors.' },
    { code: 'PAS-003', name: '5mm Diffused LEDs 5-Color Assortment (100 pcs)', kind: 'consumable', category: 'PAS', subcategory: 'LEDs', unit: 'pack', zone: 'ZONE-E', bin: 'BIN-03', minStock: 6, maxStock: 30, reorderQty: 15, supplier: 'Sharvi Electronics', unitCost: 130, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Red, Green, Blue, Yellow, White diffused indicators.' },
    { code: 'PAS-004', name: 'Electrolytic Capacitors Assortment Box 120 pcs', kind: 'consumable', category: 'PAS', subcategory: 'Capacitors', unit: 'box', zone: 'ZONE-E', bin: 'BIN-04', minStock: 3, maxStock: 12, reorderQty: 5, supplier: 'Amazon Business', unitCost: 340, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Filter capacitors 1uF to 1000uF.' },

    // FST
    { code: 'FST-001', name: 'M3 Stainless Steel 304 Bolt & Nut Set 300 pcs', kind: 'consumable', category: 'FST', subcategory: 'Screws & Bolts', unit: 'box', zone: 'ZONE-H', bin: 'BIN-01', minStock: 6, maxStock: 20, reorderQty: 8, supplier: 'Amazon Business', unitCost: 480, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Socket button head screws 6mm to 20mm + nylon locknuts.' },
    { code: 'FST-002', name: 'M4 Socket Head Cap Screws & Nuts Kit 200 pcs', kind: 'consumable', category: 'FST', subcategory: 'Screws & Bolts', unit: 'box', zone: 'ZONE-H', bin: 'BIN-02', minStock: 4, maxStock: 16, reorderQty: 6, supplier: 'Amazon Business', unitCost: 520, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Heavy robotics frame mounting fasteners.' },
    { code: 'FST-003', name: 'M3 Brass Hex PCB Standoffs Spacer Kit 120 pcs', kind: 'consumable', category: 'FST', subcategory: 'Standoffs', unit: 'box', zone: 'ZONE-H', bin: 'BIN-03', minStock: 4, maxStock: 15, reorderQty: 6, supplier: 'Robu.in', unitCost: 390, leadTimeDays: 4, isAssetTracked: false, active: true, notes: 'Male-female and female-female circuit board standoffs.' },
    { code: 'FST-004', name: 'Nylon Self-Locking Cable Ties 150mm (100 pcs pack)', kind: 'consumable', category: 'FST', subcategory: 'Cable Ties', unit: 'pack', zone: 'ZONE-H', bin: 'BIN-04', minStock: 8, maxStock: 40, reorderQty: 20, supplier: 'Sharvi Electronics', unitCost: 85, leadTimeDays: 2, isAssetTracked: false, active: true, notes: 'Wire harness bundling and robot chassis wire management.' },

    // SLD
    { code: 'SLD-001', name: 'High Purity Lead-Free Solder Wire 0.8mm (100g spool)', kind: 'consumable', category: 'SLD', subcategory: 'Solder Wire', unit: 'roll', zone: 'ZONE-G', bin: 'BIN-06', minStock: 6, maxStock: 25, reorderQty: 10, supplier: 'Robu.in', unitCost: 490, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Sn99.3 Cu0.7 rosin-core lab compliant solder.' },
    { code: 'SLD-002', name: 'No-Clean Rosin Soldering Flux Paste 50g Tub', kind: 'consumable', category: 'SLD', subcategory: 'Flux', unit: 'tub', zone: 'ZONE-G', bin: 'BIN-07', minStock: 4, maxStock: 18, reorderQty: 8, supplier: 'Robocraze', unitCost: 160, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Smooth wetting agent for delicate SMD rework.' },
    { code: 'SLD-003', name: 'Copper Desoldering Braid Wick 2.0mm 1.5m', kind: 'consumable', category: 'SLD', subcategory: 'Desoldering', unit: 'pcs', zone: 'ZONE-G', bin: 'BIN-08', minStock: 5, maxStock: 25, reorderQty: 10, supplier: 'Sharvi Electronics', unitCost: 110, leadTimeDays: 2, isAssetTracked: false, active: true, notes: 'Fast absorption solder wick for desoldering components.' },

    // FIL
    { code: 'FIL-001', name: '1.75mm PLA+ 3D Printer Filament 1kg (True Black)', kind: 'consumable', category: 'FIL', subcategory: 'PLA', unit: 'spool', zone: 'ZONE-H', bin: 'BIN-10', minStock: 5, maxStock: 20, reorderQty: 8, supplier: 'Amazon Business', unitCost: 1250, leadTimeDays: 4, isAssetTracked: false, active: true, notes: 'High toughness rapid prototyping filament for lab 3D printers.' },
    { code: 'FIL-002', name: '1.75mm PLA+ 3D Printer Filament 1kg (Pure White)', kind: 'consumable', category: 'FIL', subcategory: 'PLA', unit: 'spool', zone: 'ZONE-H', bin: 'BIN-11', minStock: 4, maxStock: 16, reorderQty: 6, supplier: 'Amazon Business', unitCost: 1250, leadTimeDays: 4, isAssetTracked: false, active: true, notes: 'Architectural enclosure models and device skins.' },
    { code: 'FIL-003', name: '1.75mm PETG Engineering Filament 1kg (Cobalt Blue)', kind: 'consumable', category: 'FIL', subcategory: 'PETG', unit: 'spool', zone: 'ZONE-H', bin: 'BIN-12', minStock: 3, maxStock: 10, reorderQty: 4, supplier: 'Robu.in', unitCost: 1550, leadTimeDays: 5, isAssetTracked: false, active: true, keepExempt: false, notes: 'Impact and chemical resistant mechanical parts. Dead stock.' },

    // ADH
    { code: 'ADH-001', name: 'Hot Melt Glue Sticks 11mm x 200mm (25 pcs pack)', kind: 'consumable', category: 'ADH', subcategory: 'Hot Glue', unit: 'pack', zone: 'ZONE-H', bin: 'BIN-15', minStock: 6, maxStock: 30, reorderQty: 12, supplier: 'Amazon Business', unitCost: 190, leadTimeDays: 2, isAssetTracked: false, active: true, notes: 'Rapid mechanical fixturing and wire strain relief.' },
    { code: 'ADH-002', name: 'High-Temperature Kapton Polyimide Tape 20mm', kind: 'consumable', category: 'ADH', subcategory: 'Specialty Tape', unit: 'roll', zone: 'ZONE-H', bin: 'BIN-16', minStock: 4, maxStock: 15, reorderQty: 5, supplier: 'Robu.in', unitCost: 260, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'Thermal insulation for 3D printer beds and lithium packs.' },

    // SAF
    { code: 'SAF-001', name: 'Nitrile Heavy-Duty Powder-Free Gloves (Box of 100)', kind: 'consumable', category: 'SAF', subcategory: 'Gloves', unit: 'box', zone: 'ZONE-H', bin: 'BIN-20', minStock: 4, maxStock: 16, reorderQty: 6, supplier: 'Amazon Business', unitCost: 590, leadTimeDays: 2, isAssetTracked: false, active: true, notes: 'Chemical and flux protection for makerspace benches.' },
    { code: 'SAF-002', name: 'High Purity Isopropyl Alcohol (IPA 99.9%) 1 Litre', kind: 'consumable', category: 'SAF', subcategory: 'Solvents', unit: 'bottle', zone: 'ZONE-H', bin: 'BIN-21', minStock: 3, maxStock: 12, reorderQty: 4, supplier: 'Amazon Business', unitCost: 380, leadTimeDays: 3, isAssetTracked: false, active: true, notes: 'PCB flux residue wash and print bed cleaning solution.' },
  ];

  // 1 Open Purchase Order & 1 Completed Purchase Order
  const purchaseOrders = [
    {
      id: 'PO-0001',
      poNumber: 'PO-2026-089',
      createdAt: daysAgo(5),
      expectedDelivery: daysFromNow(2),
      supplier: 'Robu.in',
      status: 'OPEN',
      items: [
        { itemCode: 'MOT-004', itemName: 'NEMA 17 Stepper Motor 1.5A 42BYGH48', qty: 10, unitCost: 850 },
        { itemCode: 'BAT-002', itemName: 'LiPo Battery Pack 3.7V 1200mAh 25C with JST', qty: 15, unitCost: 450 },
      ],
      totalCost: 15250,
      notes: 'Urgent replenishment for Capstone Robotics cohort.'
    },
    {
      id: 'PO-0002',
      poNumber: 'PO-2026-081',
      createdAt: daysAgo(28),
      expectedDelivery: daysAgo(21),
      supplier: 'Amazon Business',
      status: 'RECEIVED',
      items: [
        { itemCode: 'TLS-001', itemName: 'Fluke 101 Pocket Digital Multimeter', qty: 4, unitCost: 3450 },
        { itemCode: 'FST-001', itemName: 'M3 Stainless Steel 304 Bolt & Nut Set 300 pcs', qty: 10, unitCost: 480 },
      ],
      totalCost: 18600,
      notes: 'Semester batch equipment upgrade.'
    }
  ];

  // 3 Faulty Equipment Records
  const faulty = [
    {
      id: 'FLT-0001',
      itemCode: 'TLS-001',
      itemName: 'Fluke 101 Pocket Digital Multimeter',
      assetTag: 'TLS-001-A02',
      qty: 1,
      reason: 'Blown internal 10A current measurement fuse during motor surge testing',
      reportedBy: 'Aarav Sharma (STU-001)',
      date: daysAgo(6),
      status: 'Awaiting repair',
      repairNotes: 'Replacement fast-blow 10A 600V ceramic fuse on order.'
    },
    {
      id: 'FLT-0002',
      itemCode: 'MCU-005',
      itemName: 'Raspberry Pi 4 Model B (4GB RAM)',
      assetTag: 'MCU-005-A01',
      qty: 1,
      reason: 'Micro-HDMI port 0 pins bent and shorted',
      reportedBy: 'Rohan Verma (STU-003)',
      date: daysAgo(12),
      status: 'Under maintenance',
      repairNotes: 'Port 1 still functional; testing headless VNC server config.'
    },
    {
      id: 'FLT-0003',
      itemCode: 'MOT-002',
      itemName: 'MG996R Metal Gear High Torque Servo',
      qty: 1,
      reason: 'Continuous jittering and stripped brass intermediate gear',
      reportedBy: 'Vikramaditya Rao (STU-005)',
      date: daysAgo(18),
      status: 'Beyond repair',
      repairNotes: 'Motor driver IC burned out. Marked for component salvage.'
    }
  ];

  // Allotments: 9 Active/Overdue open allotments + 3 Returned
  const allotments = [
    {
      id: 'ALT-0001',
      studentId: 'STU-001',
      studentName: 'Aarav Sharma',
      studentRollNo: 'MU-TBM-2401',
      programBatch: 'PGP TBM Co2025',
      projectName: 'Autonomous Agritech Drone Payload',
      itemCode: 'MCU-003',
      itemName: 'ESP32 NodeMCU Wi-Fi + Bluetooth DevKit',
      qtyIssued: 3,
      qtyReturned: 0,
      qtyPending: 3,
      issueDate: daysAgo(12),
      dueDate: daysAgo(5), // OVERDUE
      issuedBy: 'Lab Technician (Prof. Malhotra)',
      status: 'OVERDUE',
      notes: 'Telemetry transmitter prototyping.'
    },
    {
      id: 'ALT-0002',
      studentId: 'STU-001',
      studentName: 'Aarav Sharma',
      studentRollNo: 'MU-TBM-2401',
      programBatch: 'PGP TBM Co2025',
      projectName: 'Autonomous Agritech Drone Payload',
      itemCode: 'SEN-003',
      itemName: 'MPU6050 3-Axis Gyroscope & Accelerometer',
      qtyIssued: 2,
      qtyReturned: 0,
      qtyPending: 2,
      issueDate: daysAgo(12),
      dueDate: daysAgo(5), // OVERDUE
      issuedBy: 'Lab Technician (Prof. Malhotra)',
      status: 'OVERDUE',
      notes: 'Flight stabilization testing.'
    },
    {
      id: 'ALT-0003',
      studentId: 'STU-002',
      studentName: 'Ananya Iyer',
      studentRollNo: 'MU-TBM-2414',
      programBatch: 'PGP TBM Co2025',
      projectName: 'Smart Waste Bin Fill Level Monitor',
      itemCode: 'SEN-001',
      itemName: 'HC-SR04 Ultrasonic Distance Sensor',
      qtyIssued: 4,
      qtyReturned: 2, // Partial return
      qtyPending: 2,
      issueDate: daysAgo(5),
      dueDate: daysFromNow(2), // Active
      issuedBy: 'Student Lab Associate',
      status: 'ACTIVE',
      lastCondition: 'Good',
      notes: '2 units returned in working order on Day 3.'
    },
    {
      id: 'ALT-0004',
      studentId: 'STU-003',
      studentName: 'Rohan Verma',
      studentRollNo: 'MU-TBM-2428',
      programBatch: 'PGP TBM Co2025',
      projectName: 'Smart Energy Submetering Box',
      itemCode: 'MCU-005',
      itemName: 'Raspberry Pi 4 Model B (4GB RAM)',
      qtyIssued: 1,
      qtyReturned: 0,
      qtyPending: 1,
      issueDate: daysAgo(15),
      dueDate: daysAgo(1), // OVERDUE
      issuedBy: 'Lab Lead',
      status: 'OVERDUE',
      notes: 'Gateway hub running Docker containers.'
    },
    {
      id: 'ALT-0005',
      studentId: 'STU-003',
      studentName: 'Rohan Verma',
      studentRollNo: 'MU-TBM-2428',
      programBatch: 'PGP TBM Co2025',
      projectName: 'Smart Energy Submetering Box',
      itemCode: 'DSP-001',
      itemName: '0.96 inch I2C OLED Display',
      qtyIssued: 2,
      qtyReturned: 0,
      qtyPending: 2,
      issueDate: daysAgo(6),
      dueDate: daysFromNow(1), // Due soon
      issuedBy: 'Student Lab Associate',
      status: 'ACTIVE',
      notes: 'Local readings display.'
    },
    {
      id: 'ALT-0006',
      studentId: 'STU-004',
      studentName: 'Sneha Patel',
      studentRollNo: 'MU-TBM-2435',
      programBatch: 'PGP TBM Co2025',
      projectName: 'Automated Pet Feeder with Weight Cell',
      itemCode: 'MOT-001',
      itemName: 'TowerPro SG90 9g Micro Servo 180°',
      qtyIssued: 3,
      qtyReturned: 0,
      qtyPending: 3,
      issueDate: daysAgo(4),
      dueDate: daysFromNow(3),
      issuedBy: 'Lab Technician',
      status: 'ACTIVE',
      notes: 'Flap release mechanism.'
    },
    {
      id: 'ALT-0007',
      studentId: 'STU-005',
      studentName: 'Vikramaditya Rao',
      studentRollNo: 'MU-TBM-2442',
      programBatch: 'PGP TBM Co2025',
      projectName: 'Mini CNC Laser Engraver',
      itemCode: 'MOT-005',
      itemName: 'A4988 Stepper Motor Driver with Heat Sink',
      qtyIssued: 4,
      qtyReturned: 1, // partial return
      qtyPending: 3,
      issueDate: daysAgo(8),
      dueDate: daysFromNow(6),
      issuedBy: 'Student Lab Associate',
      status: 'ACTIVE',
      lastCondition: 'Good',
      notes: '1 extra driver returned after dual-axis test.'
    },
    {
      id: 'ALT-0008',
      studentId: 'STU-006',
      studentName: 'Meera Nambiar',
      studentRollNo: 'MU-TBM-2451',
      programBatch: 'PGP TBM Co2025',
      projectName: 'Wearable Posture Feedback Device',
      itemCode: 'MCU-006',
      itemName: 'Raspberry Pi Pico RP2040 Dual Core',
      qtyIssued: 2,
      qtyReturned: 0,
      qtyPending: 2,
      issueDate: daysAgo(3),
      dueDate: daysFromNow(4),
      issuedBy: 'Lab Lead',
      status: 'ACTIVE',
      notes: 'MicroPython development.'
    },
    {
      id: 'ALT-0009',
      studentId: 'STU-007',
      studentName: 'Kabir Malhotra',
      studentRollNo: 'MU-RISE-2403',
      programBatch: 'PGP Rise Co2025',
      projectName: 'Lab Bench Diagnostics Tooling',
      itemCode: 'TLS-001',
      itemName: 'Fluke 101 Pocket Digital Multimeter',
      qtyIssued: 1,
      qtyReturned: 0,
      qtyPending: 1,
      issueDate: daysAgo(2),
      dueDate: daysFromNow(5),
      issuedBy: 'Lab Lead',
      status: 'ACTIVE',
      notes: 'Issued TLS-001-A01 for weekend testing.'
    },
    // Historical completed returns
    {
      id: 'ALT-0010',
      studentId: 'STU-008',
      studentName: 'Pooja Deshmukh',
      studentRollNo: 'MU-RISE-2411',
      programBatch: 'PGP Rise Co2025',
      projectName: 'Ambient Air Quality Beacon',
      itemCode: 'SEN-002',
      itemName: 'DHT22 / AM2302 High Accuracy Temp & Humidity',
      qtyIssued: 2,
      qtyReturned: 2,
      qtyPending: 0,
      issueDate: daysAgo(20),
      dueDate: daysAgo(13),
      returnedDate: daysAgo(14),
      issuedBy: 'Lab Technician',
      status: 'RETURNED',
      lastCondition: 'Good',
      notes: 'Returned cleanly with headers intact.'
    },
    {
      id: 'ALT-0011',
      studentId: 'STU-009',
      studentName: 'Ishaan Gupta',
      studentRollNo: 'MU-UG-2409',
      programBatch: 'UG Tech & Bus Co2027',
      projectName: 'Line Follower Robot Starter Kit',
      itemCode: 'MOT-001',
      itemName: 'TowerPro SG90 9g Micro Servo 180°',
      qtyIssued: 2,
      qtyReturned: 2,
      qtyPending: 0,
      issueDate: daysAgo(25),
      dueDate: daysAgo(18),
      returnedDate: daysAgo(19),
      issuedBy: 'Student Lab Associate',
      status: 'RETURNED',
      lastCondition: 'Good',
      notes: 'Returned in good condition.'
    }
  ];

  // 30+ Days Transaction Ledger
  // Must satisfy exact acceptance criteria:
  // - MCU-001 starts with exactly 15 available in stock
  // - 6-8 items below min
  // - 2 out of stock (MOT-004, PWR-001)
  // - 4-5 dead-stock items (>90 days idle)
  // - 3 faulty items
  let trIndex = 1;
  const nextTrId = () => `TR-${String(trIndex++).padStart(4, '0')}`;

  const ledger = [
    // --- 1. BASELINE RECEIVES (Initial Stocking ~30-45 days ago) ---
    // MCU-001: Exactly 15 units received so that current available = 15!
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'MCU-001', type: 'RECEIVE', qty: 15, effect: { available: 15, issued: 0, damaged: 0, total: 15 }, actor: 'Lab Lead', note: 'Semester baseline batch procurement' },

    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'MCU-002', type: 'RECEIVE', qty: 25, effect: { available: 25, issued: 0, damaged: 0, total: 25 }, actor: 'Lab Lead', note: 'Bulk stocking' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'MCU-003', type: 'RECEIVE', qty: 30, effect: { available: 30, issued: 0, damaged: 0, total: 30 }, actor: 'Lab Lead', note: 'Bulk stocking' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'MCU-004', type: 'RECEIVE', qty: 18, effect: { available: 18, issued: 0, damaged: 0, total: 18 }, actor: 'Lab Lead', note: 'Bulk stocking' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'MCU-005', type: 'RECEIVE', qty: 6, effect: { available: 6, issued: 0, damaged: 0, total: 6 }, actor: 'Lab Lead', note: 'Asset units A01-A06' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'MCU-006', type: 'RECEIVE', qty: 16, effect: { available: 16, issued: 0, damaged: 0, total: 16 }, actor: 'Lab Lead', note: 'Pico kit stocking' },

    // DEAD STOCK ITEM 1: STM32 Blue Pill received 105 days ago, NO transactions since!
    { id: nextTrId(), timestamp: daysAgo(105), itemCode: 'MCU-007', type: 'RECEIVE', qty: 12, effect: { available: 12, issued: 0, damaged: 0, total: 12 }, actor: 'Prof. Malhotra', note: 'Initial embedded lab batch' },

    // Sensors
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'SEN-001', type: 'RECEIVE', qty: 25, effect: { available: 25, issued: 0, damaged: 0, total: 25 }, actor: 'Lab Lead', note: 'Ultrasonic stock' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'SEN-002', type: 'RECEIVE', qty: 14, effect: { available: 14, issued: 0, damaged: 0, total: 14 }, actor: 'Lab Lead', note: 'DHT22 stock' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'SEN-003', type: 'RECEIVE', qty: 18, effect: { available: 18, issued: 0, damaged: 0, total: 18 }, actor: 'Lab Lead', note: 'IMU stock' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'SEN-004', type: 'RECEIVE', qty: 30, effect: { available: 30, issued: 0, damaged: 0, total: 30 }, actor: 'Lab Lead', note: 'IR sensors' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'SEN-005', type: 'RECEIVE', qty: 10, effect: { available: 10, issued: 0, damaged: 0, total: 10 }, actor: 'Lab Lead', note: 'Gas sensors' },

    // DEAD STOCK ITEM 2: VL53L0X Laser Distance received 120 days ago
    { id: nextTrId(), timestamp: daysAgo(120), itemCode: 'SEN-006', type: 'RECEIVE', qty: 8, effect: { available: 8, issued: 0, damaged: 0, total: 8 }, actor: 'Prof. Malhotra', note: 'ToF precision sensors' },

    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'SEN-007', type: 'RECEIVE', qty: 15, effect: { available: 15, issued: 0, damaged: 0, total: 15 }, actor: 'Lab Lead', note: 'PIR sensors' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'SEN-008', type: 'RECEIVE', qty: 12, effect: { available: 12, issued: 0, damaged: 0, total: 12 }, actor: 'Lab Lead', note: 'Soil probes' },

    // Motors
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'MOT-001', type: 'RECEIVE', qty: 40, effect: { available: 40, issued: 0, damaged: 0, total: 40 }, actor: 'Lab Lead', note: 'SG90 bulk' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'MOT-002', type: 'RECEIVE', qty: 15, effect: { available: 15, issued: 0, damaged: 0, total: 15 }, actor: 'Lab Lead', note: 'MG996R bulk' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'MOT-003', type: 'RECEIVE', qty: 18, effect: { available: 18, issued: 0, damaged: 0, total: 18 }, actor: 'Lab Lead', note: 'N20 geared' },

    // OUT OF STOCK ITEM 1: MOT-004 Stepper Motors (Received 4, issued 4 or consumed)
    { id: nextTrId(), timestamp: daysAgo(30), itemCode: 'MOT-004', type: 'RECEIVE', qty: 4, effect: { available: 4, issued: 0, damaged: 0, total: 4 }, actor: 'Lab Lead', note: 'Initial test batch' },
    { id: nextTrId(), timestamp: daysAgo(10), itemCode: 'MOT-004', type: 'ISSUE', qty: 4, effect: { available: -4, issued: 4, damaged: 0, total: 0 }, actor: 'Lab Tech', note: 'Full batch issued to Capstone CNC project' },

    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'MOT-005', type: 'RECEIVE', qty: 20, effect: { available: 20, issued: 0, damaged: 0, total: 20 }, actor: 'Lab Lead', note: 'A4988 drivers' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'MOT-006', type: 'RECEIVE', qty: 18, effect: { available: 18, issued: 0, damaged: 0, total: 18 }, actor: 'Lab Lead', note: 'L298N drivers' },

    // Batteries & Power
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'BAT-001', type: 'RECEIVE', qty: 32, effect: { available: 32, issued: 0, damaged: 0, total: 32 }, actor: 'Lab Lead', note: '18650 cells' },

    // ITEM BELOW MIN 1: BAT-002 (LiPo 1200mAh: min is 8, current available will be 4)
    { id: nextTrId(), timestamp: daysAgo(30), itemCode: 'BAT-002', type: 'RECEIVE', qty: 12, effect: { available: 12, issued: 0, damaged: 0, total: 12 }, actor: 'Lab Lead', note: 'LiPo cells' },
    { id: nextTrId(), timestamp: daysAgo(14), itemCode: 'BAT-002', type: 'ISSUE', qty: 8, effect: { available: -8, issued: 8, damaged: 0, total: 0 }, actor: 'Lab Lead', note: 'Issued for Drone club workshop' },

    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'BAT-003', type: 'RECEIVE', qty: 30, effect: { available: 30, issued: 0, damaged: 0, total: 30 }, actor: 'Lab Lead', note: 'TP4056 modules' },

    // OUT OF STOCK ITEM 2: PWR-001 12V 5A SMPS (Received 3, damaged/written off or issued)
    { id: nextTrId(), timestamp: daysAgo(30), itemCode: 'PWR-001', type: 'RECEIVE', qty: 3, effect: { available: 3, issued: 0, damaged: 0, total: 3 }, actor: 'Lab Lead', note: 'Bench supplies' },
    { id: nextTrId(), timestamp: daysAgo(12), itemCode: 'PWR-001', type: 'ISSUE', qty: 3, effect: { available: -3, issued: 3, damaged: 0, total: 0 }, actor: 'Lab Tech', note: 'Dedicated to 3D printer bench' },

    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'PWR-002', type: 'RECEIVE', qty: 22, effect: { available: 22, issued: 0, damaged: 0, total: 22 }, actor: 'Lab Lead', note: 'Buck regulators' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'PWR-003', type: 'RECEIVE', qty: 16, effect: { available: 16, issued: 0, damaged: 0, total: 16 }, actor: 'Lab Lead', note: 'Boost regulators' },

    // Displays
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'DSP-001', type: 'RECEIVE', qty: 20, effect: { available: 20, issued: 0, damaged: 0, total: 20 }, actor: 'Lab Lead', note: 'OLED displays' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'DSP-002', type: 'RECEIVE', qty: 18, effect: { available: 18, issued: 0, damaged: 0, total: 18 }, actor: 'Lab Lead', note: 'LCD 16x2' },

    // Modules
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'MOD-001', type: 'RECEIVE', qty: 18, effect: { available: 18, issued: 0, damaged: 0, total: 18 }, actor: 'Lab Lead', note: 'Relay boards' },

    // DEAD STOCK ITEM 3: RC522 RFID received 110 days ago
    { id: nextTrId(), timestamp: daysAgo(110), itemCode: 'MOD-002', type: 'RECEIVE', qty: 14, effect: { available: 14, issued: 0, damaged: 0, total: 14 }, actor: 'Prof. Malhotra', note: 'Access control trial' },

    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'MOD-003', type: 'RECEIVE', qty: 14, effect: { available: 14, issued: 0, damaged: 0, total: 14 }, actor: 'Lab Lead', note: 'Bluetooth modules' },

    // Tools
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'TLS-001', type: 'RECEIVE', qty: 4, effect: { available: 4, issued: 0, damaged: 0, total: 4 }, actor: 'Lab Lead', note: 'Fluke multimeters' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'TLS-002', type: 'RECEIVE', qty: 3, effect: { available: 3, issued: 0, damaged: 0, total: 3 }, actor: 'Lab Lead', note: 'Soldering stations' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'TLS-003', type: 'RECEIVE', qty: 2, effect: { available: 2, issued: 0, damaged: 0, total: 2 }, actor: 'Lab Lead', note: 'Rigol oscilloscopes' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'TLS-004', type: 'RECEIVE', qty: 10, effect: { available: 10, issued: 0, damaged: 0, total: 10 }, actor: 'Lab Lead', note: 'Wire strippers' },

    // Consumables Base Receives
    // ITEM BELOW MIN 2: WIR-001 (min 12, received 20, consumed 11 -> available 9)
    { id: nextTrId(), timestamp: daysAgo(30), itemCode: 'WIR-001', type: 'RECEIVE', qty: 20, effect: { available: 20, issued: 0, damaged: 0, total: 20 }, actor: 'Lab Lead', note: 'Jumper M-M stocking' },

    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'WIR-002', type: 'RECEIVE', qty: 35, effect: { available: 35, issued: 0, damaged: 0, total: 35 }, actor: 'Lab Lead', note: 'Jumper M-F stocking' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'WIR-003', type: 'RECEIVE', qty: 28, effect: { available: 28, issued: 0, damaged: 0, total: 28 }, actor: 'Lab Lead', note: 'Jumper F-F stocking' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'WIR-004', type: 'RECEIVE', qty: 10, effect: { available: 10, issued: 0, damaged: 0, total: 10 }, actor: 'Lab Lead', note: 'Hookup wire spools' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'WIR-005', type: 'RECEIVE', qty: 10, effect: { available: 10, issued: 0, damaged: 0, total: 10 }, actor: 'Lab Lead', note: 'Heat shrink boxes' },

    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'PAS-001', type: 'RECEIVE', qty: 20, effect: { available: 20, issued: 0, damaged: 0, total: 20 }, actor: 'Lab Lead', note: '220 ohm resistors' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'PAS-002', type: 'RECEIVE', qty: 20, effect: { available: 20, issued: 0, damaged: 0, total: 20 }, actor: 'Lab Lead', note: '10k ohm resistors' },

    // ITEM BELOW MIN 3: PAS-003 LEDs (min 6, received 10, consumed 5 -> available 5)
    { id: nextTrId(), timestamp: daysAgo(30), itemCode: 'PAS-003', type: 'RECEIVE', qty: 10, effect: { available: 10, issued: 0, damaged: 0, total: 10 }, actor: 'Lab Lead', note: 'LED packs' },

    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'PAS-004', type: 'RECEIVE', qty: 8, effect: { available: 8, issued: 0, damaged: 0, total: 8 }, actor: 'Lab Lead', note: 'Capacitor kits' },

    // ITEM BELOW MIN 4: FST-001 M3 Hardware (min 6, received 10, consumed 5 -> available 5)
    { id: nextTrId(), timestamp: daysAgo(30), itemCode: 'FST-001', type: 'RECEIVE', qty: 10, effect: { available: 10, issued: 0, damaged: 0, total: 10 }, actor: 'Lab Lead', note: 'M3 kits' },

    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'FST-002', type: 'RECEIVE', qty: 12, effect: { available: 12, issued: 0, damaged: 0, total: 12 }, actor: 'Lab Lead', note: 'M4 kits' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'FST-003', type: 'RECEIVE', qty: 10, effect: { available: 10, issued: 0, damaged: 0, total: 10 }, actor: 'Lab Lead', note: 'Brass standoffs' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'FST-004', type: 'RECEIVE', qty: 25, effect: { available: 25, issued: 0, damaged: 0, total: 25 }, actor: 'Lab Lead', note: 'Cable ties' },

    // ITEM BELOW MIN 5: SLD-001 Solder Wire (min 6, received 8, consumed 4 -> available 4)
    { id: nextTrId(), timestamp: daysAgo(30), itemCode: 'SLD-001', type: 'RECEIVE', qty: 8, effect: { available: 8, issued: 0, damaged: 0, total: 8 }, actor: 'Lab Lead', note: 'Solder spools' },

    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'SLD-002', type: 'RECEIVE', qty: 12, effect: { available: 12, issued: 0, damaged: 0, total: 12 }, actor: 'Lab Lead', note: 'Flux tubs' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'SLD-003', type: 'RECEIVE', qty: 15, effect: { available: 15, issued: 0, damaged: 0, total: 15 }, actor: 'Lab Lead', note: 'Desolder wick' },

    // ITEM BELOW MIN 6: FIL-001 Black PLA (min 5, received 8, consumed 5 -> available 3)
    { id: nextTrId(), timestamp: daysAgo(30), itemCode: 'FIL-001', type: 'RECEIVE', qty: 8, effect: { available: 8, issued: 0, damaged: 0, total: 8 }, actor: 'Lab Lead', note: 'Black PLA spools' },

    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'FIL-002', type: 'RECEIVE', qty: 10, effect: { available: 10, issued: 0, damaged: 0, total: 10 }, actor: 'Lab Lead', note: 'White PLA spools' },

    // DEAD STOCK ITEM 4: FIL-003 Blue PETG received 130 days ago
    { id: nextTrId(), timestamp: daysAgo(130), itemCode: 'FIL-003', type: 'RECEIVE', qty: 7, effect: { available: 7, issued: 0, damaged: 0, total: 7 }, actor: 'Prof. Malhotra', note: 'PETG spools special project' },

    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'ADH-001', type: 'RECEIVE', qty: 18, effect: { available: 18, issued: 0, damaged: 0, total: 18 }, actor: 'Lab Lead', note: 'Hot glue sticks' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'ADH-002', type: 'RECEIVE', qty: 10, effect: { available: 10, issued: 0, damaged: 0, total: 10 }, actor: 'Lab Lead', note: 'Kapton tape' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'SAF-001', type: 'RECEIVE', qty: 12, effect: { available: 12, issued: 0, damaged: 0, total: 12 }, actor: 'Lab Lead', note: 'Nitrile gloves' },
    { id: nextTrId(), timestamp: daysAgo(35), itemCode: 'SAF-002', type: 'RECEIVE', qty: 8, effect: { available: 8, issued: 0, damaged: 0, total: 8 }, actor: 'Lab Lead', note: 'IPA bottles' },

    // --- 2. CONSUMPTION LEDGER ENTRIES (Past 30 Days) ---
    // WIR-001: 11 packs consumed over time
    { id: nextTrId(), timestamp: daysAgo(25), itemCode: 'WIR-001', type: 'CONSUME', qty: 3, effect: { available: -3, issued: 0, damaged: 0, total: -3 }, actor: 'Aarav Sharma', note: 'Venture Studio Hackathon' },
    { id: nextTrId(), timestamp: daysAgo(18), itemCode: 'WIR-001', type: 'CONSUME', qty: 4, effect: { available: -4, issued: 0, damaged: 0, total: -4 }, actor: 'Rohan Verma', note: 'Sensor array wiring' },
    { id: nextTrId(), timestamp: daysAgo(4), itemCode: 'WIR-001', type: 'CONSUME', qty: 4, effect: { available: -4, issued: 0, damaged: 0, total: -4 }, actor: 'Sneha Patel', note: 'Robotics lab build' },

    // PAS-003: 5 packs consumed
    { id: nextTrId(), timestamp: daysAgo(22), itemCode: 'PAS-003', type: 'CONSUME', qty: 2, effect: { available: -2, issued: 0, damaged: 0, total: -2 }, actor: 'Ananya Iyer', note: 'Status panel mockups' },
    { id: nextTrId(), timestamp: daysAgo(8), itemCode: 'PAS-003', type: 'CONSUME', qty: 3, effect: { available: -3, issued: 0, damaged: 0, total: -3 }, actor: 'Meera Nambiar', note: 'Wearable feedback LEDs' },

    // FST-001: 5 boxes consumed
    { id: nextTrId(), timestamp: daysAgo(20), itemCode: 'FST-001', type: 'CONSUME', qty: 2, effect: { available: -2, issued: 0, damaged: 0, total: -2 }, actor: 'Vikramaditya Rao', note: 'Laser cutter chassis assembly' },
    { id: nextTrId(), timestamp: daysAgo(5), itemCode: 'FST-001', type: 'CONSUME', qty: 3, effect: { available: -3, issued: 0, damaged: 0, total: -3 }, actor: 'Kabir Malhotra', note: 'Drone frame bolts' },

    // SLD-001: 4 rolls consumed
    { id: nextTrId(), timestamp: daysAgo(24), itemCode: 'SLD-001', type: 'CONSUME', qty: 2, effect: { available: -2, issued: 0, damaged: 0, total: -2 }, actor: 'Lab Associate', note: 'Weekend soldering workshop' },
    { id: nextTrId(), timestamp: daysAgo(11), itemCode: 'SLD-001', type: 'CONSUME', qty: 2, effect: { available: -2, issued: 0, damaged: 0, total: -2 }, actor: 'Rohan Verma', note: 'PCB assembly' },

    // FIL-001: 5 spools consumed
    { id: nextTrId(), timestamp: daysAgo(27), itemCode: 'FIL-001', type: 'CONSUME', qty: 2, effect: { available: -2, issued: 0, damaged: 0, total: -2 }, actor: 'Lab Lead', note: '3D print lab queue' },
    { id: nextTrId(), timestamp: daysAgo(14), itemCode: 'FIL-001', type: 'CONSUME', qty: 3, effect: { available: -3, issued: 0, damaged: 0, total: -3 }, actor: 'Aarav Sharma', note: 'Drone arms and prop guards' },

    // Other consumables usage
    { id: nextTrId(), timestamp: daysAgo(19), itemCode: 'PAS-001', type: 'CONSUME', qty: 4, effect: { available: -4, issued: 0, damaged: 0, total: -4 }, actor: 'Lab Tech', note: 'Class packs' },
    { id: nextTrId(), timestamp: daysAgo(16), itemCode: 'PAS-002', type: 'CONSUME', qty: 3, effect: { available: -3, issued: 0, damaged: 0, total: -3 }, actor: 'Lab Tech', note: 'Pull-up packs' },
    { id: nextTrId(), timestamp: daysAgo(7), itemCode: 'ADH-001', type: 'CONSUME', qty: 4, effect: { available: -4, issued: 0, damaged: 0, total: -4 }, actor: 'Lab Tech', note: 'Bench replenishment' },

    // --- 3. ALLOTMENT ISSUES & RETURNS IN LEDGER ---
    // ALT-0001 (MCU-003): Issue 3
    { id: nextTrId(), timestamp: daysAgo(12), itemCode: 'MCU-003', type: 'ISSUE', qty: 3, effect: { available: -3, issued: 3, damaged: 0, total: 0 }, refId: 'ALT-0001', actor: 'Prof. Malhotra', note: 'Issued to Aarav Sharma' },

    // ALT-0002 (SEN-003): Issue 2
    { id: nextTrId(), timestamp: daysAgo(12), itemCode: 'SEN-003', type: 'ISSUE', qty: 2, effect: { available: -2, issued: 2, damaged: 0, total: 0 }, refId: 'ALT-0002', actor: 'Prof. Malhotra', note: 'Issued to Aarav Sharma' },

    // ALT-0003 (SEN-001): Issue 4, then return 2 (good)
    { id: nextTrId(), timestamp: daysAgo(5), itemCode: 'SEN-001', type: 'ISSUE', qty: 4, effect: { available: -4, issued: 4, damaged: 0, total: 0 }, refId: 'ALT-0003', actor: 'Student Lab Associate', note: 'Issued to Ananya Iyer' },
    { id: nextTrId(), timestamp: daysAgo(2), itemCode: 'SEN-001', type: 'RETURN', qty: 2, effect: { available: 2, issued: -2, damaged: 0, total: 0 }, refId: 'ALT-0003', actor: 'Student Lab Associate', note: 'Partial return in Good condition' },

    // ALT-0004 (MCU-005): Issue 1
    { id: nextTrId(), timestamp: daysAgo(15), itemCode: 'MCU-005', type: 'ISSUE', qty: 1, effect: { available: -1, issued: 1, damaged: 0, total: 0 }, refId: 'ALT-0004', actor: 'Lab Lead', note: 'Issued to Rohan Verma' },

    // ALT-0005 (DSP-001): Issue 2
    { id: nextTrId(), timestamp: daysAgo(6), itemCode: 'DSP-001', type: 'ISSUE', qty: 2, effect: { available: -2, issued: 2, damaged: 0, total: 0 }, refId: 'ALT-0005', actor: 'Student Lab Associate', note: 'Issued to Rohan Verma' },

    // ALT-0006 (MOT-001): Issue 3
    { id: nextTrId(), timestamp: daysAgo(4), itemCode: 'MOT-001', type: 'ISSUE', qty: 3, effect: { available: -3, issued: 3, damaged: 0, total: 0 }, refId: 'ALT-0006', actor: 'Lab Technician', note: 'Issued to Sneha Patel' },

    // ALT-0007 (MOT-005): Issue 4, then return 1 (good)
    { id: nextTrId(), timestamp: daysAgo(8), itemCode: 'MOT-005', type: 'ISSUE', qty: 4, effect: { available: -4, issued: 4, damaged: 0, total: 0 }, refId: 'ALT-0007', actor: 'Student Lab Associate', note: 'Issued to Vikramaditya Rao' },
    { id: nextTrId(), timestamp: daysAgo(3), itemCode: 'MOT-005', type: 'RETURN', qty: 1, effect: { available: 1, issued: -1, damaged: 0, total: 0 }, refId: 'ALT-0007', actor: 'Student Lab Associate', note: 'Partial return in Good condition' },

    // ALT-0008 (MCU-006): Issue 2
    { id: nextTrId(), timestamp: daysAgo(3), itemCode: 'MCU-006', type: 'ISSUE', qty: 2, effect: { available: -2, issued: 2, damaged: 0, total: 0 }, refId: 'ALT-0008', actor: 'Lab Lead', note: 'Issued to Meera Nambiar' },

    // ALT-0009 (TLS-001): Issue 1
    { id: nextTrId(), timestamp: daysAgo(2), itemCode: 'TLS-001', type: 'ISSUE', qty: 1, effect: { available: -1, issued: 1, damaged: 0, total: 0 }, refId: 'ALT-0009', actor: 'Lab Lead', note: 'Issued to Kabir Malhotra (Unit A01)' },

    // Completed Historical Returns
    // ALT-0010 (SEN-002): Issue 2, Return 2
    { id: nextTrId(), timestamp: daysAgo(20), itemCode: 'SEN-002', type: 'ISSUE', qty: 2, effect: { available: -2, issued: 2, damaged: 0, total: 0 }, refId: 'ALT-0010', actor: 'Lab Technician', note: 'Issued to Pooja Deshmukh' },
    { id: nextTrId(), timestamp: daysAgo(14), itemCode: 'SEN-002', type: 'RETURN', qty: 2, effect: { available: 2, issued: -2, damaged: 0, total: 0 }, refId: 'ALT-0010', actor: 'Lab Technician', note: 'Full return in Good condition' },

    // ALT-0011 (MOT-001): Issue 2, Return 2
    { id: nextTrId(), timestamp: daysAgo(25), itemCode: 'MOT-001', type: 'ISSUE', qty: 2, effect: { available: -2, issued: 2, damaged: 0, total: 0 }, refId: 'ALT-0011', actor: 'Student Lab Associate', note: 'Issued to Ishaan Gupta' },
    { id: nextTrId(), timestamp: daysAgo(19), itemCode: 'MOT-001', type: 'RETURN', qty: 2, effect: { available: 2, issued: -2, damaged: 0, total: 0 }, refId: 'ALT-0011', actor: 'Student Lab Associate', note: 'Full return in Good condition' },

    // --- 4. FAULTY & DAMAGE ENTRIES IN LEDGER ---
    // FLT-0001: TLS-001 Multimeter marked damaged
    { id: nextTrId(), timestamp: daysAgo(6), itemCode: 'TLS-001', type: 'DAMAGE', qty: 1, effect: { available: -1, issued: 0, damaged: 1, total: 0 }, refId: 'FLT-0001', actor: 'Lab Lead', note: 'Blown fuse during bench test (Unit A02)' },

    // FLT-0002: MCU-005 Raspberry Pi marked damaged
    { id: nextTrId(), timestamp: daysAgo(12), itemCode: 'MCU-005', type: 'DAMAGE', qty: 1, effect: { available: -1, issued: 0, damaged: 1, total: 0 }, refId: 'FLT-0002', actor: 'Lab Lead', note: 'Micro-HDMI port 0 pins shorted (Unit A01)' },

    // FLT-0003: MOT-002 Servo marked damaged
    { id: nextTrId(), timestamp: daysAgo(18), itemCode: 'MOT-002', type: 'DAMAGE', qty: 1, effect: { available: -1, issued: 0, damaged: 1, total: 0 }, refId: 'FLT-0003', actor: 'Lab Technician', note: 'Internal intermediate gears stripped' },
  ];

  return {
    students,
    items,
    allotments,
    faulty,
    purchaseOrders,
    ledger,
    settings: {
      labName: "Masters' Union Makers Lab",
      institutionName: "Masters' Union School of Business",
      deadStockDays: 90,
      lowStockMultiplier: 1.5,
      defaultLeadTimeDays: 7,
      defaultLoanPeriodDays: 7,
      currencySymbol: '₹',
      currencyLocale: 'en-IN'
    }
  };
}

// Generate files into /data directory
const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const seed = generateSeedData();

fs.writeFileSync(path.join(dataDir, 'students.json'), JSON.stringify(seed.students, null, 2));
fs.writeFileSync(path.join(dataDir, 'items.json'), JSON.stringify(seed.items, null, 2));
fs.writeFileSync(path.join(dataDir, 'allotments.json'), JSON.stringify(seed.allotments, null, 2));
fs.writeFileSync(path.join(dataDir, 'faulty.json'), JSON.stringify(seed.faulty, null, 2));
fs.writeFileSync(path.join(dataDir, 'purchase_orders.json'), JSON.stringify(seed.purchaseOrders, null, 2));
fs.writeFileSync(path.join(dataDir, 'ledger.json'), JSON.stringify(seed.ledger, null, 2));
fs.writeFileSync(path.join(dataDir, 'settings.json'), JSON.stringify(seed.settings, null, 2));

console.log('Seed JSON data generated successfully in /data');
