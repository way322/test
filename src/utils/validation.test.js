import { complexValidator } from './validation'; // ИСПРАВЛЕНО: добавить импорт

// Тесты
describe('Complex validation scenarios', () => {
  describe('Password validation', () => {
    test('should identify strong password with all requirements', () => {
      const result = complexValidator.validatePassword('StrongPass123!');
      
      expect(result).toEqual({
        isValid: true,
        errors: null,
        strength: 'strong'
      });
    });

    test('should identify weak password with multiple missing requirements', () => {
      const result = complexValidator.validatePassword('weak');
      
      expect(result).toEqual({
        isValid: false,
        errors: [
          'At least 8 characters',
          'At least one uppercase letter',
          'At least one number',
          'At least one special character'
        ],
        strength: 'weak'
      });
    });

    test('should identify medium strength password with few missing requirements', () => {
      const result = complexValidator.validatePassword('MediumPass');
      
      expect(result).toEqual({
        isValid: false,
        errors: [
          'At least one number',
          'At least one special character'
        ],
        strength: 'medium'
      });
    });
  });

  describe('Form validation integration', () => {
    test('should validate complete form data successfully', () => {
      const formData = {
        email: 'test@example.com',
        password: 'StrongPass123!'
      };

      const result = complexValidator.validateForm(formData);

      expect(result).toEqual({
        isValid: true,
        errors: null,
        strength: 'strong',
        details: {
          email: { isValid: true, error: null },
          password: { isValid: true, errors: null, strength: 'strong' }
        }
      });
    });

    test('should handle form with multiple validation errors', () => {
      const formData = {
        email: 'invalid-email',
        password: 'weak'
      };

      const result = complexValidator.validateForm(formData);

      expect(result.isValid).toBe(false);
      expect(result.errors.email).toBe('Invalid email format');
      expect(result.errors.password).toContain('At least 8 characters');
      expect(result.strength).toBe('weak');
    });
  });
});