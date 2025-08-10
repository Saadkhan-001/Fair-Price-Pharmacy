
'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { PlusCircle, User, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAppSettings, type TeamMember } from '@/context/app-settings-context';
import { useToast } from '@/hooks/use-toast';
import { v4 as uuidv4 } from 'uuid';
import Image from 'next/image';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { IdCard } from '@/components/id-card';

const memberSchema = z.object({
  name: z.string().min(2, 'Name is required.'),
  role: z.string().min(2, 'Role is required.'),
  photo: z.string().optional(),
  bloodGroup: z.string().min(1, 'Blood group is required (e.g., A+, O-).'),
  cnic: z.string().min(13, 'CNIC must be at least 13 digits.').max(15, 'CNIC must be at most 15 characters including dashes.'),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export default function TeamPage() {
  const { settings, updateTeamMembers } = useAppSettings();
  const { toast } = useToast();
  const [isAddMemberOpen, setAddMemberOpen] = useState(false);

  const form = useForm<z.infer<typeof memberSchema>>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      name: '',
      role: '',
      photo: '',
      bloodGroup: '',
      cnic: '',
      phone: '',
      address: '',
    },
  });
  
  const watchedPhoto = form.watch('photo');

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        form.setValue('photo', reader.result as string, { shouldDirty: true });
      };
      reader.readAsDataURL(file);
    }
  };
  
  const onSubmit = (values: z.infer<typeof memberSchema>) => {
    const newMember: TeamMember = {
      ...values,
      id: `EMP-${String(Math.floor(1000 + Math.random() * 9000))}`, // Simple random ID
      photo: values.photo || 'https://placehold.co/400x400.png',
    };
    updateTeamMembers([...settings.teamMembers, newMember]);
    toast({
      title: 'Member Added',
      description: `${newMember.name} has been added to the team.`,
    });
    form.reset();
    setAddMemberOpen(false);
  };
  
  const handleDeleteMember = (memberId: string) => {
    const updatedMembers = settings.teamMembers.filter(member => member.id !== memberId);
    updateTeamMembers(updatedMembers);
     toast({
      title: 'Member Removed',
      description: `The team member has been removed.`,
    });
  }

  return (
    <>
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Team Management</h2>
          <Dialog open={isAddMemberOpen} onOpenChange={setAddMemberOpen}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="mr-2 h-4 w-4" /> Add Member
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Add New Team Member</DialogTitle>
                    <DialogDescription>
                        Fill in the details to create a new ID card.
                    </DialogDescription>
                </DialogHeader>
                 <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                         <div className="grid grid-cols-2 gap-4">
                           <FormField
                              control={form.control}
                              name="name"
                              render={({ field }) => (
                                  <FormItem>
                                  <FormLabel>Full Name</FormLabel>
                                  <FormControl><Input placeholder="e.g., John Doe" {...field} /></FormControl>
                                  <FormMessage />
                                  </FormItem>
                              )}
                          />
                           <FormField
                              control={form.control}
                              name="role"
                              render={({ field }) => (
                                  <FormItem>
                                  <FormLabel>Role</FormLabel>
                                  <FormControl><Input placeholder="e.g., Pharmacist" {...field} /></FormControl>
                                  <FormMessage />
                                  </FormItem>
                              )}
                          />
                        </div>
                         <div className="grid grid-cols-2 gap-4">
                             <FormField
                                control={form.control}
                                name="cnic"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>CNIC</FormLabel>
                                    <FormControl><Input placeholder="12345-6789012-3" {...field} /></FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="bloodGroup"
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Blood Group</FormLabel>
                                    <FormControl><Input placeholder="e.g., O+" {...field} /></FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                         <FormField
                            control={form.control}
                            name="phone"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Phone Number</FormLabel>
                                <FormControl><Input placeholder="e.g., 0300-1234567" {...field} /></FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                          />
                           <FormField
                            control={form.control}
                            name="address"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Address</FormLabel>
                                <FormControl><Input placeholder="e.g., 123 Main St, City" {...field} /></FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                          />
                         <FormField
                            control={form.control}
                            name="photo"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>Photo</FormLabel>
                                <div className="flex items-center gap-4">
                                    {watchedPhoto ? (
                                        <Image src={watchedPhoto} alt="Member photo" width={80} height={100} className="rounded-md object-cover" />
                                    ) : (
                                        <div className="w-20 h-[100px] bg-muted rounded-md flex items-center justify-center text-muted-foreground">
                                           <ImageIcon size={32}/>
                                        </div>
                                    )}
                                    <FormControl>
                                        <Input id="photo-upload" type="file" className="hidden" onChange={handleImageChange} accept="image/*" />
                                    </FormControl>
                                    <Button type="button" asChild variant="outline">
                                        <label htmlFor="photo-upload">Choose File</label>
                                    </Button>
                                </div>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                         <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setAddMemberOpen(false)}>Cancel</Button>
                            <Button type="submit">Create ID Card</Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
          </Dialog>
        </div>
        
        <Card>
            <CardHeader>
                <CardTitle>Team ID Cards</CardTitle>
                <CardDescription>View and print ID cards for all team members.</CardDescription>
            </CardHeader>
            <CardContent>
                {settings.teamMembers && settings.teamMembers.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                        {settings.teamMembers.map((member) => (
                           <IdCard key={member.id} member={member} onDelete={() => handleDeleteMember(member.id)} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12 text-muted-foreground">
                        <User className="mx-auto h-12 w-12" />
                        <p className="mt-4">No team members found.</p>
                        <p>Click "Add Member" to create an ID card.</p>
                    </div>
                )}
            </CardContent>
        </Card>

      </div>
    </>
  );
}
