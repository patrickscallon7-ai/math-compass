export type UnitCategoryId = 'length' | 'weight' | 'volume' | 'temperature' | 'time' | 'data';

export interface UnitDefinition {
  id: string;
  label: string;
  symbol: string;
  toBase: number; // ignored for temperature
}

export interface UnitCategory {
  id: UnitCategoryId;
  label: string;
  description: string;
  baseSymbol: string;
  units: UnitDefinition[];
}

export const UNIT_CATEGORIES: UnitCategory[] = [
  {
    id: 'length',
    label: 'Length',
    description: 'Metric and US customary distances.',
    baseSymbol: 'm',
    units: [
      { id: 'mm', label: 'Millimeters', symbol: 'mm', toBase: 0.001 },
      { id: 'cm', label: 'Centimeters', symbol: 'cm', toBase: 0.01 },
      { id: 'm', label: 'Meters', symbol: 'm', toBase: 1 },
      { id: 'km', label: 'Kilometers', symbol: 'km', toBase: 1000 },
      { id: 'in', label: 'Inches', symbol: 'in', toBase: 0.0254 },
      { id: 'ft', label: 'Feet', symbol: 'ft', toBase: 0.3048 },
      { id: 'yd', label: 'Yards', symbol: 'yd', toBase: 0.9144 },
      { id: 'mi', label: 'Miles', symbol: 'mi', toBase: 1609.344 },
    ],
  },
  {
    id: 'weight',
    label: 'Weight & mass',
    description: 'Grams, kilograms, ounces, and pounds.',
    baseSymbol: 'g',
    units: [
      { id: 'mg', label: 'Milligrams', symbol: 'mg', toBase: 0.001 },
      { id: 'g', label: 'Grams', symbol: 'g', toBase: 1 },
      { id: 'kg', label: 'Kilograms', symbol: 'kg', toBase: 1000 },
      { id: 'oz', label: 'Ounces', symbol: 'oz', toBase: 28.349523125 },
      { id: 'lb', label: 'Pounds', symbol: 'lb', toBase: 453.59237 },
    ],
  },
  {
    id: 'volume',
    label: 'Volume',
    description: 'Kitchen and science liquid measures.',
    baseSymbol: 'L',
    units: [
      { id: 'mL', label: 'Milliliters', symbol: 'mL', toBase: 0.001 },
      { id: 'L', label: 'Liters', symbol: 'L', toBase: 1 },
      { id: 'tsp', label: 'Teaspoons', symbol: 'tsp', toBase: 0.00492892159375 },
      { id: 'tbsp', label: 'Tablespoons', symbol: 'tbsp', toBase: 0.01478676478125 },
      { id: 'cup', label: 'US Cups', symbol: 'cup', toBase: 0.2365882365 },
      { id: 'pt', label: 'US Pints', symbol: 'pt', toBase: 0.473176473 },
      { id: 'gal', label: 'US Gallons', symbol: 'gal', toBase: 3.785411784 },
    ],
  },
  {
    id: 'temperature',
    label: 'Temperature',
    description: 'Celsius, Fahrenheit, and Kelvin.',
    baseSymbol: '°C',
    units: [
      { id: 'C', label: 'Celsius', symbol: '°C', toBase: 1 },
      { id: 'F', label: 'Fahrenheit', symbol: '°F', toBase: 1 },
      { id: 'K', label: 'Kelvin', symbol: 'K', toBase: 1 },
    ],
  },
  {
    id: 'time',
    label: 'Time',
    description: 'Seconds through weeks.',
    baseSymbol: 's',
    units: [
      { id: 's', label: 'Seconds', symbol: 's', toBase: 1 },
      { id: 'min', label: 'Minutes', symbol: 'min', toBase: 60 },
      { id: 'hr', label: 'Hours', symbol: 'hr', toBase: 3600 },
      { id: 'day', label: 'Days', symbol: 'd', toBase: 86400 },
      { id: 'wk', label: 'Weeks', symbol: 'wk', toBase: 604800 },
    ],
  },
  {
    id: 'data',
    label: 'Data',
    description: 'Binary/decimal computer storage units (1024 base).',
    baseSymbol: 'B',
    units: [
      { id: 'B', label: 'Bytes', symbol: 'B', toBase: 1 },
      { id: 'KB', label: 'Kilobytes', symbol: 'KB', toBase: 1024 },
      { id: 'MB', label: 'Megabytes', symbol: 'MB', toBase: 1024 ** 2 },
      { id: 'GB', label: 'Gigabytes', symbol: 'GB', toBase: 1024 ** 3 },
      { id: 'TB', label: 'Terabytes', symbol: 'TB', toBase: 1024 ** 4 },
    ],
  },
];

export interface ConversionResult {
  value: number;
  formatted: string;
  formulaNote: string;
  steps: string[];
}

export function formatConverterNumber(value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (Math.abs(value) === 0) return '0';
  const abs = Math.abs(value);
  if (abs >= 1e9 || (abs > 0 && abs < 1e-5)) {
    return value.toExponential(4).replace(/\.?0+e/, 'e');
  }
  const rounded = Number(value.toPrecision(7));
  return rounded.toLocaleString('en-US', { maximumFractionDigits: 6 });
}

export function convertUnitValue(
  categoryId: UnitCategoryId,
  fromId: string,
  toId: string,
  rawValue: number
): ConversionResult | null {
  if (!Number.isFinite(rawValue)) return null;
  const category = UNIT_CATEGORIES.find((c) => c.id === categoryId);
  if (!category) return null;
  const fromUnit = category.units.find((u) => u.id === fromId);
  const toUnit = category.units.find((u) => u.id === toId);
  if (!fromUnit || !toUnit) return null;

  if (fromId === toId) {
    return {
      value: rawValue,
      formatted: formatConverterNumber(rawValue),
      formulaNote: `Same unit (${fromUnit.symbol})`,
      steps: [`${formatConverterNumber(rawValue)} ${fromUnit.symbol} stays ${formatConverterNumber(rawValue)} ${toUnit.symbol}.`],
    };
  }

  if (categoryId === 'temperature') {
    let celsius = rawValue;
    const steps: string[] = [];

    if (fromId === 'F') {
      celsius = ((rawValue - 32) * 5) / 9;
      steps.push(`Subtract 32, then multiply by 5/9: (${formatConverterNumber(rawValue)} − 32) × 5/9 = ${formatConverterNumber(celsius)} °C`);
    } else if (fromId === 'K') {
      celsius = rawValue - 273.15;
      steps.push(`Subtract 273.15: ${formatConverterNumber(rawValue)} − 273.15 = ${formatConverterNumber(celsius)} °C`);
    }

    let result = celsius;
    if (toId === 'F') {
      result = (celsius * 9) / 5 + 32;
      steps.push(`Multiply by 9/5, then add 32: (${formatConverterNumber(celsius)} × 9/5) + 32 = ${formatConverterNumber(result)} °F`);
    } else if (toId === 'K') {
      result = celsius + 273.15;
      steps.push(`Add 273.15: ${formatConverterNumber(celsius)} + 273.15 = ${formatConverterNumber(result)} K`);
    }

    return {
      value: result,
      formatted: formatConverterNumber(result),
      formulaNote: `${fromUnit.symbol} → ${toUnit.symbol}`,
      steps,
    };
  }

  const baseValue = rawValue * fromUnit.toBase;
  const result = baseValue / toUnit.toBase;
  const factor = fromUnit.toBase / toUnit.toBase;
  const steps =
    fromUnit.id === category.baseSymbol
      ? [
          `1 ${fromUnit.symbol} = ${formatConverterNumber(factor)} ${toUnit.symbol}`,
          `${formatConverterNumber(rawValue)} × ${formatConverterNumber(factor)} = ${formatConverterNumber(result)} ${toUnit.symbol}`,
        ]
      : [
          `Convert to ${category.baseSymbol}: ${formatConverterNumber(rawValue)} × ${formatConverterNumber(fromUnit.toBase)} = ${formatConverterNumber(baseValue)} ${category.baseSymbol}`,
          `Convert to ${toUnit.symbol}: ${formatConverterNumber(baseValue)} ÷ ${formatConverterNumber(toUnit.toBase)} = ${formatConverterNumber(result)} ${toUnit.symbol}`,
        ];

  return {
    value: result,
    formatted: formatConverterNumber(result),
    formulaNote: `1 ${fromUnit.symbol} ≈ ${formatConverterNumber(factor)} ${toUnit.symbol}`,
    steps,
  };
}
