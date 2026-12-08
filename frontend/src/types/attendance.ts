export interface AttendanceEmployee {
  id: string;
  name: string;
  position: string;
  department: string;
}

export interface Attendance {
  id: string;
  attendanceDate: string;
  checkedInAt: string;
  photoUrl: string;
  employee: AttendanceEmployee;
}

export interface CheckInResult {
  id: string;
  attendanceDate: string;
  checkedInAt: string;
}
