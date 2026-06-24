'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  ArrowLeft, ArrowRight, Check, Zap, Rocket, Timer, Settings, PartyPopper, LogIn,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  startProjectStep1Schema, startProjectStep2Schema,
  type StartProjectStep1Data, type StartProjectStep2Data,
} from '@/lib/validations';
import { PROJECT_CATEGORIES, PROJECT_TYPES } from '@/lib/constants';
import { submitProjectRequest } from '@/lib/actions/start-project';
import { cn } from '@/lib/utils';

const iconMap = { Zap, Rocket, Timer, Settings } as Record<string, React.ComponentType<{ className?: string }>>;

export default function StartProjectPage() {
  const [step, setStep] = useState(1);
  const [step1Data, setStep1Data] = useState<StartProjectStep1Data | null>(null);
  const [step2Data, setStep2Data] = useState<StartProjectStep2Data | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<{ leadId: string } | null>(null);
  const [agreed, setAgreed] = useState(false);

  // Step 1 form
  const form1 = useForm<StartProjectStep1Data>({
    resolver: zodResolver(startProjectStep1Schema),
    defaultValues: step1Data || undefined,
  });

  // Step 2 form
  const form2 = useForm<StartProjectStep2Data>({
    resolver: zodResolver(startProjectStep2Schema),
    defaultValues: step2Data || undefined,
  });

  const handleStep1 = (data: StartProjectStep1Data) => {
    setStep1Data(data);
    setStep(2);
  };

  const handleStep2 = (data: StartProjectStep2Data) => {
    setStep2Data(data);
    setStep(3);
  };

  const handleSubmit = async () => {
    if (!step1Data || !step2Data || !agreed) return;
    setLoading(true);

    const result = await submitProjectRequest({
      ...step1Data,
      ...step2Data,
    });

    if (result.error) {
      toast.error(result.error);
    } else if (result.success && result.leadId) {
      setSuccess({ leadId: result.leadId });
    }
    setLoading(false);
  };

  if (success) {
    return (
      <div className="pt-24 pb-20 min-h-screen flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mx-auto max-w-md text-center px-4"
        >
          <div className="flex items-center justify-center h-20 w-20 rounded-full bg-emerald-100 dark:bg-emerald-900/30 mx-auto mb-6">
            <PartyPopper className="h-10 w-10 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h1 className="font-heading text-3xl font-bold mb-3">Project Request Received!</h1>
          <p className="text-muted-foreground mb-2">
            Your project request has been submitted successfully. Our team will review it and get back to you soon.
          </p>
          <div className="rounded-xl bg-muted/50 border border-border/50 p-4 my-6">
            <p className="text-xs text-muted-foreground mb-1">Reference Number</p>
            <p className="font-mono text-sm font-medium text-foreground">
              {success.leadId.slice(0, 8).toUpperCase()}
            </p>
          </div>
          <Button render={<Link href="/auth/login" />} className="bg-primary hover:bg-primary/90 rounded-full px-8">
            <span className="flex items-center gap-2">
              <LogIn className="h-4 w-4" />
              Login to Track Your Project
            </span>
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 min-h-screen">
      <div className="mx-auto max-w-2xl px-4 sm:px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <Badge variant="secondary" className="mb-4">Get Started</Badge>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-foreground mb-3">
            Start Your Project
          </h1>
          <p className="text-muted-foreground">
            Fill in your details and we&apos;ll get back to you within 24 hours.
          </p>
        </motion.div>

        {/* Progress steps */}
        <div className="flex items-center justify-center gap-2 mb-10">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={cn(
                'flex items-center justify-center h-8 w-8 rounded-full text-sm font-medium transition-all',
                step === s ? 'bg-primary text-primary-foreground scale-110' :
                  step > s ? 'bg-primary/20 text-primary' :
                    'bg-muted text-muted-foreground'
              )}>
                {step > s ? <Check className="h-4 w-4" /> : s}
              </div>
              {s < 3 && (
                <div className={cn(
                  'h-0.5 w-12 sm:w-20 rounded-full transition-colors',
                  step > s ? 'bg-primary/40' : 'bg-muted'
                )} />
              )}
            </div>
          ))}
        </div>

        {/* Form card */}
        <Card className="border-border/50 shadow-lg">
          <CardContent className="p-6 sm:p-8">
            <AnimatePresence mode="wait">
              {/* Step 1: Personal Details */}
              {step === 1 && (
                <motion.form
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  onSubmit={form1.handleSubmit(handleStep1)}
                  className="space-y-5"
                >
                  <div>
                    <h2 className="font-heading text-xl font-semibold mb-1">Personal Details</h2>
                    <p className="text-sm text-muted-foreground">Tell us about yourself</p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name *</Label>
                    <Input id="fullName" placeholder="John Doe" {...form1.register('fullName')} />
                    {form1.formState.errors.fullName && <p className="text-xs text-destructive">{form1.formState.errors.fullName.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="collegeName">College Name *</Label>
                    <Input id="collegeName" placeholder="MRDU, Hyderabad" {...form1.register('collegeName')} />
                    {form1.formState.errors.collegeName && <p className="text-xs text-destructive">{form1.formState.errors.collegeName.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input id="phone" placeholder="+91 98765 43210" {...form1.register('phone')} />
                    {form1.formState.errors.phone && <p className="text-xs text-destructive">{form1.formState.errors.phone.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input id="email" type="email" placeholder="you@email.com" {...form1.register('email')} />
                    {form1.formState.errors.email && <p className="text-xs text-destructive">{form1.formState.errors.email.message}</p>}
                  </div>

                  <div className="flex justify-end pt-2">
                    <Button type="submit" className="bg-primary hover:bg-primary/90 rounded-full px-8">
                      Next <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </motion.form>
              )}

              {/* Step 2: Project Details */}
              {step === 2 && (
                <motion.form
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  onSubmit={form2.handleSubmit(handleStep2)}
                  className="space-y-5"
                >
                  <div>
                    <h2 className="font-heading text-xl font-semibold mb-1">Project Details</h2>
                    <p className="text-sm text-muted-foreground">Tell us about your project</p>
                  </div>

                  <div className="space-y-2">
                    <Label>Project Category *</Label>
                    <Select
                      value={form2.watch('category') || ""}
                      onValueChange={(v) => form2.setValue('category', v as StartProjectStep2Data['category'], { shouldValidate: true })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                      <SelectContent>
                        {PROJECT_CATEGORIES.map((cat) => (
                          <SelectItem key={cat.value} value={cat.value}>
                            {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form2.formState.errors.category && <p className="text-xs text-destructive">{form2.formState.errors.category.message}</p>}
                  </div>

                  {form2.watch('category') === 'other' && (
                    <div className="space-y-2">
                      <Label htmlFor="customCategory">Specify Category</Label>
                      <Input id="customCategory" placeholder="e.g., Blockchain, AR/VR" {...form2.register('customCategory')} />
                    </div>
                  )}

                  <div className="space-y-3">
                    <Label>Project Type *</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {PROJECT_TYPES.map((type) => {
                        const Icon = iconMap[type.icon] || Zap;
                        const isSelected = form2.watch('projectType') === type.value;
                        return (
                          <button
                            key={type.value}
                            type="button"
                            onClick={() => form2.setValue('projectType', type.value, { shouldValidate: true })}
                            className={cn(
                              'flex items-start gap-3 p-4 rounded-xl border text-left transition-all',
                              isSelected
                                ? 'border-primary bg-primary/5 ring-1 ring-primary'
                                : 'border-border/50 hover:border-primary/30'
                            )}
                          >
                            <div className={cn(
                              'flex items-center justify-center h-10 w-10 rounded-lg shrink-0',
                              isSelected ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                            )}>
                              <Icon className="h-5 w-5" />
                            </div>
                            <div>
                              <div className="text-sm font-medium">{type.label}</div>
                              <div className="text-xs text-muted-foreground">{type.description}</div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    {form2.formState.errors.projectType && <p className="text-xs text-destructive">{form2.formState.errors.projectType.message}</p>}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">Project Description (Optional)</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe your project requirements, features, and any specific technologies you'd like us to use..."
                      rows={4}
                      {...form2.register('description')}
                    />
                  </div>

                  <div className="flex justify-between pt-2">
                    <Button type="button" variant="outline" onClick={() => setStep(1)} className="rounded-full">
                      <ArrowLeft className="mr-2 h-4 w-4" /> Back
                    </Button>
                    <Button type="submit" className="bg-primary hover:bg-primary/90 rounded-full px-8">
                      Next <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </motion.form>
              )}

              {/* Step 3: Review & Submit */}
              {step === 3 && step1Data && step2Data && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-5"
                >
                  <div>
                    <h2 className="font-heading text-xl font-semibold mb-1">Review & Submit</h2>
                    <p className="text-sm text-muted-foreground">Confirm your details before submitting</p>
                  </div>

                  <div className="rounded-xl bg-muted/30 border border-border/50 divide-y divide-border/50">
                    <div className="p-4">
                      <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Personal Details</h3>
                      <div className="grid grid-cols-2 gap-y-2 text-sm">
                        <span className="text-muted-foreground">Name</span>
                        <span className="font-medium">{step1Data.fullName}</span>
                        <span className="text-muted-foreground">College</span>
                        <span className="font-medium">{step1Data.collegeName}</span>
                        <span className="text-muted-foreground">Phone</span>
                        <span className="font-medium">{step1Data.phone}</span>
                        <span className="text-muted-foreground">Email</span>
                        <span className="font-medium">{step1Data.email}</span>
                      </div>
                    </div>
                    <div className="p-4">
                      <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">Project Details</h3>
                      <div className="grid grid-cols-2 gap-y-2 text-sm">
                        <span className="text-muted-foreground">Category</span>
                        <span className="font-medium">
                          {PROJECT_CATEGORIES.find((c) => c.value === step2Data.category)?.label}
                          {step2Data.customCategory && ` — ${step2Data.customCategory}`}
                        </span>
                        <span className="text-muted-foreground">Type</span>
                        <span className="font-medium">
                          {PROJECT_TYPES.find((t) => t.value === step2Data.projectType)?.label}
                        </span>
                        {step2Data.description && (
                          <>
                            <span className="text-muted-foreground">Description</span>
                            <span className="font-medium">{step2Data.description}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="terms"
                      checked={agreed}
                      onCheckedChange={(v) => setAgreed(v as boolean)}
                    />
                    <Label htmlFor="terms" className="text-sm text-muted-foreground leading-relaxed cursor-pointer">
                      I agree that Innovation Labs can use my information to contact me regarding my project request.
                    </Label>
                  </div>

                  <div className="flex justify-between pt-2">
                    <Button type="button" variant="outline" onClick={() => setStep(2)} className="rounded-full">
                      <ArrowLeft className="mr-2 h-4 w-4" /> Back
                    </Button>
                    <Button
                      onClick={handleSubmit}
                      disabled={loading || !agreed}
                      className="bg-primary hover:bg-primary/90 rounded-full px-8"
                    >
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Submitting...
                        </span>
                      ) : (
                        'Submit Request'
                      )}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
