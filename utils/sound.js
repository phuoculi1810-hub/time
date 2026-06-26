import { exec } from 'child_process';
import { platform } from 'os';

/**
 * Cross-platform beep/bell sound
 * Uses system beep functionality
 */
export function beep() {
  // Print bell character (ASCII 7) - works on most terminals
  process.stdout.write('\x07');

  // Also try to use system sound on Windows
  if (platform() === 'win32') {
    try {
      exec('powershell -c "Add-Type -AssemblyName PresentationCore; [System.Media.SystemSounds]::Beep.Play()"', 
        { windowsHide: true }, 
        (err) => {
          // Silently fail if not available
        }
      );
    } catch (e) {
      // Ignore errors
    }
  }
}

/**
 * Play notification sound with customizable frequency
 */
export function playNotification() {
  // Play three beeps for notification
  beep();
  setTimeout(() => beep(), 150);
  setTimeout(() => beep(), 300);
}
