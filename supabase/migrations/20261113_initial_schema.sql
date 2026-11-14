-- ============================================================================
-- MACHINA AI PREDICTIVE MAINTENANCE - SUPABASE SCHEMA MIGRATION
-- Tables: machine, telemetry, alerts, predictions, maintenance_logs, sensor_thresholds
-- ============================================================================

-- 1. MACHINES TABLE
CREATE TABLE IF NOT EXISTS public.machine (
    machine_id VARCHAR(50) PRIMARY KEY,
    machine_name VARCHAR(150) NOT NULL,
    machine_type VARCHAR(100) NOT NULL,
    location VARCHAR(100) DEFAULT 'Sector 4 - Production Floor',
    status VARCHAR(50) DEFAULT 'Healthy', -- 'Healthy', 'Check Soon', 'Critical'
    health_score NUMERIC(5,2) DEFAULT 95.0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. SENSOR THRESHOLDS TABLE
CREATE TABLE IF NOT EXISTS public.sensor_thresholds (
    machine_id VARCHAR(50) PRIMARY KEY REFERENCES public.machine(machine_id) ON DELETE CASCADE,
    temperature_warning NUMERIC(5,2) DEFAULT 75.0,
    temperature_critical NUMERIC(5,2) DEFAULT 85.0,
    vibration_warning NUMERIC(5,2) DEFAULT 2.5,
    vibration_critical NUMERIC(5,2) DEFAULT 3.2,
    pressure_min NUMERIC(5,2) DEFAULT 2.0,
    pressure_max NUMERIC(5,2) DEFAULT 8.0,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. TELEMETRY TABLE
CREATE TABLE IF NOT EXISTS public.telemetry (
    id BIGSERIAL PRIMARY KEY,
    machine_id VARCHAR(50) NOT NULL REFERENCES public.machine(machine_id) ON DELETE CASCADE,
    temperature NUMERIC(5,2) NOT NULL,
    vibration NUMERIC(5,2) NOT NULL,
    pressure NUMERIC(5,2) NOT NULL,
    rpm INTEGER NOT NULL,
    recorded_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. ALERTS TABLE
CREATE TABLE IF NOT EXISTS public.alerts (
    id BIGSERIAL PRIMARY KEY,
    machine_id VARCHAR(50) NOT NULL REFERENCES public.machine(machine_id) ON DELETE CASCADE,
    alert_type VARCHAR(100) NOT NULL,
    severity VARCHAR(50) NOT NULL, -- 'critical', 'warning', 'info'
    message TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'active', -- 'active', 'acknowledged', 'resolved'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    acknowledged_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ
);

-- 5. PREDICTIONS TABLE (AI Workflow results from SNS Workbench)
CREATE TABLE IF NOT EXISTS public.predictions (
    id BIGSERIAL PRIMARY KEY,
    machine_id VARCHAR(50) NOT NULL REFERENCES public.machine(machine_id) ON DELETE CASCADE,
    predicted_issue TEXT,
    probability NUMERIC(5,2) DEFAULT 0.0,
    recommended_action TEXT,
    prediction_time TIMESTAMPTZ DEFAULT NOW()
);

-- 6. MAINTENANCE LOGS TABLE
CREATE TABLE IF NOT EXISTS public.maintenance_logs (
    id BIGSERIAL PRIMARY KEY,
    machine_id VARCHAR(50) NOT NULL REFERENCES public.machine(machine_id) ON DELETE CASCADE,
    maintenance_type VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    technician VARCHAR(100) NOT NULL,
    maintenance_date DATE DEFAULT CURRENT_DATE,
    status VARCHAR(50) DEFAULT 'Completed' -- 'Completed', 'In Progress', 'Scheduled'
);

-- ─── INDEXES FOR REALTIME QUERY PERFORMANCE ──────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_telemetry_machine_time ON public.telemetry(machine_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_alerts_machine_status ON public.alerts(machine_id, status);
CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON public.alerts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_predictions_machine ON public.predictions(machine_id, prediction_time DESC);
CREATE INDEX IF NOT EXISTS idx_maintenance_machine ON public.maintenance_logs(machine_id, maintenance_date DESC);

-- ─── ROW LEVEL SECURITY (RLS) POLICIES ───────────────────────────────────────
ALTER TABLE public.machine ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sensor_thresholds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.telemetry ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_logs ENABLE ROW LEVEL SECURITY;

-- Allow public / anon read access for dashboard view
DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow anon select on machine') THEN
        CREATE POLICY "Allow anon select on machine" ON public.machine FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow anon select on sensor_thresholds') THEN
        CREATE POLICY "Allow anon select on sensor_thresholds" ON public.sensor_thresholds FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow anon select on telemetry') THEN
        CREATE POLICY "Allow anon select on telemetry" ON public.telemetry FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow anon select on alerts') THEN
        CREATE POLICY "Allow anon select on alerts" ON public.alerts FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow anon select on predictions') THEN
        CREATE POLICY "Allow anon select on predictions" ON public.predictions FOR SELECT USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow anon select on maintenance_logs') THEN
        CREATE POLICY "Allow anon select on maintenance_logs" ON public.maintenance_logs FOR SELECT USING (true);
    END IF;

    -- Allow anon insert for telemetry & alerts
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow anon insert on telemetry') THEN
        CREATE POLICY "Allow anon insert on telemetry" ON public.telemetry FOR INSERT WITH CHECK (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow anon update on alerts') THEN
        CREATE POLICY "Allow anon update on alerts" ON public.alerts FOR UPDATE USING (true);
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE policyname = 'Allow anon insert on predictions') THEN
        CREATE POLICY "Allow anon insert on predictions" ON public.predictions FOR INSERT WITH CHECK (true);
    END IF;
END $$;
