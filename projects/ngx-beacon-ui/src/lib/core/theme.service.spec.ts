import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BcThemeService } from './theme.service';

describe('BcThemeService', () => {
  it('reflects the chosen theme on <html data-bc-theme>', async () => {
    const theme = TestBed.inject(BcThemeService);
    const appRef = TestBed.inject(ApplicationRef);
    await appRef.whenStable();
    expect(document.documentElement.getAttribute('data-bc-theme')).toBe('system');

    theme.setTheme('dark');
    await appRef.whenStable();
    expect(document.documentElement.getAttribute('data-bc-theme')).toBe('dark');
    expect(theme.resolvedTheme()).toBe('dark');

    theme.toggle();
    await appRef.whenStable();
    expect(theme.theme()).toBe('light');
  });
});
