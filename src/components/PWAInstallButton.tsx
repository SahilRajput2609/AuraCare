import React, { useState } from 'react';
import { Check, Copy, Download, ExternalLink, Laptop, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{
  compact?: boolean;
  fullWidth?: boolean;
}> = ({ compact = false, fullWidth = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copied, setCopied] = useState(false);

  if (isInstalled) {
    return null;
  }

  const isInIframe =
    typeof window !== 'undefined' && window.self !== window.top;
  const appUrl =
    typeof window !== 'undefined' ? window.location.origin : '';

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  const handleCopyLink = async () => {
    if (!appUrl) return;
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#EDE9FE] px-4 py-2 text-xs font-semibold text-[#7C3AED] transition-transform active:scale-95 hover:bg-[#DDD6FE] whitespace-nowrap shrink-0 ${
          fullWidth ? 'w-full min-h-[46px]' : ''
        }`}
      >
        {isIOS ? (
          <Share className="h-3.5 w-3.5 shrink-0" />
        ) : (
          <Download className="h-3.5 w-3.5 shrink-0" />
        )}
        <span>{compact ? 'Install' : 'Download App'}</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1E1B4B]/50 backdrop-blur-xs sm:p-4">
          <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-2xl border border-[#EDE9FE] text-[#1E1B4B]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EDE9FE] text-[#7C3AED]">
                  <Download className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold">
                    Download AuraCare App
                  </h3>
                  <p className="text-xs text-gray-500">
                    Install on Android, iPhone, or Desktop
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Close install guide"
                className="flex h-10 w-10 items-center justify-center rounded-full text-gray-500 hover:bg-[#F8F7FF]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {isInIframe && appUrl && (
              <div className="mt-4 rounded-2xl bg-[#EDE9FE]/60 p-4 border border-[#DDD6FE]">
                <p className="text-xs font-semibold text-[#1E1B4B]">
                  Step 1: Open in your browser tab to install
                </p>
                <p className="mt-1 text-xs text-gray-600">
                  Browser install prompts only appear outside preview frames. Open the full link below on your phone or browser:
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <a
                    href={appUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-full bg-[#7C3AED] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6D28D9]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Open App Tab</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="min-h-[42px] inline-flex items-center justify-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#7C3AED] border border-[#DDD6FE] hover:bg-[#F8F7FF]"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 space-y-3 text-xs text-gray-600">
              <div className="rounded-2xl bg-[#F8F7FF] p-3.5 border border-[#EDE9FE] flex items-start gap-3">
                <Smartphone className="h-4 w-4 text-[#7C3AED] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1E1B4B]">Android (Chrome)</p>
                  <p className="mt-0.5">
                    Tap the <strong>⋮</strong> menu in Chrome and select{' '}
                    <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F8F7FF] p-3.5 border border-[#EDE9FE] flex items-start gap-3">
                <Share className="h-4 w-4 text-[#7C3AED] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1E1B4B]">iPhone &amp; iPad (Safari)</p>
                  <p className="mt-0.5">
                    Tap the <strong>Share</strong> icon in Safari, then choose{' '}
                    <strong>Add to Home Screen</strong>.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F8F7FF] p-3.5 border border-[#EDE9FE] flex items-start gap-3">
                <Laptop className="h-4 w-4 text-[#7C3AED] shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-[#1E1B4B]">Desktop (Chrome / Edge)</p>
                  <p className="mt-0.5">
                    Click the <strong>Install AuraCare</strong> icon on the right side of the browser address bar.
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-[#EDE9FE]/55 p-3.5 border border-[#DDD6FE]">
                <p className="font-semibold text-[#1E1B4B]">Want a standalone Android .apk file?</p>
                <p className="mt-0.5 text-gray-600">
                  Use PWABuilder with your published app link to generate a signed Android APK in seconds, or build the included <code className="font-mono text-[#7C3AED]">flutter_app/</code> project.
                </p>
                <a
                  href={`https://www.pwabuilder.com/reportcard?site=${encodeURIComponent(appUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2.5 inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-[#7C3AED] border border-[#DDD6FE] hover:bg-[#F8F7FF]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span>Package APK with PWABuilder</span>
                </a>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full min-h-[46px] rounded-full bg-[#7C3AED] py-2.5 text-sm font-semibold text-white transition-transform active:scale-[0.98]"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
