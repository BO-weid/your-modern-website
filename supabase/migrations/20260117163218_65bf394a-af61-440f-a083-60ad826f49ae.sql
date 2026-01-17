-- Create contact_tasks table for tasks associated with contacts
CREATE TABLE public.contact_tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contact_id UUID NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  due_date TIMESTAMP WITH TIME ZONE,
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed', 'cancelled')),
  assigned_to UUID REFERENCES auth.users(id),
  created_by UUID REFERENCES auth.users(id),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create contact_reminders table for reminders
CREATE TABLE public.contact_reminders (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contact_id UUID NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  remind_at TIMESTAMP WITH TIME ZONE NOT NULL,
  reminder_type TEXT DEFAULT 'manual' CHECK (reminder_type IN ('manual', 'follow_up', 'callback')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'dismissed')),
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create contact_scheduled_activities table for future planned activities
CREATE TABLE public.contact_scheduled_activities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contact_id UUID NOT NULL REFERENCES public.contacts(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('appel', 'reunion', 'visio', 'rdv', 'email', 'autre')),
  title TEXT NOT NULL,
  description TEXT,
  scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
  duration_minutes INTEGER DEFAULT 30,
  location TEXT,
  assigned_to UUID REFERENCES auth.users(id),
  created_by UUID REFERENCES auth.users(id),
  status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'rescheduled')),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.contact_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_scheduled_activities ENABLE ROW LEVEL SECURITY;

-- RLS policies for contact_tasks
CREATE POLICY "Admins can view all tasks" 
ON public.contact_tasks FOR SELECT 
USING (public.is_admin());

CREATE POLICY "Admins can insert tasks" 
ON public.contact_tasks FOR INSERT 
WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update tasks" 
ON public.contact_tasks FOR UPDATE 
USING (public.is_admin());

CREATE POLICY "Admins can delete tasks" 
ON public.contact_tasks FOR DELETE 
USING (public.is_admin());

-- RLS policies for contact_reminders
CREATE POLICY "Admins can view all reminders" 
ON public.contact_reminders FOR SELECT 
USING (public.is_admin());

CREATE POLICY "Admins can insert reminders" 
ON public.contact_reminders FOR INSERT 
WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update reminders" 
ON public.contact_reminders FOR UPDATE 
USING (public.is_admin());

CREATE POLICY "Admins can delete reminders" 
ON public.contact_reminders FOR DELETE 
USING (public.is_admin());

-- RLS policies for contact_scheduled_activities
CREATE POLICY "Admins can view all scheduled activities" 
ON public.contact_scheduled_activities FOR SELECT 
USING (public.is_admin());

CREATE POLICY "Admins can insert scheduled activities" 
ON public.contact_scheduled_activities FOR INSERT 
WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update scheduled activities" 
ON public.contact_scheduled_activities FOR UPDATE 
USING (public.is_admin());

CREATE POLICY "Admins can delete scheduled activities" 
ON public.contact_scheduled_activities FOR DELETE 
USING (public.is_admin());

-- Create triggers for updated_at
CREATE TRIGGER update_contact_tasks_updated_at
BEFORE UPDATE ON public.contact_tasks
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_contact_reminders_updated_at
BEFORE UPDATE ON public.contact_reminders
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_contact_scheduled_activities_updated_at
BEFORE UPDATE ON public.contact_scheduled_activities
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();