import { CategoryDef, ZoneDef, ItemKind } from '@/types';

export const COMPONENT_CATEGORIES: CategoryDef[] = [
  { code: 'MCU', name: 'Microcontrollers & Dev Boards', kind: 'component', description: 'Arduino, ESP32, Raspberry Pi, STM32' },
  { code: 'SEN', name: 'Sensors', kind: 'component', description: 'Ultrasonic, IMU, Temp/Humidity, Gas, IR' },
  { code: 'MOT', name: 'Motors & Actuators', kind: 'component', description: 'Servos, DC Geared, Steppers, Drivers' },
  { code: 'BAT', name: 'Batteries & Energy', kind: 'component', description: '18650 Cells, LiPo Packs, BMS, Chargers' },
  { code: 'PWR', name: 'Power Supplies', kind: 'component', description: 'Bench Supplies, SMPS, Buck/Boost Converters' },
  { code: 'DSP', name: 'Displays & Indicators', kind: 'component', description: 'OLEDs, LCD 16x2, TFT screens, 7-Segment' },
  { code: 'MOD', name: 'Electronic Modules', kind: 'component', description: 'Relays, Transceivers, Bluetooth, RFID' },
  { code: 'TLS', name: 'Tools & Instruments', kind: 'component', description: 'Multimeters, Soldering Stations, Oscilloscopes' },
];

export const CONSUMABLE_CATEGORIES: CategoryDef[] = [
  { code: 'WIR', name: 'Wires & Cables', kind: 'consumable', description: 'Jumper wires, Hookup wire, USB cables, Heat shrink' },
  { code: 'PAS', name: 'Passive Components', kind: 'consumable', description: 'Resistors, Capacitors, LEDs, Diodes' },
  { code: 'FST', name: 'Fasteners & Hardware', kind: 'consumable', description: 'M3/M4 Screws, Nuts, Standoffs, Washers' },
  { code: 'SLD', name: 'Solder & Flux', kind: 'consumable', description: 'Lead-free solder wire, Flux paste, Desoldering braid' },
  { code: 'FIL', name: '3D Print Filament', kind: 'consumable', description: 'PLA, PETG, TPU Spools 1.75mm' },
  { code: 'ADH', name: 'Adhesives & Tapes', kind: 'consumable', description: 'Hot glue sticks, Kapton tape, Double-sided foam' },
  { code: 'SAF', name: 'Cleaning & Safety', kind: 'consumable', description: 'Nitrile gloves, Safety goggles, IPA solvent' },
];

export const ALL_CATEGORIES: CategoryDef[] = [
  ...COMPONENT_CATEGORIES,
  ...CONSUMABLE_CATEGORIES,
];

export const ZONES: ZoneDef[] = [
  { code: 'ZONE-A', name: 'Microcontrollers & Dev Boards', color: '#6366f1', description: 'Bins A-01 to A-20 (Anti-static trays)' },
  { code: 'ZONE-B', name: 'Sensors & Modules', color: '#06b6d4', description: 'Bins B-01 to B-20 (Compartment boxes)' },
  { code: 'ZONE-C', name: 'Motors & Actuators', color: '#f59e0b', description: 'Bins C-01 to C-15 (Heavy component shelves)' },
  { code: 'ZONE-D', name: 'Batteries & Power', color: '#f43f5e', description: 'Bins D-01 to D-10 (Fire-safe storage cabinet)' },
  { code: 'ZONE-E', name: 'Passive Components', color: '#10b981', description: 'Bins E-01 to E-30 (Component drawers)' },
  { code: 'ZONE-F', name: 'Wires & Connectors', color: '#3b82f6', description: 'Bins F-01 to F-15 (Hanging reels & bins)' },
  { code: 'ZONE-G', name: 'Tools & Instruments', color: '#a855f7', description: 'Bins G-01 to G-12 (Lockable instrument rack)' },
  { code: 'ZONE-H', name: 'Mechanical Hardware', color: '#64748b', description: 'Bins H-01 to H-25 (Grid storage drawers)' },
];

export const ALL_ZONES: ZoneDef[] = ZONES;

export const ZONE_MAP: Record<string, ZoneDef> = Object.fromEntries([
  ...ZONES.map((z) => [z.code, z]),
  ...ZONES.map((z) => [z.code.replace('ZONE-', ''), z]),
]);

/**
 * Returns Zone definition by code
 */
export function getZone(zoneCode: string): ZoneDef {
  const match = ZONES.find((z) => z.code === zoneCode);
  if (match) return match;
  return {
    code: zoneCode,
    name: 'General Lab Storage',
    color: '#94a3b8',
    description: 'Unclassified location',
  };
}

/**
 * Formats full location string e.g. "ZONE-C / BIN-04"
 */
export function formatLocation(zone: string, bin: string): string {
  const cleanZone = zone.startsWith('ZONE-') ? zone : `ZONE-${zone}`;
  const cleanBin = bin.startsWith('BIN-') ? bin : `BIN-${bin}`;
  return `${cleanZone} / ${cleanBin}`;
}

/**
 * Returns Category definition by category code
 */
export function getCategory(catCode: string): CategoryDef | undefined {
  return ALL_CATEGORIES.find((c) => c.code === catCode);
}

/**
 * Generates next sequential item code for a category e.g. "MCU-001", "MCU-002"
 */
export function generateNextItemCode(categoryCode: string, existingCodes: string[]): string {
  const prefix = `${categoryCode}-`;
  const numbers = existingCodes
    .filter((code) => code.startsWith(prefix))
    .map((code) => {
      const numPart = code.replace(prefix, '');
      const parsed = parseInt(numPart, 10);
      return isNaN(parsed) ? 0 : parsed;
    });

  const maxNum = numbers.length > 0 ? Math.max(...numbers) : 0;
  const nextNum = maxNum + 1;
  return `${categoryCode}-${String(nextNum).padStart(3, '0')}`;
}

/**
 * Generates asset tag for high-value units e.g. "TLS-003-A01"
 */
export function generateAssetTag(itemCode: string, unitIndex: number): string {
  return `${itemCode}-A${String(unitIndex).padStart(2, '0')}`;
}
