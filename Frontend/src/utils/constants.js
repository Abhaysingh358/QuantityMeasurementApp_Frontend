export const API = 'http://localhost:5231';

export const UNITS = {
  Length:      ['Feet', 'Inch', 'Yard', 'Centimeter', 'Meter', 'Kilometer'],
  Weight:      ['Kilogram', 'Gram', 'Pound', 'Ounce'],
  Volume:      ['Litre', 'Millilitre', 'Gallon'],
  Temperature: ['Celsius', 'Fahrenheit', 'Kelvin'],
};

export const MEASUREMENT_TYPES = Object.keys(UNITS);

export const OPERATIONS = [
  { id: 'compare',  label: '⚖ Compare'  },
  { id: 'convert',  label: '🔄 Convert'  },
  { id: 'add',      label: '➕ Add'      },
  { id: 'subtract', label: '➖ Subtract' },
  { id: 'divide',   label: '➗ Divide'   },
];

export const OP_TITLES = {
  compare:  'Compare Quantities',
  convert:  'Convert Unit',
  add:      'Add Quantities',
  subtract: 'Subtract Quantities',
  divide:   'Divide Quantities',
};

export function getTypeForUnit(unit) {
  for (const [type, units] of Object.entries(UNITS)) {
    if (units.includes(unit)) return type;
  }
  return null;
}
