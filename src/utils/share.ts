/**
 * Browser share & clipboard helpers with graceful fallbacks.
 */

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy method.
    }
  }

  if (typeof document === 'undefined') return false;

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const copied = document.execCommand('copy');
    document.body.removeChild(textarea);
    return copied;
  } catch {
    return false;
  }
}

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

export async function shareNewYearGreeting(text: string): Promise<ShareOutcome> {
  const shareUrl = typeof window !== 'undefined' ? window.location.href : undefined;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    const shareData: ShareData = {
      title: 'Happy New Year 2027 — The Next Chapter',
      text,
      ...(shareUrl ? { url: shareUrl } : {}),
    };

    try {
      if (typeof navigator.canShare === 'function' && !navigator.canShare(shareData)) {
        await navigator.share({ title: shareData.title, text });
      } else {
        await navigator.share(shareData);
      }
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return 'cancelled';
      }
      // Fall back to clipboard if Web Share fails on unsupported desktop contexts.
    }
  }

  const copied = await copyToClipboard(text);
  return copied ? 'copied' : 'failed';
}
