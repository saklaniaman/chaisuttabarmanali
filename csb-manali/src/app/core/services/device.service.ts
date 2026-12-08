import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';

/** One place to ask "can we do the fancy version on this device?" */
@Injectable({ providedIn: 'root' })
export class DeviceService {
  readonly finePointer: boolean;
  readonly saveData: boolean;
  readonly lowEnd: boolean;

  constructor() {
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    const nav = (browser ? navigator : undefined) as
      | (Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number })
      | undefined;
    this.finePointer = browser && matchMedia('(hover: hover) and (pointer: fine)').matches;
    this.saveData = !!nav?.connection?.saveData;
    this.lowEnd = (nav?.deviceMemory ?? 8) <= 4 || (nav?.hardwareConcurrency ?? 8) <= 4;
  }

  /** Heavy effects (particles, WebGL, video loops) should check this first. */
  get canDoRichMotion(): boolean { return !this.saveData && !this.lowEnd; }
}
