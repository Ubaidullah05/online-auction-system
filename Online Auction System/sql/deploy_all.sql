-- deploy_all.sql
-- This script will deploy the entire Online Auction System database schema and PL/SQL packages.

SET SERVEROUTPUT ON;
SET ECHO ON;

PROMPT Running 01_create_tables.sql...
@01_create_tables.sql

PROMPT Running 02_create_sequences.sql...
@02_create_sequences.sql

PROMPT Running 03_create_triggers.sql...
@03_create_triggers.sql

PROMPT Running 04_user_management_pkg.sql...
@04_user_management_pkg.sql

PROMPT Running 05_auction_management_pkg.sql...
@05_auction_management_pkg.sql

PROMPT Running 06_bidding_pkg.sql...
@06_bidding_pkg.sql

PROMPT Running 07_payment_pkg.sql...
@07_payment_pkg.sql

PROMPT Running 08_category_management_pkg.sql...
@08_category_management_pkg.sql

PROMPT All SQL scripts executed successfully.
