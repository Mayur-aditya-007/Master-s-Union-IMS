'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Package, Sparkles, Check, Info } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useInventoryStore } from '@/store/useInventoryStore';
import { Item, ItemKind } from '@/types';
import { ALL_CATEGORIES, ALL_ZONES, generateNextItemCode } from '@/lib/codes';
import { toast } from 'sonner';

const itemSchema = z.object({
  code: z.string().min(3, 'Code must be at least 3 characters'),
  name: z.string().min(2, 'Item name is required'),
  kind: z.enum(['component', 'consumable']),
  category: z.string().min(2, 'Category is required'),
  description: z.string().optional(),
  unit: z.string().min(1, 'Unit of measure is required'),
  minStock: z.number().min(0, 'Min stock must be 0 or more'),
  maxStock: z.number().min(1, 'Max stock must be greater than 0'),
  unitCost: z.number().min(0, 'Unit cost cannot be negative'),
  zone: z.string().min(1, 'Zone is required'),
  bin: z.string().min(1, 'Bin location is required'),
  shelf: z.string().min(1, 'Shelf is required'),
  supplier: z.string().optional(),
  leadTimeDays: z.number().min(0).default(3),
  reorderPoint: z.number().min(0).default(5),
  datasheetUrl: z.string().optional(),
  tags: z.string().optional(),
  assetTracking: z.boolean().default(false),
});

type ItemFormData = z.infer<typeof itemSchema>;

interface ItemFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editItem?: Item | null;
}

export function ItemFormDialog({
  open,
  onOpenChange,
  editItem,
}: ItemFormDialogProps) {
  const items = useInventoryStore((state) => state.items);
  const addItem = useInventoryStore((state) => state.addItem);
  const updateItem = useInventoryStore((state) => state.updateItem);

  const [selectedKind, setSelectedKind] = useState<ItemKind>(editItem?.kind || 'component');
  const [selectedCategory, setSelectedCategory] = useState<string>(
    editItem?.category || (selectedKind === 'component' ? 'MCU' : 'FIL')
  );

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ItemFormData>({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      code: editItem?.code || '',
      name: editItem?.name || '',
      kind: editItem?.kind || 'component',
      category: editItem?.category || 'MCU',
      description: editItem?.description || '',
      unit: editItem?.unit || 'pcs',
      minStock: editItem?.minStock ?? 5,
      maxStock: editItem?.maxStock ?? 25,
      unitCost: editItem?.unitCost ?? 500,
      zone: editItem?.zone || 'ZONE-A',
      bin: editItem?.bin || 'BIN-01',
      shelf: editItem?.shelf || 'Level 1',
      supplier: editItem?.supplier || 'Robu.in',
      leadTimeDays: editItem?.leadTimeDays ?? 4,
      reorderPoint: editItem?.reorderPoint ?? 8,
      datasheetUrl: editItem?.datasheetUrl || '',
      tags: editItem?.tags?.join(', ') || '',
      assetTracking: editItem?.isAssetTracked ?? false,
    },
  });

  // When opening in create mode, auto-generate code when category changes
  React.useEffect(() => {
    if (!editItem && open) {
      const nextCode = generateNextItemCode(selectedCategory, items.map((i) => i.code));
      setValue('code', nextCode);
    }
  }, [selectedCategory, items, editItem, open, setValue]);

  // Sync form when editItem changes
  React.useEffect(() => {
    if (editItem) {
      setSelectedKind(editItem.kind);
      setSelectedCategory(editItem.category);
      reset({
        code: editItem.code,
        name: editItem.name,
        kind: editItem.kind,
        category: editItem.category,
        description: editItem.description || '',
        unit: editItem.unit,
        minStock: editItem.minStock,
        maxStock: editItem.maxStock,
        unitCost: editItem.unitCost,
        zone: editItem.zone,
        bin: editItem.bin,
        shelf: editItem.shelf,
        supplier: editItem.supplier || '',
        leadTimeDays: editItem.leadTimeDays,
        reorderPoint: editItem.reorderPoint,
        datasheetUrl: editItem.datasheetUrl || '',
        tags: editItem.tags?.join(', ') || '',
        assetTracking: editItem.assetTracking ?? false,
      });
    } else {
      const defaultCat = 'MCU';
      setSelectedKind('component');
      setSelectedCategory(defaultCat);
      const nextCode = generateNextItemCode(defaultCat, items.map((i) => i.code));
      reset({
        code: nextCode,
        name: '',
        kind: 'component',
        category: defaultCat,
        description: '',
        unit: 'pcs',
        minStock: 5,
        maxStock: 25,
        unitCost: 500,
        zone: 'ZONE-A',
        bin: 'BIN-01',
        shelf: 'Level 1',
        supplier: 'Robu.in',
        leadTimeDays: 4,
        reorderPoint: 8,
        datasheetUrl: '',
        tags: '',
        assetTracking: false,
      });
    }
  }, [editItem, open, reset, items]);

  const filteredCategories = ALL_CATEGORIES.filter((c) => c.kind === selectedKind);

  const onSubmit = (data: ItemFormData) => {
    const tagsArray = data.tags ? data.tags.split(',').map((t) => t.trim()).filter(Boolean) : [];

    if (editItem) {
      const res = updateItem(editItem.code, {
        name: data.name,
        description: data.description,
        unit: data.unit,
        minStock: data.minStock,
        maxStock: data.maxStock,
        unitCost: data.unitCost,
        zone: data.zone,
        bin: data.bin,
        shelf: data.shelf,
        supplier: data.supplier,
        leadTimeDays: data.leadTimeDays,
        reorderPoint: data.reorderPoint,
        datasheetUrl: data.datasheetUrl,
        tags: tagsArray,
        assetTracking: data.assetTracking,
      });
      if (res.success) {
        toast.success(`Updated SKU ${editItem.code}`);
        onOpenChange(false);
      } else {
        toast.error(res.error || 'Failed to update item');
      }
    } else {
      const newItem: Item = {
        code: data.code,
        name: data.name,
        kind: data.kind,
        category: data.category,
        subcategory: data.category,
        description: data.description || '',
        unit: data.unit,
        minStock: data.minStock,
        maxStock: data.maxStock,
        unitCost: data.unitCost,
        zone: data.zone,
        bin: data.bin,
        shelf: data.shelf,
        supplier: data.supplier || 'Robu.in',
        leadTimeDays: data.leadTimeDays,
        reorderPoint: data.reorderPoint,
        datasheetUrl: data.datasheetUrl,
        tags: tagsArray,
        isAssetTracked: data.assetTracking,
        active: true,
      };

      const res = addItem(newItem);
      if (res.success) {
        toast.success(`Created SKU ${newItem.code}. You can now record incoming stock movements.`);
        onOpenChange(false);
      } else {
        toast.error(res.error || 'Failed to add item');
      }
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Package className="h-5 w-5 text-brand-600" />
              {editItem ? `Edit SKU ${editItem.code}` : 'Add New Inventory SKU'}
            </DialogTitle>
            <DialogDescription className="text-xs">
              Configure item specification, storage zone, and procurement parameters.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 my-4">
            {/* Kind & Category Selector */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Item Kind</Label>
                <Select
                  value={selectedKind}
                  onValueChange={(val: ItemKind) => {
                    setSelectedKind(val);
                    setValue('kind', val);
                    const newCat = val === 'component' ? 'MCU' : 'FIL';
                    setSelectedCategory(newCat);
                    setValue('category', newCat);
                  }}
                  disabled={!!editItem}
                >
                  <SelectTrigger className="mt-1 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="component">Component (Returnable)</SelectItem>
                    <SelectItem value="consumable">Consumable (Non-Returnable)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs">Category</Label>
                <Select
                  value={selectedCategory}
                  onValueChange={(val) => {
                    setSelectedCategory(val);
                    setValue('category', val);
                  }}
                  disabled={!!editItem}
                >
                  <SelectTrigger className="mt-1 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredCategories.map((c) => (
                      <SelectItem key={c.code} value={c.code}>
                        {c.code} - {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Code & Name */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-xs flex items-center justify-between">
                  <span>SKU Code</span>
                  {!editItem && (
                    <span className="text-[10px] text-brand-600 flex items-center gap-0.5">
                      <Sparkles className="h-2.5 w-2.5" /> Auto
                    </span>
                  )}
                </Label>
                <Input
                  {...register('code')}
                  disabled={!!editItem}
                  className="mt-1 font-mono font-bold uppercase text-xs"
                />
                {errors.code && <p className="text-[10px] text-rose-500 mt-0.5">{errors.code.message}</p>}
              </div>

              <div className="col-span-2">
                <Label className="text-xs">Item Name</Label>
                <Input
                  {...register('name')}
                  placeholder="e.g. Raspberry Pi 4 Model B (4GB)"
                  className="mt-1 text-xs"
                />
                {errors.name && <p className="text-[10px] text-rose-500 mt-0.5">{errors.name.message}</p>}
              </div>
            </div>

            {/* Description */}
            <div>
              <Label className="text-xs">Technical Description & Specs</Label>
              <Input
                {...register('description')}
                placeholder="Key specs, pinouts, voltage ratings..."
                className="mt-1 text-xs"
              />
            </div>

            {/* Storage Location */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-xs">Storage Zone</Label>
                <Select
                  defaultValue={watch('zone')}
                  onValueChange={(val) => setValue('zone', val)}
                >
                  <SelectTrigger className="mt-1 text-xs">
                    <SelectValue placeholder="Select Zone" />
                  </SelectTrigger>
                  <SelectContent>
                    {ALL_ZONES.map((z) => (
                      <SelectItem key={z.code} value={z.code}>
                        {z.code} ({z.name})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-xs">Bin / Drawer Identifier</Label>
                <Input {...register('bin')} placeholder="e.g. BIN-04" className="mt-1 text-xs font-mono" />
              </div>

              <div>
                <Label className="text-xs">Shelf / Rack</Label>
                <Input {...register('shelf')} placeholder="e.g. Level 2" className="mt-1 text-xs" />
              </div>
            </div>

            {/* Thresholds & Stock Limits */}
            <div className="grid grid-cols-4 gap-3">
              <div>
                <Label className="text-xs">Unit of Measure</Label>
                <Input {...register('unit')} placeholder="pcs, m, roll" className="mt-1 text-xs" />
              </div>

              <div>
                <Label className="text-xs">Unit Cost (₹)</Label>
                <Input
                  type="number"
                  step="0.01"
                  {...register('unitCost', { valueAsNumber: true })}
                  className="mt-1 text-xs"
                />
              </div>

              <div>
                <Label className="text-xs">Min Threshold</Label>
                <Input
                  type="number"
                  {...register('minStock', { valueAsNumber: true })}
                  className="mt-1 text-xs"
                />
              </div>

              <div>
                <Label className="text-xs">Target Max Stock</Label>
                <Input
                  type="number"
                  {...register('maxStock', { valueAsNumber: true })}
                  className="mt-1 text-xs"
                />
              </div>
            </div>

            {/* Supplier & Lead Time */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <Label className="text-xs">Primary Supplier</Label>
                <Input {...register('supplier')} placeholder="e.g. Robu.in" className="mt-1 text-xs" />
              </div>
              <div>
                <Label className="text-xs">Lead Time (Days)</Label>
                <Input
                  type="number"
                  {...register('leadTimeDays', { valueAsNumber: true })}
                  className="mt-1 text-xs"
                />
              </div>
              <div>
                <Label className="text-xs">Reorder Point</Label>
                <Input
                  type="number"
                  {...register('reorderPoint', { valueAsNumber: true })}
                  className="mt-1 text-xs"
                />
              </div>
            </div>

            {/* Tags & Asset Tracking Checkbox */}
            <div className="grid grid-cols-2 gap-3 items-center">
              <div>
                <Label className="text-xs">Search Tags (Comma separated)</Label>
                <Input {...register('tags')} placeholder="sensor, i2c, wireless, 5v" className="mt-1 text-xs" />
              </div>

              <div className="pt-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    {...register('assetTracking')}
                    className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                  />
                  <span className="text-xs font-medium text-foreground">
                    Enable Individual Serialized Asset Tracking
                  </span>
                </label>
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  Tracks individual units by serial tags (e.g. for high-value oscilloscopes, Raspberry Pis).
                </p>
              </div>
            </div>
          </div>

          <DialogFooter className="border-t pt-3">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="brand" size="sm" disabled={isSubmitting}>
              {editItem ? 'Save Changes' : 'Create Item'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
