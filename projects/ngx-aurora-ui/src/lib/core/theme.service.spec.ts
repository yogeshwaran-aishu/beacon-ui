import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AuThemeService } from './theme.service';

describe('AuThemeService', () => {
  it('reflects the chosen theme on <html data-au-theme>', async () => {
    const theme = TestBed.inject(AuThemeService);
    const appRef = TestBed.inject(ApplicationRef);
    await appRef.whenStable();
    expect(document.documentElement.getAttribute('data-au-theme')).toBe('system');

    theme.setTheme('dark');
    await appRef.whenStable();
    expect(document.documentElement.getAttribute('data-au-theme')).toBe('dark');
    expect(theme.resolvedTheme()).toBe('dark');

    theme.toggle();
    await appRef.whenStable();
    expect(theme.theme()).toBe('light');
  });
});
