-- Migration 002: Add B-tree and FULLTEXT indexes on search, filter, and sort columns
-- Compatible with MySQL 5.7+, MySQL 8.0+, and MariaDB 10.4+

ALTER TABLE admins
  ADD INDEX idx_admins_full_name (full_name);

ALTER TABLE customers
  ADD INDEX idx_customers_name (name),
  ADD INDEX idx_customers_phone (phone),
  ADD INDEX idx_customers_updated_id (updated_at, id);

ALTER TABLE services
  ADD INDEX idx_services_title (title),
  ADD INDEX idx_services_featured_active (is_featured, is_active, display_order),
  ADD FULLTEXT INDEX ft_services_search (title, short_description, target_customers);

ALTER TABLE products
  ADD INDEX idx_products_name (name),
  ADD INDEX idx_products_category (category),
  ADD INDEX idx_products_featured_active (is_featured, is_active, display_order),
  ADD FULLTEXT INDEX ft_products_search (name, category, tagline, description);

ALTER TABLE portfolio_projects
  ADD INDEX idx_portfolio_title (title),
  ADD INDEX idx_portfolio_cat_active (category, is_active, display_order),
  ADD INDEX idx_portfolio_demo_active (is_demo, is_active),
  ADD FULLTEXT INDEX ft_portfolio_search (title, category, description);

ALTER TABLE enquiries
  ADD INDEX idx_enquiries_name (name),
  ADD INDEX idx_enquiries_org (organisation),
  ADD INDEX idx_enquiries_service_name (service_name),
  ADD INDEX idx_enquiries_status_type_created (status, enquiry_type, created_at),
  ADD FULLTEXT INDEX ft_enquiries_search (reference_code, name, email, organisation, service_name, message);

ALTER TABLE quotations
  ADD INDEX idx_quotations_client_name (client_name),
  ADD INDEX idx_quotations_org (organisation),
  ADD INDEX idx_quotations_service_name (service_name),
  ADD INDEX idx_quotations_status_created (status, created_at),
  ADD FULLTEXT INDEX ft_quotations_search (quote_number, client_name, client_email, organisation, service_name, requirements);

ALTER TABLE activity_logs
  ADD INDEX idx_activity_action (action);
