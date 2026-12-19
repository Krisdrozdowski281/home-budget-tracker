import { Capacitor } from '@capacitor/core';

export const isNative = Capacitor.isNativePlatform();

/**
 * Save a text file. In the browser it downloads. In the Android app it is written to the
 * app's cache and handed to the share sheet, so it can go to Drive, email or Files.
 * Returns false when it could not be saved, so the caller can offer copying instead.
 */
export async function saveTextFile(name: string, content: string, mime: string): Promise<boolean> {
  if (isNative) {
    try {
      const [{ Filesystem, Directory, Encoding }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')]);
      const { uri } = await Filesystem.writeFile({ path: name, data: content, directory: Directory.Cache, encoding: Encoding.UTF8 });
      await Share.share({ title: name, files: [uri], dialogTitle: 'Save or send' });
      return true;
    } catch (error) {
      // Closing the share sheet without choosing counts as done, not as a failure.
      if (error instanceof Error && /cancel/i.test(error.message)) return true;
      console.warn('Could not share the file', error);
      return false;
    }
  }
  try {
    const url = URL.createObjectURL(new Blob([content], { type: mime }));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}
