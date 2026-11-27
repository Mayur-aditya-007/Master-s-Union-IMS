'use client';

import React, { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, Download, Copy, ExternalLink, Check } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Item } from '@/types';
import { ZONE_MAP } from '@/lib/codes';
import { toast } from 'sonner';

interface QrLabelDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: Item[];
  singleItem?: Item | null;
}

export function QrLabelDialog({
  open,
  onOpenChange,
  items,
  singleItem,
}: QrLabelDialogProps) {
  const [copied, setCopied] = React.useState(false);

  const targetItems = singleItem ? [singleItem] : items;
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : 'https://mu-makers-lab.edu';

  const handlePrint = () => {
    window.print();
  };

  const handleCopyLink = (code: string) => {
    const url = `${baseUrl}/inventory/${code}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    toast.success('Landing URL copied to clipboard');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Printer className="h-5 w-5 text-brand-600" />
            Bin QR Labels (50mm × 30mm Standard)
          </DialogTitle>
          <DialogDescription className="text-xs">
            Print standard industrial peel-off labels for makerspace bins, drawers, and equipment tags.
            Scanning opens the live item dashboard.
          </DialogDescription>
        </DialogHeader>

        {/* Printable Area */}
        <div id="printable-qr-labels" className="my-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {targetItems.slice(0, 12).map((item) => {
              const zoneMeta = ZONE_MAP[item.zone];
              const itemUrl = `${baseUrl}/inventory/${item.code}`;

              return (
                <div
                  key={item.code}
                  className="qr-label-container border-2 border-slate-900 bg-white p-3 rounded text-slate-900 flex items-center justify-between gap-3 shadow-xs"
                  style={{ width: '100%', minHeight: '120px' }}
                >
                  <div className="flex-1 min-w-0 pr-1">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span
                        className="inline-block h-2.5 w-2.5 rounded-full border border-black/20"
                        style={{ backgroundColor: zoneMeta?.color || '#64748B' }}
                      />
                      <span className="text-[10px] font-bold tracking-wider uppercase text-slate-700">
                        {item.zone} · {item.bin}
                      </span>
                    </div>

                    <h4 className="text-sm font-black font-mono tracking-tight text-slate-950 truncate">
                      {item.code}
                    </h4>
                    <p className="text-xs font-semibold text-slate-800 line-clamp-2 leading-tight">
                      {item.name}
                    </p>

                    <div className="mt-2 text-[9px] font-mono text-slate-500 flex items-center justify-between border-t border-slate-200 pt-1">
                      <span>MU MAKERS LAB</span>
                      <span className="font-bold">{item.kind}</span>
                    </div>
                  </div>

                  {/* QR Code */}
                  <div className="flex flex-col items-center justify-center p-1 bg-white border border-slate-200 rounded shrink-0">
                    <QRCodeSVG
                      value={itemUrl}
                      size={76}
                      level="M"
                      includeMargin={false}
                    />
                    <span className="text-[8px] font-mono mt-0.5 text-slate-500">SCAN ME</span>
                  </div>
                </div>
              );
            })}
          </div>

          {targetItems.length > 12 && (
            <p className="text-xs text-center text-muted-foreground italic">
              Showing preview of 12 labels. All {targetItems.length} will be sent to the printer.
            </p>
          )}
        </div>

        <DialogFooter className="flex flex-col sm:flex-row items-center justify-between gap-2 border-t pt-3">
          <div className="text-xs text-muted-foreground">
            {singleItem ? (
              <button
                onClick={() => handleCopyLink(singleItem.code)}
                className="inline-flex items-center gap-1 text-brand-600 hover:underline"
              >
                {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                Copy Landing URL
              </button>
            ) : (
              <span>{targetItems.length} labels queued for printing</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              Close
            </Button>
            <Button variant="brand" size="sm" onClick={handlePrint}>
              <Printer className="mr-1.5 h-3.5 w-3.5" /> Print Labels
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
