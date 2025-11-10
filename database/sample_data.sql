-- database/sample_data.sql
USE hostel_grievance;

-- Insert sample categories
INSERT INTO complaint_categories (name, description, assigned_department) VALUES
('Electrical', 'Electrical issues, power outages, wiring problems', 'Electrical Department'),
('Plumbing', 'Water leaks, pipe issues, drainage problems', 'Plumbing Department'),
('Carpentry', 'Furniture repair, woodwork, fixtures', 'Carpentry Department'),
('Cleaning', 'Sanitation, waste management, cleanliness', 'Housekeeping'),
('Internet', 'Wi-Fi issues, network problems', 'IT Department'),
('Security', 'Safety concerns, security issues', 'Security Department'),
('Common Areas', 'Issues in common spaces, recreation areas', 'Maintenance'),
('Emergency', 'Urgent situations requiring immediate attention', 'Emergency Response');

-- Insert sample admin user
INSERT INTO users (username, email, password, role, name, department) VALUES
('admin', 'admin@vnit.ac.in', '$2a$12$LQv3c1yqBWVHxkd0L6kZrOa7TfE4tLk7YR6aR2dKp6w5cJd7YbWGa', 'admin', 'Hostel Administrator', 'Administration');

-- Insert sample workers
INSERT INTO users (username, email, password, role, name, department, phone) VALUES
('electrician', 'electrician@vnit.ac.in', '$2a$12$LQv3c1yqBWVHxkd0L6kZrOa7TfE4tLk7YR6aR2dKp6w5cJd7YbWGa', 'worker', 'Rajesh Kumar', 'Electrical Department', '9876543210'),
('plumber', 'plumber@vnit.ac.in', '$2a$12$LQv3c1yqBWVHxkd0L6kZrOa7TfE4tLk7YR6aR2dKp6w5cJd7YbWGa', 'worker', 'Suresh Patel', 'Plumbing Department', '9876543211'),
('carpenter', 'carpenter@vnit.ac.in', '$2a$12$LQv3c1yqBWVHxkd0L6kZrOa7TfE4tLk7YR6aR2dKp6w5cJd7YbWGa', 'worker', 'Mohan Singh', 'Carpentry Department', '9876543212');

-- Insert sample student
INSERT INTO users (username, email, password, role, name, hostel_block, room_number) VALUES
('student1', 'student1@vnit.ac.in', '$2a$12$LQv3c1yqBWVHxkd0L6kZrOa7TfE4tLk7YR6aR2dKp6w5cJd7YbWGa', 'student', 'Amit Sharma', 'A Block', 'A-101');