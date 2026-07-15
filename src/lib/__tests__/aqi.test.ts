import { describe, it, expect } from 'vitest';
import { getAqiBand, getSeason, pearsonCorrelation, average } from '../aqi';
import * as fs from 'fs';
import * as path from 'path';
import Papa from 'papaparse';

describe('AQI utilities', () => {
  describe('getAqiBand', () => {
    it('returns Good for 0-50', () => {
      expect(getAqiBand(0).name).toBe('Good');
      expect(getAqiBand(50).name).toBe('Good');
    });
    
    it('returns Satisfactory for 51-100', () => {
      expect(getAqiBand(51).name).toBe('Satisfactory');
      expect(getAqiBand(100).name).toBe('Satisfactory');
    });

    it('returns Moderate for 101-200', () => {
      expect(getAqiBand(101).name).toBe('Moderate');
      expect(getAqiBand(200).name).toBe('Moderate');
    });

    it('returns Poor for 201-300', () => {
      expect(getAqiBand(201).name).toBe('Poor');
      expect(getAqiBand(300).name).toBe('Poor');
    });

    it('returns Very Poor for 301-400', () => {
      expect(getAqiBand(301).name).toBe('Very Poor');
      expect(getAqiBand(400).name).toBe('Very Poor');
    });

    it('returns Severe for 401+', () => {
      expect(getAqiBand(401).name).toBe('Severe');
      expect(getAqiBand(500).name).toBe('Severe');
    });
  });

  describe('getSeason', () => {
    it('maps Winter correctly', () => {
      expect(getSeason(12)).toBe('Winter');
      expect(getSeason(1)).toBe('Winter');
      expect(getSeason(2)).toBe('Winter');
    });
    it('maps Summer correctly', () => {
      expect(getSeason(3)).toBe('Summer');
      expect(getSeason(4)).toBe('Summer');
      expect(getSeason(5)).toBe('Summer');
    });
    it('maps Monsoon correctly', () => {
      expect(getSeason(6)).toBe('Monsoon');
      expect(getSeason(9)).toBe('Monsoon');
    });
    it('maps Post-Monsoon correctly', () => {
      expect(getSeason(10)).toBe('Post-Monsoon');
      expect(getSeason(11)).toBe('Post-Monsoon');
    });
  });

  describe('pearsonCorrelation', () => {
    it('calculates perfect positive correlation', () => {
      expect(pearsonCorrelation([1, 2, 3], [1, 2, 3])).toBeCloseTo(1.0);
    });
    it('calculates perfect negative correlation', () => {
      expect(pearsonCorrelation([1, 2, 3], [3, 2, 1])).toBeCloseTo(-1.0);
    });
    it('calculates zero correlation', () => {
      expect(pearsonCorrelation([1, 2, 3, 4], [1, -1, -1, 1])).toBeCloseTo(0);
    });
  });

  describe('average', () => {
    it('calculates average correctly', () => {
      expect(average([2, 4, 6])).toBe(4);
    });
    it('returns null for empty array', () => {
      expect(average([])).toBeNull();
    });
  });

  describe('AQI_Category parity test over all 10,960 rows', () => {
    it('matches the CSV category column exactly', () => {
      const csvPath = path.join(__dirname, '../../../data/Mumbai_AQI_Final.csv');
      const csvContent = fs.readFileSync(csvPath, 'utf-8');
      
      const parsed = Papa.parse(csvContent, { header: true, skipEmptyLines: true });
      const rows = parsed.data as Record<string, string>[];
      
      expect(rows.length).toBe(10960);
      
      rows.forEach((row, i) => {
        const aqi = Number(row['AQI']);
        if (isNaN(aqi)) return; // Skip invalid
        
        const expectedCat = row['AQI_Category'].trim();
        const computedCat = getAqiBand(aqi).name;
        
        expect(computedCat, `Mismatch at row ${i} (AQI: ${aqi}). Expected ${expectedCat}, got ${computedCat}`).toBe(expectedCat);
      });
    });
  });
});
