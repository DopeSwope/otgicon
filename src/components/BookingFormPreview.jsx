
import React from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

export default function BookingFormPreview({ fields }) {
  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-sm max-w-lg mx-auto">
      <h3 className="text-xl font-playfair font-bold mb-6">Booking Preview</h3>
      <div className="space-y-4">
        {fields.map((field) => (
          <div key={field.id} className="space-y-2">
            <Label>
              {field.name} {field.is_required && <span className="text-destructive">*</span>}
            </Label>
            
            {field.type === 'text' || field.type === 'email' || field.type === 'phone' || field.type === 'date' ? (
              <Input type={field.type === 'date' ? 'date' : 'text'} placeholder={`Enter ${field.name.toLowerCase()}`} disabled />
            ) : field.type === 'textarea' ? (
              <Textarea placeholder={`Enter ${field.name.toLowerCase()}`} disabled rows={3} />
            ) : field.type === 'dropdown' ? (
              <Select disabled>
                <SelectTrigger><SelectValue placeholder={`Select ${field.name.toLowerCase()}`} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="placeholder">Placeholder</SelectItem>
                </SelectContent>
              </Select>
            ) : field.type === 'checkbox' ? (
              <div className="space-y-2">
                {(Array.isArray(field.options) ? field.options : ['Option 1', 'Option 2']).map((opt, i) => (
                  <div key={i} className="flex items-center space-x-2">
                    <Checkbox disabled id={`${field.id}-${i}`} />
                    <Label htmlFor={`${field.id}-${i}`} className="font-normal">{opt}</Label>
                  </div>
                ))}
              </div>
            ) : null}

            {field.help_text && <p className="text-xs text-muted-foreground">{field.help_text}</p>}
          </div>
        ))}
        <Button className="w-full mt-4" disabled>Submit Request</Button>
      </div>
    </div>
  );
}
