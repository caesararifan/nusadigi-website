import { HealthController } from './health.controller.js';
import { HealthService } from './health.service.js';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(() => {
    controller = new HealthController(new HealthService());
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should return healthy status', () => {
    const result = controller.check();

    expect(result.status).toBe('ok');
  });

  it('should return the correct service name', () => {
    const result = controller.check();

    expect(result.service).toBe('nusadigi-api');
  });

  it('should return a valid ISO timestamp', () => {
    const result = controller.check();
    const timestamp = new Date(result.timestamp);

    expect(timestamp.toISOString()).toBe(result.timestamp);
  });

  it('should return a non-negative integer uptime', () => {
    const result = controller.check();

    expect(Number.isInteger(result.uptime)).toBe(true);
    expect(result.uptime).toBeGreaterThanOrEqual(0);
  });
});
