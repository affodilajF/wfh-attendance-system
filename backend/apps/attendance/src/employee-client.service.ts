import { Injectable } from '@nestjs/common';
import { AppException, ErrorCode } from '@app/common';

export type EmployeeProfile = {
  id: string;
  name: string;
  position: string;
  department: string;
};

@Injectable()
export class EmployeeClientService {
  async findByIds(ids: string[]): Promise<Map<string, EmployeeProfile>> {
    const unique = [...new Set(ids)];
    if (unique.length === 0) return new Map();

    const res = await fetch(
      `${process.env.IDENTITY_SERVICE_URL}/internal/employees/batchGet`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeIds: unique }),
        signal: AbortSignal.timeout(3000),
      },
    ).catch(() => null);

    if (!res || !res.ok) {
      throw new AppException(500, ErrorCode.INTERNAL_ERROR, 'Layanan karyawan tidak tersedia');
    }

    const body = (await res.json()) as { data: EmployeeProfile[] };
    return new Map(body.data.map((p) => [p.id, p]));
  }
}
