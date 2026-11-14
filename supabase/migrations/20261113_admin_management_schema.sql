-- ============================================================================
-- MACHINA AI PREDICTIVE MAINTENANCE - ADMIN, WORKER, MISSION, DEPT EXTENSION
-- ============================================================================

-- 1. DEPARTMENTS TABLE
CREATE TABLE IF NOT EXISTS public.departments (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    head_name VARCHAR(100),
    contact_email VARCHAR(150),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. ADMINS TABLE
CREATE TABLE IF NOT EXISTS public.admins (
    admin_id VARCHAR(50) PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    phone VARCHAR(50),
    role VARCHAR(50) DEFAULT 'Factory Manager', -- 'Super Admin', 'Factory Manager', 'Maintenance Lead'
    department_id VARCHAR(50) REFERENCES public.departments(id) ON DELETE SET NULL,
    status VARCHAR(50) DEFAULT 'Active', -- 'Active', 'Suspended', 'On Leave'
    profile_details TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. WORKERS TABLE
CREATE TABLE IF NOT EXISTS public.workers (
    worker_id VARCHAR(50) PRIMARY KEY,
    worker_name VARCHAR(150) NOT NULL,
    email VARCHAR(150),
    phone VARCHAR(50),
    department_id VARCHAR(50) REFERENCES public.departments(id) ON DELETE SET NULL,
    designation VARCHAR(100) DEFAULT 'Mechanical Technician',
    skills TEXT,
    experience_years NUMERIC(4,1) DEFAULT 3.0,
    shift_timing VARCHAR(50) DEFAULT 'Morning (06:00 - 14:00)',
    joining_date DATE DEFAULT CURRENT_DATE,
    availability_status VARCHAR(50) DEFAULT 'Available', -- 'Available', 'On Mission', 'On Leave'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. MISSIONS / TASKS TABLE
CREATE TABLE IF NOT EXISTS public.missions (
    mission_id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    assigned_machine_id VARCHAR(50) REFERENCES public.machine(machine_id) ON DELETE SET NULL,
    assigned_worker_id VARCHAR(50) REFERENCES public.workers(worker_id) ON DELETE SET NULL,
    priority VARCHAR(50) DEFAULT 'Medium', -- 'Low', 'Medium', 'High', 'Emergency'
    start_date DATE DEFAULT CURRENT_DATE,
    due_date DATE,
    status VARCHAR(50) DEFAULT 'Pending', -- 'Pending', 'Assigned', 'In Progress', 'Completed', 'Overdue', 'Cancelled'
    completion_pct INTEGER DEFAULT 0 CHECK (completion_pct >= 0 AND completion_pct <= 100),
    admin_remarks TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. NOTIFICATIONS & ANNOUNCEMENTS TABLE
CREATE TABLE IF NOT EXISTS public.notifications (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    target_type VARCHAR(50) DEFAULT 'all', -- 'all', 'department', 'worker', 'admin'
    target_id VARCHAR(50),
    is_read BOOLEAN DEFAULT false,
    severity VARCHAR(50) DEFAULT 'info', -- 'info', 'warning', 'critical'
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. EXTEND MACHINE TABLE FOR ADVANCED ATTRIBUTES
ALTER TABLE public.machine 
    ADD COLUMN IF NOT EXISTS manufacturer VARCHAR(100),
    ADD COLUMN IF NOT EXISTS model_number VARCHAR(100),
    ADD COLUMN IF NOT EXISTS serial_number VARCHAR(100),
    ADD COLUMN IF NOT EXISTS installation_date DATE,
    ADD COLUMN IF NOT EXISTS department_id VARCHAR(50),
    ADD COLUMN IF NOT EXISTS assigned_worker_id VARCHAR(50);

-- 7. EXTEND SENSOR_THRESHOLDS FOR RPM
ALTER TABLE public.sensor_thresholds
    ADD COLUMN IF NOT EXISTS rpm_min INTEGER DEFAULT 500,
    ADD COLUMN IF NOT EXISTS rpm_max INTEGER DEFAULT 4000;

-- 8. INDEXES & RLS
CREATE INDEX IF NOT EXISTS idx_workers_dept ON public.workers(department_id);
CREATE INDEX IF NOT EXISTS idx_missions_status ON public.missions(status);
CREATE INDEX IF NOT EXISTS idx_missions_worker ON public.missions(assigned_worker_id);
CREATE INDEX IF NOT EXISTS idx_missions_machine ON public.missions(assigned_machine_id);

ALTER TABLE public.departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.missions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow anon select on departments') THEN
        CREATE POLICY "Allow anon select on departments" ON public.departments FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow anon all on departments') THEN
        CREATE POLICY "Allow anon all on departments" ON public.departments FOR ALL USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow anon select on admins') THEN
        CREATE POLICY "Allow anon select on admins" ON public.admins FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow anon all on admins') THEN
        CREATE POLICY "Allow anon all on admins" ON public.admins FOR ALL USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow anon select on workers') THEN
        CREATE POLICY "Allow anon select on workers" ON public.workers FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow anon all on workers') THEN
        CREATE POLICY "Allow anon all on workers" ON public.workers FOR ALL USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow anon select on missions') THEN
        CREATE POLICY "Allow anon select on missions" ON public.missions FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow anon all on missions') THEN
        CREATE POLICY "Allow anon all on missions" ON public.missions FOR ALL USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow anon all on notifications') THEN
        CREATE POLICY "Allow anon all on notifications" ON public.notifications FOR ALL USING (true);
    END IF;
END $$;
