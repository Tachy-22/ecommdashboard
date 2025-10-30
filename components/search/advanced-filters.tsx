'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Filter,
  X,
  Calendar,
  Tag,
  DollarSign,
  Package,
  Users,
  Star
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { DatePickerWithRange } from '@/components/ui/date-range-picker';

interface FilterOption {
  key: string;
  label: string;
  type: 'select' | 'input' | 'number' | 'date-range' | 'multi-select';
  options?: { value: string; label: string }[];
  placeholder?: string;
  icon?: React.ComponentType<{ className?: string }>;
}

interface AdvancedFiltersProps {
  filters: FilterOption[];
  activeFilters: Record<string, any>;
  onFiltersChange: (filters: Record<string, any>) => void;
  onClearFilters: () => void;
}

export function AdvancedFilters({
  filters,
  activeFilters,
  onFiltersChange,
  onClearFilters
}: AdvancedFiltersProps) {
  const [isOpen, setIsOpen] = useState(false);

  const activeFilterCount = Object.keys(activeFilters).filter(
    key => activeFilters[key] !== undefined && activeFilters[key] !== ''
  ).length;

  const handleFilterChange = (key: string, value: any) => {
    const newFilters = { ...activeFilters };
    if (value === undefined || value === '' || value === null) {
      delete newFilters[key];
    } else {
      newFilters[key] = value;
    }
    onFiltersChange(newFilters);
  };

  const removeFilter = (key: string) => {
    const newFilters = { ...activeFilters };
    delete newFilters[key];
    onFiltersChange(newFilters);
  };

  const getFilterIcon = (type: string) => {
    switch (type) {
      case 'date-range': return Calendar;
      case 'number': return DollarSign;
      case 'select': return Tag;
      case 'multi-select': return Package;
      default: return Filter;
    }
  };

  const renderFilterInput = (filter: FilterOption) => {
    const Icon = filter.icon || getFilterIcon(filter.type);

    switch (filter.type) {
      case 'select':
        return (
          <div className="space-y-2">
            <Label className="text-xs font-medium flex items-center">
              <Icon className="mr-1 h-3 w-3" />
              {filter.label}
            </Label>
            <Select
              value={activeFilters[filter.key] || ''}
              onValueChange={(value) => handleFilterChange(filter.key, value)}
            >
              <SelectTrigger className="h-8">
                <SelectValue placeholder={filter.placeholder || `Select ${filter.label.toLowerCase()}`} />
              </SelectTrigger>
              <SelectContent>
                {filter.options?.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        );

      case 'input':
        return (
          <div className="space-y-2">
            <Label className="text-xs font-medium flex items-center">
              <Icon className="mr-1 h-3 w-3" />
              {filter.label}
            </Label>
            <Input
              placeholder={filter.placeholder || `Enter ${filter.label.toLowerCase()}`}
              value={activeFilters[filter.key] || ''}
              onChange={(e) => handleFilterChange(filter.key, e.target.value)}
              className="h-8"
            />
          </div>
        );

      case 'number':
        return (
          <div className="space-y-2">
            <Label className="text-xs font-medium flex items-center">
              <Icon className="mr-1 h-3 w-3" />
              {filter.label}
            </Label>
            <div className="flex space-x-2">
              <Input
                type="number"
                placeholder="Min"
                value={activeFilters[`${filter.key}_min`] || ''}
                onChange={(e) => handleFilterChange(`${filter.key}_min`, e.target.value)}
                className="h-8"
              />
              <Input
                type="number"
                placeholder="Max"
                value={activeFilters[`${filter.key}_max`] || ''}
                onChange={(e) => handleFilterChange(`${filter.key}_max`, e.target.value)}
                className="h-8"
              />
            </div>
          </div>
        );

      case 'date-range':
        return (
          <div className="space-y-2">
            <Label className="text-xs font-medium flex items-center">
              <Icon className="mr-1 h-3 w-3" />
              {filter.label}
            </Label>
            <DatePickerWithRange
              value={activeFilters[filter.key]}
              onChange={(value) => handleFilterChange(filter.key, value)}
            />
          </div>
        );

      case 'multi-select':
        return (
          <div className="space-y-2">
            <Label className="text-xs font-medium flex items-center">
              <Icon className="mr-1 h-3 w-3" />
              {filter.label}
            </Label>
            <div className="space-y-1">
              {filter.options?.map((option) => {
                const isSelected = (activeFilters[filter.key] || []).includes(option.value);
                return (
                  <label
                    key={option.value}
                    className="flex items-center space-x-2 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={(e) => {
                        const currentValues = activeFilters[filter.key] || [];
                        const newValues = e.target.checked
                          ? [...currentValues, option.value]
                          : currentValues.filter((v: string) => v !== option.value);
                        handleFilterChange(filter.key, newValues.length > 0 ? newValues : undefined);
                      }}
                      className="w-3 h-3"
                    />
                    <span className="text-xs">{option.label}</span>
                  </label>
                );
              })}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="flex items-center space-x-2">
      {/* Active Filters Display */}
      <AnimatePresence>
        {Object.entries(activeFilters).map(([key, value]) => {
          if (!value || value === '') return null;
          
          const filter = filters.find(f => f.key === key || key.startsWith(f.key));
          if (!filter) return null;

          const displayValue = Array.isArray(value) 
            ? `${value.length} selected`
            : typeof value === 'object' && value.from && value.to
            ? `${value.from.toLocaleDateString()} - ${value.to.toLocaleDateString()}`
            : value.toString();

          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center"
            >
              <Badge variant="secondary" className="pl-2 pr-1">
                <span className="text-xs">
                  {filter.label}: {displayValue}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-auto p-1 ml-1"
                  onClick={() => removeFilter(key)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Filter Button */}
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="relative"
          >
            <Filter className="mr-2 h-4 w-4" />
            Filters
            {activeFilterCount > 0 && (
              <Badge 
                variant="destructive" 
                className="absolute -top-2 -right-2 h-5 w-5 p-0 text-xs"
              >
                {activeFilterCount}
              </Badge>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-4" align="end">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-medium">Filters</h3>
              {activeFilterCount > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    onClearFilters();
                    setIsOpen(false);
                  }}
                  className="text-xs"
                >
                  Clear all
                </Button>
              )}
            </div>
            
            <Separator />
            
            <div className="space-y-4 max-h-80 overflow-y-auto">
              {filters.map((filter, index) => (
                <div key={filter.key}>
                  {renderFilterInput(filter)}
                  {index < filters.length - 1 && <Separator className="mt-4" />}
                </div>
              ))}
            </div>
          </div>
        </PopoverContent>
      </Popover>

      {/* Clear All Button */}
      {activeFilterCount > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearFilters}
          className="text-muted-foreground"
        >
          Clear all
        </Button>
      )}
    </div>
  );
}