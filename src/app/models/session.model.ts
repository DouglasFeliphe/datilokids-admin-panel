export type SessionStatus = 'active' | 'paused';

export interface Session {
  id: number;
  studentId: number;
  studentName: string;
  classId: number;
  className: string;
  startedAt: string;
  lastActivity: string;
  status: SessionStatus;
  mode: string;
  ppm: number;
  accuracy: number;
  combo: number;
  lastKey: string;
}