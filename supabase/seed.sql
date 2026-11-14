-- ============================================================================
-- MACHINA AI PREDICTIVE MAINTENANCE - INITIAL SEED DATA
-- Preserves the exact 4 reference machines, initial thresholds, alerts & logs
-- ============================================================================

-- 1. SEED MACHINES (Exact reference values)
INSERT INTO public.machine (machine_id, machine_name, machine_type, location, status, health_score)
VALUES
    ('M-001', 'CNC Machine #M-001', 'CNC Machine', 'Sector 4 - Machining Cell A', 'Healthy', 96.0),
    ('M-002', 'Conveyor Belt #M-002', 'Conveyor Belt', 'Sector 4 - Assembly Line 1', 'Healthy', 93.0),
    ('M-003', 'Air Compressor #M-003', 'Air Compressor', 'Sector 4 - Utility Room', 'Check Soon', 78.0),
    ('M-004', 'Water Pump #M-004', 'Water Pump', 'Sector 4 - Cooling Tower B', 'Critical', 65.0)
ON CONFLICT (machine_id) DO UPDATE SET
    machine_name = EXCLUDED.machine_name,
    status = EXCLUDED.status,
    health_score = EXCLUDED.health_score;

-- 2. SEED SENSOR THRESHOLDS
INSERT INTO public.sensor_thresholds (machine_id, temperature_warning, temperature_critical, vibration_warning, vibration_critical, pressure_min, pressure_max)
VALUES
    ('M-001', 50.0, 65.0, 1.5, 2.5, 4.0, 8.0),
    ('M-002', 45.0, 60.0, 2.0, 3.0, 1.5, 4.0),
    ('M-003', 70.0, 80.0, 2.5, 3.5, 5.0, 9.0),
    ('M-004', 75.0, 85.0, 2.6, 3.2, 3.0, 6.5)
ON CONFLICT (machine_id) DO UPDATE SET
    temperature_critical = EXCLUDED.temperature_critical,
    vibration_critical = EXCLUDED.vibration_critical;

-- 3. SEED INITIAL RECENT TELEMETRY
INSERT INTO public.telemetry (machine_id, temperature, vibration, pressure, rpm, recorded_at)
VALUES
    ('M-001', 42.0, 0.8, 6.0, 3200, NOW() - INTERVAL '5 minutes'),
    ('M-002', 38.0, 1.4, 2.1, 920, NOW() - INTERVAL '4 minutes'),
    ('M-003', 68.0, 2.8, 7.2, 1750, NOW() - INTERVAL '3 minutes'),
    ('M-004', 86.4, 3.4, 4.8, 1450, NOW() - INTERVAL '1 minute');

-- 4. SEED INITIAL ALERTS (Matches current active alerts)
INSERT INTO public.alerts (machine_id, alert_type, severity, message, status, created_at)
VALUES
    ('M-004', 'Overtemperature', 'critical', 'Bearing temperature 86.4°C exceeds 85°C critical threshold. Risk of seal seizure.', 'active', NOW() - INTERVAL '45 minutes'),
    ('M-002', 'Vibration Harmonic', 'warning', 'Vibration sensor detecting 2.8 mm/s radial oscillation on primary roller drive.', 'active', NOW() - INTERVAL '80 minutes'),
    ('M-001', 'Routine Lubrication', 'info', 'Routine lubrication and spindle calibration scheduled for shift changeover.', 'active', NOW() - INTERVAL '150 minutes');

-- 5. SEED INITIAL PREDICTIONS (SNS Workbench AI Workflow output)
INSERT INTO public.predictions (machine_id, predicted_issue, probability, recommended_action, prediction_time)
VALUES
    ('M-004', 'Impeller seal failure & drive bearing overheating', 92.4, 'Isolate power, bleed pressure, inspect inlet filter & replace bearing seals.', NOW() - INTERVAL '10 minutes'),
    ('M-003', 'Compressor belt slackening and valve flutter', 68.0, 'Inspect belt tension, re-torque foundation bolts, check intake filter.', NOW() - INTERVAL '30 minutes'),
    ('M-002', 'Minor roller misalignment', 24.0, 'Inspect belt tracking during next planned changeover.', NOW() - INTERVAL '60 minutes'),
    ('M-001', 'Normal operation - optimal spindle alignment', 5.0, 'Continue routine preventive maintenance cycle.', NOW() - INTERVAL '120 minutes');

-- 6. SEED MAINTENANCE LOGS
INSERT INTO public.maintenance_logs (machine_id, maintenance_type, description, technician, maintenance_date, status)
VALUES
    ('M-004', 'Corrective Inspection', 'Overtemperature investigation and seal clearance diagnostic', 'T. Ramesh', CURRENT_DATE, 'In Progress'),
    ('M-002', 'Diagnostic Check', 'Vibration harmonic frequency analysis on drive motor', 'K. Patel', CURRENT_DATE - 1, 'Scheduled'),
    ('M-001', 'Preventive Maintenance', 'Axis lubrication & OEM spindle micrometer calibration', 'S. Kumar', CURRENT_DATE - 3, 'Completed'),
    ('M-003', 'Inspection', 'Drive belt tension testing & air receiver condensate bleed', 'T. Ramesh', CURRENT_DATE - 5, 'Completed'),
    ('M-002', 'Alignment', 'Conveyor tracking roller realigned to +/- 0.5mm tolerance', 'K. Patel', CURRENT_DATE - 8, 'Completed');
