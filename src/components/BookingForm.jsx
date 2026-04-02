
import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Loader2 } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { portfolioServices } from '@/lib/portfolioContent';

export default function BookingForm({ defaultCategory = '' }) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [services, setServices] = useState([]);
  const [showOtherInput, setShowOtherInput] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    service_category: defaultCategory,
    custom_category: '',
    preferred_date: '',
    budget: '',
    message: ''
  });

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const { data, error } = await supabase.from('services').select('name').eq('is_active', true);
        if (error) throw error;
        if (data?.length) {
          setServices(data.map(s => s.name));
          return;
        }
      } catch (error) {
        console.warn('[BookingForm] Falling back to local service list.', error);
      }
      setServices(portfolioServices.map(service => service.title));
    };
    fetchServices();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (value) => {
    if (value === 'Other') {
      setShowOtherInput(true);
      setFormData(prev => ({ ...prev, service_category: 'Other' }));
    } else {
      setShowOtherInput(false);
      setFormData(prev => ({ ...prev, service_category: value, custom_category: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim() || !formData.service_category) {
      toast({ title: "Validation Error", description: "Please fill out all required fields.", variant: "destructive" });
      return;
    }

    const finalCategory = formData.service_category === 'Other' ? formData.custom_category : formData.service_category;
    
    if (formData.service_category === 'Other' && !finalCategory.trim()) {
      toast({ title: "Validation Error", description: "Please specify the service category.", variant: "destructive" });
      return;
    }

    if (formData.budget && isNaN(Number(formData.budget))) {
      toast({ title: "Validation Error", description: "Please enter a valid numeric budget amount.", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        service_category: finalCategory,
        preferred_date: formData.preferred_date,
        budget: formData.budget ? Number(formData.budget) : null,
        message: formData.message
      };

      const { data, error } = await supabase.functions.invoke('submit-booking-form', { body: payload });

      if (error || data?.success === false) throw new Error(error?.message || data?.error || "Submission failed");

      toast({ title: "Thank you!", description: "Your request has been submitted successfully." });
      setFormData({ name: '', email: '', phone: '', service_category: '', custom_category: '', preferred_date: '', budget: '', message: '' });
      setShowOtherInput(false);
    } catch (err) {
      toast({ title: "Submission Failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto py-8 sm:py-12 px-4 sm:px-6 lg:px-8 bg-card text-card-foreground rounded-2xl shadow-sm border border-border">
      <div className="text-center mb-6 sm:mb-8">
        <h2 className="text-2xl sm:text-3xl md:text-4xl font-playfair mb-2 sm:mb-3">Get in Touch</h2>
        <p className="text-sm sm:text-base text-muted-foreground px-2">Let's discuss your next project.</p>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
          <div className="space-y-2">
            <Label htmlFor="name">Name <span className="text-destructive">*</span></Label>
            <Input id="name" name="name" value={formData.name} onChange={handleChange} required disabled={loading} className="bg-background text-foreground min-h-[44px]" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email <span className="text-destructive">*</span></Label>
            <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required disabled={loading} className="bg-background text-foreground min-h-[44px]" />
          </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
          <div className="space-y-2">
            <Label htmlFor="phone">Phone <span className="text-destructive">*</span></Label>
            <Input id="phone" name="phone" type="tel" value={formData.phone} onChange={handleChange} required disabled={loading} className="bg-background text-foreground min-h-[44px]" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="preferred_date">Preferred Date</Label>
            <Input id="preferred_date" name="preferred_date" type="date" value={formData.preferred_date} onChange={handleChange} disabled={loading} className="bg-background text-foreground min-h-[44px]" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
          <div className="space-y-2">
            <Label htmlFor="service_category">Service Category <span className="text-destructive">*</span></Label>
            <Select value={formData.service_category} onValueChange={handleSelectChange} disabled={loading} required>
              <SelectTrigger className="bg-background text-foreground min-h-[44px]">
                <SelectValue placeholder="Select a service" />
              </SelectTrigger>
              <SelectContent>
                {services.map(s => <SelectItem key={s} value={s} className="min-h-[44px]">{s}</SelectItem>)}
                <SelectItem value="Other" className="min-h-[44px]">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="budget">Estimated Budget</Label>
            <div className="currency-input-wrapper">
              <span className="currency-symbol">$</span>
              <Input 
                id="budget" 
                name="budget" 
                type="number" 
                min="0"
                step="0.01"
                value={formData.budget} 
                onChange={handleChange} 
                disabled={loading} 
                className="bg-background text-foreground currency-input min-h-[44px]" 
                placeholder="0.00"
              />
            </div>
          </div>
        </div>

        {showOtherInput && (
          <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
            <Label htmlFor="custom_category">Please specify <span className="text-destructive">*</span></Label>
            <Input id="custom_category" name="custom_category" value={formData.custom_category} onChange={handleChange} required disabled={loading} className="bg-background text-foreground min-h-[44px]" />
          </div>
        )}
        
        <div className="space-y-2">
          <Label htmlFor="message">Message / Vision</Label>
          <Textarea id="message" name="message" value={formData.message} onChange={handleChange} disabled={loading} className="bg-background text-foreground min-h-[120px] resize-none text-base" />
        </div>
        
        <Button type="submit" disabled={loading} className="w-full min-h-[48px] sm:min-h-[52px] text-base sm:text-lg font-medium touch-friendly mt-2">
          {loading ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Submitting...</> : "Submit Request"}
        </Button>
      </form>
    </div>
  );
}
