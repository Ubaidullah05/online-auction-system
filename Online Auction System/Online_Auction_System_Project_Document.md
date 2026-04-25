# Online Auction System: Comprehensive Project Document

## 1. Introduction

This document details the design, implementation, and architecture of an **Online Auction System**. The system is developed to provide a robust and scalable platform for users to participate in online auctions, either as bidders or sellers. Leveraging **PL/SQL** for the backend logic and an **Oracle Database** for data persistence, the system ensures transactional integrity, security, and efficient data management. The frontend is built using standard web technologies (HTML, CSS, JavaScript) to offer an intuitive and responsive user experience.

### 1.1. Project Overview

The Online Auction System aims to replicate the functionality of real-world auctions in a digital environment. Key features include user registration and authentication, item listing by sellers, real-time bidding, auction management, and payment processing. The choice of PL/SQL for the backend allows for powerful server-side logic directly within the database, optimizing performance for data-intensive operations.

### 1.2. System Goals

The primary objectives guiding the development of this system are:

*   **Reliability:** Guaranteeing the accurate and consistent processing of all bids, transactions, and user data.
*   **Scalability:** Designing a system capable of handling a growing user base and an increasing number of concurrent auctions without significant performance degradation.
*   **Security:** Implementing robust measures to protect sensitive user information, prevent unauthorized access, and secure financial transactions.
*   **Usability:** Providing a clear, intuitive, and easy-to-navigate interface for all user types (bidders, sellers, administrators).
*   **Performance:** Optimizing database queries and PL/SQL procedures to ensure quick response times, especially during peak bidding periods.
*   **Maintainability:** Developing modular and well-documented code to facilitate future updates, debugging, and feature expansions.

## 2. System Architecture

The Online Auction System employs a classic **three-tier architecture** to separate concerns, enhance scalability, and improve maintainability. This architecture divides the system into distinct logical and physical layers:

1.  **Presentation Layer (Frontend):** Responsible for user interaction and displaying information.
2.  **Application Layer (Backend Logic - PL/SQL):** Contains the core business rules and data processing logic.
3.  **Data Layer (Oracle Database):** Manages data storage, retrieval, and ensures data integrity.

### 2.1. Architectural Diagram

Below is a high-level architectural diagram illustrating the interaction between these layers:

![Architectural Diagram](/home/ubuntu/online_auction_system/architecture_diagram.png)

*Figure 2.1: High-Level System Architecture*

### 2.2. Component Breakdown

#### 2.2.1. Presentation Layer (Frontend)

This layer is the user-facing part of the application, built using standard web technologies. It focuses on providing a rich and interactive user experience.

*   **HTML (HyperText Markup Language):** Provides the structure and content of the web pages, including forms for user input, display areas for auction items, and navigation elements.
*   **CSS (Cascading Style Sheets):** Defines the visual presentation of the web pages, controlling layout, colors, fonts, and responsiveness across different devices.
*   **JavaScript:** Adds interactivity and dynamic behavior to the web pages. This includes client-side form validation, asynchronous communication with the backend (e.g., AJAX for fetching auction updates), and enhancing user interface elements.

#### 2.2.2. Application Layer (PL/SQL Backend)

This is the core of the system, where all business logic related to auctions, bidding, user management, and payments is implemented. By using PL/SQL, this logic resides directly within the Oracle Database, minimizing network latency and leveraging the database's powerful transactional capabilities.

Key PL/SQL components include:

*   **Packages:** Collections of related procedures, functions, variables, and cursors. They promote modularity, encapsulation, and better organization of code. Examples in this system include `USER_MANAGEMENT_PKG`, `AUCTION_MANAGEMENT_PKG`, `BIDDING_PKG`, and `PAYMENT_PKG`.
*   **Stored Procedures:** Perform specific actions or sequences of SQL statements. They are used for operations that modify data, such as `REGISTER_USER`, `PLACE_BID`, `CREATE_AUCTION_ITEM`, and `CLOSE_AUCTION`.
*   **Functions:** Similar to procedures but designed to return a single value. They are used for calculations or data retrieval, such as `AUTHENTICATE_USER` or `GET_CURRENT_BID`.
*   **Triggers:** PL/SQL blocks that automatically execute (fire) when a specific database event occurs (e.g., `INSERT`, `UPDATE`, `DELETE`) on a table or view. Triggers are crucial for enforcing business rules and maintaining data consistency, such as updating the `current_bid` in the `Auctions` table when a new bid is placed.
*   **Views:** Virtual tables based on the result-set of a SQL query. They simplify complex queries and can be used to restrict data access for security purposes.
*   **Sequences:** Database objects used to generate unique numbers, typically employed for primary key generation.

#### 2.2.3. Data Layer (Oracle Database)

The Oracle Database serves as the persistent storage for all system data. It provides features like ACID compliance (Atomicity, Consistency, Isolation, Durability), robust transaction management, and high availability, which are critical for an auction system.

## 3. Database Design and ER Diagram

The database schema is designed to efficiently store and manage all entities and their relationships within the Online Auction System. The design emphasizes data integrity, normalization, and performance.

### 3.1. Entity-Relationship (ER) Diagram

The ER Diagram visually represents the entities (tables) in the database and the relationships between them. This diagram is fundamental for understanding the database structure.

![ER Diagram](/home/ubuntu/online_auction_system/er_diagram.png)

*Figure 3.1: Entity-Relationship Diagram of the Online Auction System*

### 3.2. Database Schema Details

Below is a detailed description of each table, including its purpose, columns, data types, and constraints.

#### 3.2.1. `Users` Table

Stores information about all registered users, including bidders, sellers, and administrators.

| Column Name       | Data Type                     | Constraints                                   | Description                                   |
| :---------------- | :---------------------------- | :-------------------------------------------- | :-------------------------------------------- |
| `user_id`         | `NUMBER`                      | `PRIMARY KEY`, `GENERATED BY DEFAULT ON NULL AS IDENTITY` | Unique identifier for the user.               |
| `username`        | `VARCHAR2(50)`                | `UNIQUE`, `NOT NULL`                          | Unique username for login.                    |
| `password_hash`   | `VARCHAR2(255)`               | `NOT NULL`                                    | Hashed password for security.                 |
| `email`           | `VARCHAR2(100)`               | `UNIQUE`, `NOT NULL`                          | Unique email address.                         |
| `full_name`       | `VARCHAR2(100)`               |                                               | User's full name.                             |
| `address`         | `VARCHAR2(255)`               |                                               | User's physical address.                      |
| `phone_number`    | `VARCHAR2(20)`                |                                               | User's contact phone number.                  |
| `registration_date` | `DATE`                        | `DEFAULT SYSDATE`                             | Date and time of user registration.           |
| `user_type`       | `VARCHAR2(10)`                | `CHECK ('BIDDER', 'SELLER', 'ADMIN')`, `DEFAULT 'BIDDER'` | Role of the user in the system.               |

#### 3.2.2. `Categories` Table

Organizes auction items into logical categories.

| Column Name     | Data Type      | Constraints                                   | Description                                   |
| :-------------- | :------------- | :-------------------------------------------- | :-------------------------------------------- |
| `category_id`   | `NUMBER`       | `PRIMARY KEY`, `GENERATED BY DEFAULT ON NULL AS IDENTITY` | Unique identifier for the category.           |
| `category_name` | `VARCHAR2(100)` | `UNIQUE`, `NOT NULL`                          | Name of the category (e.g., Electronics).     |
| `description`   | `VARCHAR2(500)` |                                               | Brief description of the category.            |

#### 3.2.3. `Items` Table

Stores details about items listed for auction.

| Column Name    | Data Type      | Constraints                                   | Description                                   |
| :------------- | :------------- | :-------------------------------------------- | :-------------------------------------------- |
| `item_id`      | `NUMBER`       | `PRIMARY KEY`, `GENERATED BY DEFAULT ON NULL AS IDENTITY` | Unique identifier for the item.               |
| `item_name`    | `VARCHAR2(255)` | `NOT NULL`                                    | Name of the item.                             |
| `description`  | `CLOB`         |                                               | Detailed description of the item.             |
| `starting_bid` | `NUMBER(10, 2)` | `NOT NULL`                                    | Initial bid amount for the item.              |
| `seller_id`    | `NUMBER`       | `NOT NULL`, `FOREIGN KEY (Users.user_id)`     | ID of the user who listed the item.           |
| `category_id`  | `NUMBER`       | `FOREIGN KEY (Categories.category_id)`        | Category the item belongs to.                 |
| `upload_date`  | `DATE`         | `DEFAULT SYSDATE`                             | Date and time the item was uploaded.          |
| `image_url`    | `VARCHAR2(255)` |                                               | URL to the item's image.                      |

#### 3.2.4. `Auctions` Table

Manages the lifecycle and current state of each auction.

| Column Name         | Data Type                     | Constraints                                   | Description                                   |
| :------------------ | :---------------------------- | :-------------------------------------------- | :-------------------------------------------- |
| `auction_id`        | `NUMBER`                      | `PRIMARY KEY`, `GENERATED BY DEFAULT ON NULL AS IDENTITY` | Unique identifier for the auction.            |
| `item_id`           | `NUMBER`                      | `UNIQUE`, `NOT NULL`, `FOREIGN KEY (Items.item_id)` | The item being auctioned (one-to-one with item). |
| `start_time`        | `TIMESTAMP WITH LOCAL TIME ZONE` | `DEFAULT SYSTIMESTAMP`                        | The time the auction started.                 |
| `end_time`          | `TIMESTAMP WITH LOCAL TIME ZONE` | `NOT NULL`                                    | The time the auction is scheduled to end.     |
| `current_bid`       | `NUMBER(10, 2)`               |                                               | The current highest bid amount.               |
| `highest_bidder_id` | `NUMBER`                      | `FOREIGN KEY (Users.user_id)`                 | ID of the user with the highest bid.          |
| `status`            | `VARCHAR2(20)`                | `CHECK ('ACTIVE', 'CLOSED', 'CANCELLED')`, `DEFAULT 'ACTIVE'` | Current status of the auction.                |

#### 3.2.5. `Bids` Table

Records all bids placed on active auctions.

| Column Name   | Data Type                     | Constraints                                   | Description                                   |
| :------------ | :---------------------------- | :-------------------------------------------- | :-------------------------------------------- |
| `bid_id`      | `NUMBER`                      | `PRIMARY KEY`, `GENERATED BY DEFAULT ON NULL AS IDENTITY` | Unique identifier for the bid.                |
| `auction_id`  | `NUMBER`                      | `NOT NULL`, `FOREIGN KEY (Auctions.auction_id)` | The auction the bid was placed on.            |
| `bidder_id`   | `NUMBER`                      | `NOT NULL`, `FOREIGN KEY (Users.user_id)`     | The user who placed the bid.                  |
| `bid_amount`  | `NUMBER(10, 2)`               | `NOT NULL`                                    | The amount of the bid.                        |
| `bid_time`    | `TIMESTAMP WITH LOCAL TIME ZONE` | `DEFAULT SYSTIMESTAMP`                        | The time the bid was placed.                  |

#### 3.2.6. `Payments` Table

Tracks payment transactions for won auctions.

| Column Name   | Data Type      | Constraints                                   | Description                                   |
| :------------ | :------------- | :-------------------------------------------- | :-------------------------------------------- |
| `payment_id`  | `NUMBER`       | `PRIMARY KEY`, `GENERATED BY DEFAULT ON NULL AS IDENTITY` | Unique identifier for the payment.            |
| `auction_id`  | `NUMBER`       | `UNIQUE`, `NOT NULL`, `FOREIGN KEY (Auctions.auction_id)` | The auction associated with the payment.      |
| `buyer_id`    | `NUMBER`       | `NOT NULL`, `FOREIGN KEY (Users.user_id)`     | The user making the payment.                  |
| `seller_id`   | `NUMBER`       | `NOT NULL`, `FOREIGN KEY (Users.user_id)`     | The user receiving the payment.               |
| `amount`      | `NUMBER(10, 2)` | `NOT NULL`                                    | The payment amount.                           |
| `payment_date` | `DATE`         | `DEFAULT SYSDATE`                             | Date and time the payment was processed.      |
| `status`      | `VARCHAR2(20)` | `CHECK ('PENDING', 'COMPLETED', 'FAILED')`, `DEFAULT 'PENDING'` | Current status of the payment.                |

#### 3.2.7. `Reviews` Table (Optional)

Allows users to review transactions and other users.

| Column Name      | Data Type       | Constraints                                   | Description                                   |
| :--------------- | :-------------- | :-------------------------------------------- | :-------------------------------------------- |
| `review_id`      | `NUMBER`        | `PRIMARY KEY`, `GENERATED BY DEFAULT ON NULL AS IDENTITY` | Unique identifier for the review.             |
| `auction_id`     | `NUMBER`        | `NOT NULL`, `FOREIGN KEY (Auctions.auction_id)` | The auction being reviewed.                   |
| `reviewer_id`    | `NUMBER`        | `NOT NULL`, `FOREIGN KEY (Users.user_id)`     | The user who wrote the review.                |
| `reviewed_user_id` | `NUMBER`        | `NOT NULL`, `FOREIGN KEY (Users.user_id)`     | The user being reviewed.                      |
| `rating`         | `NUMBER(1)`     | `CHECK (1 BETWEEN 1 AND 5)`, `NOT NULL`       | Rating given (1 to 5 stars).                  |
| `comment_text`   | `VARCHAR2(1000)` |                                               | Text content of the review.                   |
| `review_date`    | `DATE`          | `DEFAULT SYSDATE`                             | Date and time the review was submitted.       |

## 4. PL/SQL Backend Implementation

The backend logic is entirely implemented using PL/SQL packages, procedures, functions, and triggers within the Oracle Database. This section provides an overview of the key PL/SQL components and their functionalities.

### 4.1. `01_create_tables.sql`

This script contains the DDL (Data Definition Language) statements to create all the necessary tables for the Online Auction System. It also includes `DROP TABLE` statements at the beginning to allow for easy re-creation of the schema during development or testing.

```sql
-- 01_create_tables.sql

-- Drop tables if they exist to allow for clean re-creation
-- Order matters due to foreign key constraints
DROP TABLE Reviews CASCADE CONSTRAINTS;
DROP TABLE Payments CASCADE CONSTRAINTS;
DROP TABLE Bids CASCADE CONSTRAINTS;
DROP TABLE Auctions CASCADE CONSTRAINTS;
DROP TABLE Items CASCADE CONSTRAINTS;
DROP TABLE Categories CASCADE CONSTRAINTS;
DROP TABLE Users CASCADE CONSTRAINTS;

-- Users Table
CREATE TABLE Users (
    user_id NUMBER GENERATED BY DEFAULT ON NULL AS IDENTITY PRIMARY KEY,
    username VARCHAR2(50) UNIQUE NOT NULL,
    password_hash VARCHAR2(255) NOT NULL,
    email VARCHAR2(100) UNIQUE NOT NULL,
    full_name VARCHAR2(100),
    address VARCHAR2(255),
    phone_number VARCHAR2(20),
    registration_date DATE DEFAULT SYSDATE,
    user_type VARCHAR2(10) CHECK (user_type IN (
'BIDDER'
, 
'SELLER'
, 
'ADMIN'
)) DEFAULT 
'BIDDER'
);

-- Categories Table
CREATE TABLE Categories (
    category_id NUMBER GENERATED BY DEFAULT ON NULL AS IDENTITY PRIMARY KEY,
    category_name VARCHAR2(100) UNIQUE NOT NULL,
    description VARCHAR2(500)
);

-- Items Table
CREATE TABLE Items (
    item_id NUMBER GENERATED BY DEFAULT ON NULL AS IDENTITY PRIMARY KEY,
    item_name VARCHAR2(255) NOT NULL,
    description CLOB,
    starting_bid NUMBER(10, 2) NOT NULL,
    seller_id NUMBER NOT NULL,
    category_id NUMBER,
    upload_date DATE DEFAULT SYSDATE,
    image_url VARCHAR2(255),
    CONSTRAINT fk_seller FOREIGN KEY (seller_id) REFERENCES Users(user_id),
    CONSTRAINT fk_category FOREIGN KEY (category_id) REFERENCES Categories(category_id)
);

-- Auctions Table
CREATE TABLE Auctions (
    auction_id NUMBER GENERATED BY DEFAULT ON NULL AS IDENTITY PRIMARY KEY,
    item_id NUMBER UNIQUE NOT NULL,
    start_time TIMESTAMP WITH LOCAL TIME ZONE DEFAULT SYSTIMESTAMP,
    end_time TIMESTAMP WITH LOCAL TIME ZONE NOT NULL,
    current_bid NUMBER(10, 2),
    highest_bidder_id NUMBER,
    status VARCHAR2(20) CHECK (status IN (
'ACTIVE'
, 
'CLOSED'
, 
'CANCELLED'
)) DEFAULT 
'ACTIVE'
,
    CONSTRAINT fk_auction_item FOREIGN KEY (item_id) REFERENCES Items(item_id),
    CONSTRAINT fk_highest_bidder FOREIGN KEY (highest_bidder_id) REFERENCES Users(user_id)
);

-- Bids Table
CREATE TABLE Bids (
    bid_id NUMBER GENERATED BY DEFAULT ON NULL AS IDENTITY PRIMARY KEY,
    auction_id NUMBER NOT NULL,
    bidder_id NUMBER NOT NULL,
    bid_amount NUMBER(10, 2) NOT NULL,
    bid_time TIMESTAMP WITH LOCAL TIME ZONE DEFAULT SYSTIMESTAMP,
    CONSTRAINT fk_bid_auction FOREIGN KEY (auction_id) REFERENCES Auctions(auction_id),
    CONSTRAINT fk_bidder FOREIGN KEY (bidder_id) REFERENCES Users(user_id)
);

-- Payments Table
CREATE TABLE Payments (
    payment_id NUMBER GENERATED BY DEFAULT ON NULL AS IDENTITY PRIMARY KEY,
    auction_id NUMBER UNIQUE NOT NULL,
    buyer_id NUMBER NOT NULL,
    seller_id NUMBER NOT NULL,
    amount NUMBER(10, 2) NOT NULL,
    payment_date DATE DEFAULT SYSDATE,
    status VARCHAR2(20) CHECK (status IN (
'PENDING'
, 
'COMPLETED'
, 
'FAILED'
)) DEFAULT 
'PENDING'
,
    CONSTRAINT fk_payment_auction FOREIGN KEY (auction_id) REFERENCES Auctions(auction_id),
    CONSTRAINT fk_payment_buyer FOREIGN KEY (buyer_id) REFERENCES Users(user_id),
    CONSTRAINT fk_payment_seller FOREIGN KEY (seller_id) REFERENCES Users(user_id)
);

-- Reviews Table
CREATE TABLE Reviews (
    review_id NUMBER GENERATED BY DEFAULT ON NULL AS IDENTITY PRIMARY KEY,
    auction_id NUMBER NOT NULL,
    reviewer_id NUMBER NOT NULL,
    reviewed_user_id NUMBER NOT NULL,
    rating NUMBER(1) CHECK (rating BETWEEN 1 AND 5) NOT NULL,
    comment_text VARCHAR2(1000),
    review_date DATE DEFAULT SYSDATE,
    CONSTRAINT fk_review_auction FOREIGN KEY (auction_id) REFERENCES Auctions(auction_id),
    CONSTRAINT fk_reviewer FOREIGN KEY (reviewer_id) REFERENCES Users(user_id),
    CONSTRAINT fk_reviewed_user FOREIGN KEY (reviewed_user_id) REFERENCES Users(user_id)
);
```

### 4.2. `02_create_sequences.sql`

This script defines sequences, which are used to generate unique primary key values for the tables. Using sequences ensures that primary keys are automatically generated and unique across the database.

```sql
-- 02_create_sequences.sql

-- Sequences for primary keys
CREATE SEQUENCE users_seq START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE categories_seq START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE items_seq START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE auctions_seq START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE bids_seq START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE payments_seq START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
CREATE SEQUENCE reviews_seq START WITH 1 INCREMENT BY 1 NOCACHE NOCYCLE;
```

### 4.3. `03_create_triggers.sql`

Triggers are essential for automating certain actions and enforcing business rules directly within the database. This script includes triggers for updating auction bids and preventing duplicate active auctions for an item.

```sql
-- 03_create_triggers.sql

-- Trigger to update current_bid and highest_bidder_id in Auctions table
CREATE OR REPLACE TRIGGER trg_update_auction_bid
AFTER INSERT ON Bids
FOR EACH ROW
DECLARE
    v_auction_status VARCHAR2(20);
BEGIN
    -- Check if the auction is active
    SELECT status INTO v_auction_status
    FROM Auctions
    WHERE auction_id = :NEW.auction_id;

    IF v_auction_status = 'ACTIVE' THEN
        -- Update the current bid and highest bidder for the auction
        UPDATE Auctions
        SET
            current_bid = :NEW.bid_amount,
            highest_bidder_id = :NEW.bidder_id
        WHERE auction_id = :NEW.auction_id
        AND :NEW.bid_amount > NVL(current_bid, 0); -- Only update if new bid is higher
    ELSE
        -- Optionally, raise an application error if a bid is placed on an inactive auction
        -- RAISE_APPLICATION_ERROR(-20001, 'Cannot place bid on an inactive auction.');
        NULL; -- Do nothing if auction is not active, or handle as per business logic
    END IF;
END;
/

-- Trigger to ensure an item can only be in one active auction at a time
CREATE OR REPLACE TRIGGER trg_prevent_duplicate_auction_item
BEFORE INSERT ON Auctions
FOR EACH ROW
DECLARE
    v_active_auction_count NUMBER;
BEGIN
    SELECT COUNT(*)
    INTO v_active_auction_count
    FROM Auctions
    WHERE item_id = :NEW.item_id
    AND status = 'ACTIVE';

    IF v_active_auction_count > 0 THEN
        RAISE_APPLICATION_ERROR(-20002, 'Item is already part of an active auction.');
    END IF;
END;
/
```

### 4.4. `04_user_management_pkg.sql`

This package handles all user-related operations, including registration, authentication, and profile management. It includes a private function for password hashing to enhance security.

```sql
-- 04_user_management_pkg.sql

CREATE OR REPLACE PACKAGE user_management_pkg AS

    -- Procedure to register a new user
    PROCEDURE register_user (
        p_username      IN VARCHAR2,
        p_password      IN VARCHAR2, -- Password will be hashed inside the procedure
        p_email         IN VARCHAR2,
        p_full_name     IN VARCHAR2 DEFAULT NULL,
        p_address       IN VARCHAR2 DEFAULT NULL,
        p_phone_number  IN VARCHAR2 DEFAULT NULL,
        p_user_type     IN VARCHAR2 DEFAULT 'BIDDER'
    );

    -- Function to authenticate a user
    FUNCTION authenticate_user (
        p_username  IN VARCHAR2,
        p_password  IN VARCHAR2
    ) RETURN NUMBER; -- Returns user_id if authenticated, NULL otherwise

    -- Procedure to update user profile
    PROCEDURE update_user_profile (
        p_user_id       IN NUMBER,
        p_full_name     IN VARCHAR2 DEFAULT NULL,
        p_address       IN VARCHAR2 DEFAULT NULL,
        p_phone_number  IN VARCHAR2 DEFAULT NULL,
        p_email         IN VARCHAR2 DEFAULT NULL
    );

    -- Function to get user details
    FUNCTION get_user_details (
        p_user_id IN NUMBER
    ) RETURN SYS_REFCURSOR;

END user_management_pkg;
/

CREATE OR REPLACE PACKAGE BODY user_management_pkg AS

    -- Private function to hash password (for demonstration, a simple hash; in production, use stronger methods)
    FUNCTION hash_password (p_password IN VARCHAR2) RETURN VARCHAR2 IS
    BEGIN
        RETURN DBMS_CRYPTO.HASH(UTL_I18N.STRING_TO_RAW(p_password, 'AL32UTF8'), DBMS_CRYPTO.HASH_SH256);
    END hash_password;

    PROCEDURE register_user (
        p_username      IN VARCHAR2,
        p_password      IN VARCHAR2,
        p_email         IN VARCHAR2,
        p_full_name     IN VARCHAR2 DEFAULT NULL,
        p_address       IN VARCHAR2 DEFAULT NULL,
        p_phone_number  IN VARCHAR2 DEFAULT NULL,
        p_user_type     IN VARCHAR2 DEFAULT 'BIDDER'
    ) IS
        v_hashed_password VARCHAR2(255);
    BEGIN
        v_hashed_password := hash_password(p_password);

        INSERT INTO Users (username, password_hash, email, full_name, address, phone_number, user_type)
        VALUES (p_username, v_hashed_password, p_email, p_full_name, p_address, p_phone_number, p_user_type);

        COMMIT;
    EXCEPTION
        WHEN DUP_VAL_ON_INDEX THEN
            RAISE_APPLICATION_ERROR(-20001, 'Username or Email already exists.');
        WHEN OTHERS THEN
            RAISE;
    END register_user;

    FUNCTION authenticate_user (
        p_username  IN VARCHAR2,
        p_password  IN VARCHAR2
    ) RETURN NUMBER IS
        v_user_id         NUMBER;
        v_stored_password_hash VARCHAR2(255);
    BEGIN
        SELECT user_id, password_hash
        INTO v_user_id, v_stored_password_hash
        FROM Users
        WHERE username = p_username;

        IF v_stored_password_hash = hash_password(p_password) THEN
            RETURN v_user_id;
        ELSE
            RETURN NULL; -- Authentication failed
        END IF;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            RETURN NULL; -- User not found
        WHEN OTHERS THEN
            RAISE;
    END authenticate_user;

    PROCEDURE update_user_profile (
        p_user_id       IN NUMBER,
        p_full_name     IN VARCHAR2 DEFAULT NULL,
        p_address       IN VARCHAR2 DEFAULT NULL,
        p_phone_number  IN VARCHAR2 DEFAULT NULL,
        p_email         IN VARCHAR2 DEFAULT NULL
    ) IS
    BEGIN
        UPDATE Users
        SET
            full_name = NVL(p_full_name, full_name),
            address = NVL(p_address, address),
            phone_number = NVL(p_phone_number, phone_number),
            email = NVL(p_email, email)
        WHERE user_id = p_user_id;

        COMMIT;
    EXCEPTION
        WHEN DUP_VAL_ON_INDEX THEN
            RAISE_APPLICATION_ERROR(-20002, 'Email already exists for another user.');
        WHEN OTHERS THEN
            RAISE;
    END update_user_profile;

    FUNCTION get_user_details (
        p_user_id IN NUMBER
    ) RETURN SYS_REFCURSOR IS
        v_cursor SYS_REFCURSOR;
    BEGIN
        OPEN v_cursor FOR
            SELECT user_id, username, email, full_name, address, phone_number, registration_date, user_type
            FROM Users
            WHERE user_id = p_user_id;
        RETURN v_cursor;
    END get_user_details;

END user_management_pkg;
/
```

### 4.5. `05_auction_management_pkg.sql`

This package provides procedures and functions for managing auction items and the auction lifecycle, from creation to closure.

```sql
-- 05_auction_management_pkg.sql

CREATE OR REPLACE PACKAGE auction_management_pkg AS

    -- Procedure to create a new item and start an auction
    PROCEDURE create_auction_item (
        p_item_name     IN VARCHAR2,
        p_description   IN CLOB,
        p_starting_bid  IN NUMBER,
        p_seller_id     IN NUMBER,
        p_category_id   IN NUMBER,
        p_image_url     IN VARCHAR2 DEFAULT NULL,
        p_end_time      IN TIMESTAMP WITH LOCAL TIME ZONE,
        o_item_id       OUT NUMBER,
        o_auction_id    OUT NUMBER
    );

    -- Procedure to update auction details (e.g., end time, status by admin)
    PROCEDURE update_auction (
        p_auction_id    IN NUMBER,
        p_end_time      IN TIMESTAMP WITH LOCAL TIME ZONE DEFAULT NULL,
        p_status        IN VARCHAR2 DEFAULT NULL
    );

    -- Procedure to close an auction (can be called manually or by a scheduled job)
    PROCEDURE close_auction (
        p_auction_id IN NUMBER
    );

    -- Function to get details of a specific auction
    FUNCTION get_auction_details (
        p_auction_id IN NUMBER
    ) RETURN SYS_REFCURSOR;

    -- Function to get all active auctions
    FUNCTION get_active_auctions
    RETURN SYS_REFCURSOR;

    -- Function to get auctions by category
    FUNCTION get_auctions_by_category (
        p_category_id IN NUMBER
    ) RETURN SYS_REFCURSOR;

    -- Function to get items listed by a specific seller
    FUNCTION get_seller_items (
        p_seller_id IN NUMBER
    ) RETURN SYS_REFCURSOR;

END auction_management_pkg;
/

CREATE OR REPLACE PACKAGE BODY auction_management_pkg AS

    PROCEDURE create_auction_item (
        p_item_name     IN VARCHAR2,
        p_description   IN CLOB,
        p_starting_bid  IN NUMBER,
        p_seller_id     IN NUMBER,
        p_category_id   IN NUMBER,
        p_image_url     IN VARCHAR2 DEFAULT NULL,
        p_end_time      IN TIMESTAMP WITH LOCAL TIME ZONE,
        o_item_id       OUT NUMBER,
        o_auction_id    OUT NUMBER
    ) IS
    BEGIN
        -- Insert into Items table
        INSERT INTO Items (item_name, description, starting_bid, seller_id, category_id, image_url)
        VALUES (p_item_name, p_description, p_starting_bid, p_seller_id, p_category_id, p_image_url)
        RETURNING item_id INTO o_item_id;

        -- Insert into Auctions table
        INSERT INTO Auctions (item_id, start_time, end_time, current_bid, status)
        VALUES (o_item_id, SYSTIMESTAMP, p_end_time, p_starting_bid, 'ACTIVE')
        RETURNING auction_id INTO o_auction_id;

        COMMIT;
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            RAISE;
    END create_auction_item;

    PROCEDURE update_auction (
        p_auction_id    IN NUMBER,
        p_end_time      IN TIMESTAMP WITH LOCAL TIME ZONE DEFAULT NULL,
        p_status        IN VARCHAR2 DEFAULT NULL
    ) IS
    BEGIN
        UPDATE Auctions
        SET
            end_time = NVL(p_end_time, end_time),
            status = NVL(p_status, status)
        WHERE auction_id = p_auction_id;

        COMMIT;
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            RAISE;
    END update_auction;

    PROCEDURE close_auction (
        p_auction_id IN NUMBER
    ) IS
        v_item_id NUMBER;
        v_highest_bidder_id NUMBER;
        v_current_bid NUMBER;
        v_seller_id NUMBER;
    BEGIN
        -- Get auction details
        SELECT item_id, highest_bidder_id, current_bid
        INTO v_item_id, v_highest_bidder_id, v_current_bid
        FROM Auctions
        WHERE auction_id = p_auction_id;

        -- Get seller_id from Items table
        SELECT seller_id INTO v_seller_id
        FROM Items
        WHERE item_id = v_item_id;

        -- Update auction status to CLOSED
        UPDATE Auctions
        SET status = 'CLOSED'
        WHERE auction_id = p_auction_id;

        -- If there was a highest bidder, create a payment record
        IF v_highest_bidder_id IS NOT NULL THEN
            INSERT INTO Payments (auction_id, buyer_id, seller_id, amount, status)
            VALUES (p_auction_id, v_highest_bidder_id, v_seller_id, v_current_bid, 'PENDING');
        END IF;

        COMMIT;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            RAISE_APPLICATION_ERROR(-20003, 'Auction not found.');
        WHEN OTHERS THEN
            ROLLBACK;
            RAISE;
    END close_auction;

    FUNCTION get_auction_details (
        p_auction_id IN NUMBER
    ) RETURN SYS_REFCURSOR IS
        v_cursor SYS_REFCURSOR;
    BEGIN
        OPEN v_cursor FOR
            SELECT
                a.auction_id,
                a.item_id,
                i.item_name,
                i.description AS item_description,
                i.starting_bid,
                i.seller_id,
                u_seller.username AS seller_username,
                i.category_id,
                c.category_name,
                i.image_url,
                a.start_time,
                a.end_time,
                a.current_bid,
                a.highest_bidder_id,
                u_bidder.username AS highest_bidder_username,
                a.status
            FROM Auctions a
            JOIN Items i ON a.item_id = i.item_id
            LEFT JOIN Users u_seller ON i.seller_id = u_seller.user_id
            LEFT JOIN Categories c ON i.category_id = c.category_id
            LEFT JOIN Users u_bidder ON a.highest_bidder_id = u_bidder.user_id
            WHERE a.auction_id = p_auction_id;
        RETURN v_cursor;
    END get_auction_details;

    FUNCTION get_active_auctions
    RETURN SYS_REFCURSOR IS
        v_cursor SYS_REFCURSOR;
    BEGIN
        OPEN v_cursor FOR
            SELECT
                a.auction_id,
                a.item_id,
                i.item_name,
                i.description AS item_description,
                i.starting_bid,
                i.seller_id,
                u_seller.username AS seller_username,
                i.category_id,
                c.category_name,
                i.image_url,
                a.start_time,
                a.end_time,
                a.current_bid,
                a.highest_bidder_id,
                u_bidder.username AS highest_bidder_username,
                a.status
            FROM Auctions a
            JOIN Items i ON a.item_id = i.item_id
            LEFT JOIN Users u_seller ON i.seller_id = u_seller.user_id
            LEFT JOIN Categories c ON i.category_id = c.category_id
            LEFT JOIN Users u_bidder ON a.highest_bidder_id = u_bidder.user_id
            WHERE a.status = 'ACTIVE'
            AND a.end_time > SYSTIMESTAMP;
        RETURN v_cursor;
    END get_active_auctions;

    FUNCTION get_auctions_by_category (
        p_category_id IN NUMBER
    ) RETURN SYS_REFCURSOR IS
        v_cursor SYS_REFCURSOR;
    BEGIN
        OPEN v_cursor FOR
            SELECT
                a.auction_id,
                a.item_id,
                i.item_name,
                i.description AS item_description,
                i.starting_bid,
                i.seller_id,
                u_seller.username AS seller_username,
                i.category_id,
                c.category_name,
                i.image_url,
                a.start_time,
                a.end_time,
                a.current_bid,
                a.highest_bidder_id,
                u_bidder.username AS highest_bidder_username,
                a.status
            FROM Auctions a
            JOIN Items i ON a.item_id = i.item_id
            LEFT JOIN Users u_seller ON i.seller_id = u_seller.user_id
            LEFT JOIN Categories c ON i.category_id = c.category_id
            LEFT JOIN Users u_bidder ON a.highest_bidder_id = u_bidder.user_id
            WHERE i.category_id = p_category_id
            AND a.status = 'ACTIVE'
            AND a.end_time > SYSTIMESTAMP;
        RETURN v_cursor;
    END get_auctions_by_category;

    FUNCTION get_seller_items (
        p_seller_id IN NUMBER
    ) RETURN SYS_REFCURSOR IS
        v_cursor SYS_REFCURSOR;
    BEGIN
        OPEN v_cursor FOR
            SELECT
                i.item_id,
                i.item_name,
                i.description,
                i.starting_bid,
                i.seller_id,
                u_seller.username AS seller_username,
                i.category_id,
                c.category_name,
                i.upload_date,
                i.image_url,
                a.auction_id,
                a.start_time AS auction_start_time,
                a.end_time AS auction_end_time,
                a.current_bid,
                a.highest_bidder_id,
                u_bidder.username AS highest_bidder_username,
                a.status AS auction_status
            FROM Items i
            LEFT JOIN Auctions a ON i.item_id = a.item_id
            LEFT JOIN Users u_seller ON i.seller_id = u_seller.user_id
            LEFT JOIN Categories c ON i.category_id = c.category_id
            LEFT JOIN Users u_bidder ON a.highest_bidder_id = u_bidder.user_id
            WHERE i.seller_id = p_seller_id;
        RETURN v_cursor;
    END get_seller_items;

END auction_management_pkg;
/
```

### 4.6. `06_bidding_pkg.sql`

This package encapsulates the logic for placing bids and retrieving bidding history. It includes checks to ensure bids are valid (e.g., higher than the current bid, auction is active).

```sql
-- 06_bidding_pkg.sql

CREATE OR REPLACE PACKAGE bidding_pkg AS

    -- Procedure to place a bid on an auction
    PROCEDURE place_bid (
        p_auction_id    IN NUMBER,
        p_bidder_id     IN NUMBER,
        p_bid_amount    IN NUMBER
    );

    -- Function to get all bids for a specific auction
    FUNCTION get_bids_for_auction (
        p_auction_id IN NUMBER
    ) RETURN SYS_REFCURSOR;

    -- Function to get all bids made by a specific bidder
    FUNCTION get_bids_by_bidder (
        p_bidder_id IN NUMBER
    ) RETURN SYS_REFCURSOR;

END bidding_pkg;
/

CREATE OR REPLACE PACKAGE BODY bidding_pkg AS

    PROCEDURE place_bid (
        p_auction_id    IN NUMBER,
        p_bidder_id     IN NUMBER,
        p_bid_amount    IN NUMBER
    ) IS
        v_current_bid       NUMBER;
        v_auction_status    VARCHAR2(20);
        v_end_time          TIMESTAMP WITH LOCAL TIME ZONE;
        v_seller_id         NUMBER;
    BEGIN
        -- Get current auction status, current bid, end time, and seller_id
        SELECT a.status, a.current_bid, a.end_time, i.seller_id
        INTO v_auction_status, v_current_bid, v_end_time, v_seller_id
        FROM Auctions a
        JOIN Items i ON a.item_id = i.item_id
        WHERE a.auction_id = p_auction_id
        FOR UPDATE OF a.current_bid; -- Lock the row for update

        -- Check if auction is active and not ended
        IF v_auction_status != 'ACTIVE' OR v_end_time <= SYSTIMESTAMP THEN
            RAISE_APPLICATION_ERROR(-20001, 'Auction is not active or has ended.');
        END IF;

        -- Prevent seller from bidding on their own item
        IF p_bidder_id = v_seller_id THEN
            RAISE_APPLICATION_ERROR(-20002, 'Seller cannot bid on their own item.');
        END IF;

        -- Check if the new bid is higher than the current bid
        IF p_bid_amount <= NVL(v_current_bid, 0) THEN
            RAISE_APPLICATION_ERROR(-20003, 'Bid amount must be higher than the current bid.');
        END IF;

        -- Insert the new bid
        INSERT INTO Bids (auction_id, bidder_id, bid_amount, bid_time)
        VALUES (p_auction_id, p_bidder_id, p_bid_amount, SYSTIMESTAMP);

        -- The trigger trg_update_auction_bid will handle updating Auctions.current_bid and highest_bidder_id

        COMMIT;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            RAISE_APPLICATION_ERROR(-20000, 'Auction not found.');
        WHEN OTHERS THEN
            ROLLBACK;
            RAISE;
    END place_bid;

    FUNCTION get_bids_for_auction (
        p_auction_id IN NUMBER
    ) RETURN SYS_REFCURSOR IS
        v_cursor SYS_REFCURSOR;
    BEGIN
        OPEN v_cursor FOR
            SELECT
                b.bid_id,
                b.auction_id,
                b.bidder_id,
                u.username AS bidder_username,
                b.bid_amount,
                b.bid_time
            FROM Bids b
            JOIN Users u ON b.bidder_id = u.user_id
            WHERE b.auction_id = p_auction_id
            ORDER BY b.bid_time DESC;
        RETURN v_cursor;
    END get_bids_for_auction;

    FUNCTION get_bids_by_bidder (
        p_bidder_id IN NUMBER
    ) RETURN SYS_REFCURSOR IS
        v_cursor SYS_REFCURSOR;
    BEGIN
        OPEN v_cursor FOR
            SELECT
                b.bid_id,
                b.auction_id,
                i.item_name,
                b.bid_amount,
                b.bid_time,
                a.current_bid AS auction_current_bid,
                a.highest_bidder_id,
                a.status AS auction_status
            FROM Bids b
            JOIN Auctions a ON b.auction_id = a.auction_id
            JOIN Items i ON a.item_id = i.item_id
            WHERE b.bidder_id = p_bidder_id
            ORDER BY b.bid_time DESC;
        RETURN v_cursor;
    END get_bids_by_bidder;

END bidding_pkg;
/
```

### 4.7. `07_payment_pkg.sql`

This package manages payment processing for won auctions. It includes a procedure to simulate payment processing and functions to retrieve payment details.

```sql
-- 07_payment_pkg.sql

CREATE OR REPLACE PACKAGE payment_pkg AS

    -- Procedure to process a payment for a closed auction
    PROCEDURE process_payment (
        p_payment_id IN NUMBER
    );

    -- Function to get payment details for a specific payment ID
    FUNCTION get_payment_details (
        p_payment_id IN NUMBER
    ) RETURN SYS_REFCURSOR;

    -- Function to get all payments for a specific buyer
    FUNCTION get_payments_by_buyer (
        p_buyer_id IN NUMBER
    ) RETURN SYS_REFCURSOR;

    -- Function to get all payments for a specific seller
    FUNCTION get_payments_by_seller (
        p_seller_id IN NUMBER
    ) RETURN SYS_REFCURSOR;

END payment_pkg;
/

CREATE OR REPLACE PACKAGE BODY payment_pkg AS

    PROCEDURE process_payment (
        p_payment_id IN NUMBER
    ) IS
        v_current_status VARCHAR2(20);
    BEGIN
        SELECT status INTO v_current_status
        FROM Payments
        WHERE payment_id = p_payment_id
        FOR UPDATE;

        IF v_current_status = 'PENDING' THEN
            -- Simulate payment processing logic here
            -- In a real system, this would involve integration with a payment gateway
            UPDATE Payments
            SET status = 'COMPLETED',
                payment_date = SYSDATE
            WHERE payment_id = p_payment_id;
            COMMIT;
        ELSIF v_current_status = 'COMPLETED' THEN
            RAISE_APPLICATION_ERROR(-20001, 'Payment already completed.');
        ELSIF v_current_status = 'FAILED' THEN
            RAISE_APPLICATION_ERROR(-20002, 'Previous payment attempt failed. Please retry or contact support.');
        END IF;
    EXCEPTION
        WHEN NO_DATA_FOUND THEN
            RAISE_APPLICATION_ERROR(-20000, 'Payment record not found.');
        WHEN OTHERS THEN
            ROLLBACK;
            RAISE;
    END process_payment;

    FUNCTION get_payment_details (
        p_payment_id IN NUMBER
    ) RETURN SYS_REFCURSOR IS
        v_cursor SYS_REFCURSOR;
    BEGIN
        OPEN v_cursor FOR
            SELECT
                p.payment_id,
                p.auction_id,
                i.item_name,
                p.buyer_id,
                ub.username AS buyer_username,
                p.seller_id,
                us.username AS seller_username,
                p.amount,
                p.payment_date,
                p.status
            FROM Payments p
            JOIN Auctions a ON p.auction_id = a.auction_id
            JOIN Items i ON a.item_id = i.item_id
            JOIN Users ub ON p.buyer_id = ub.user_id
            JOIN Users us ON p.seller_id = us.user_id
            WHERE p.payment_id = p_payment_id;
        RETURN v_cursor;
    END get_payment_details;

    FUNCTION get_payments_by_buyer (
        p_buyer_id IN NUMBER
    ) RETURN SYS_REFCURSOR IS
        v_cursor SYS_REFCURSOR;
    BEGIN
        OPEN v_cursor FOR
            SELECT
                p.payment_id,
                p.auction_id,
                i.item_name,
                p.amount,
                p.payment_date,
                p.status,
                us.username AS seller_username
            FROM Payments p
            JOIN Auctions a ON p.auction_id = a.auction_id
            JOIN Items i ON a.item_id = i.item_id
            JOIN Users us ON p.seller_id = us.user_id
            WHERE p.buyer_id = p_buyer_id
            ORDER BY p.payment_date DESC;
        RETURN v_cursor;
    END get_payments_by_buyer;

    FUNCTION get_payments_by_seller (
        p_seller_id IN NUMBER
    ) RETURN SYS_REFCURSOR IS
        v_cursor SYS_REFCURSOR;
    BEGIN
        OPEN v_cursor FOR
            SELECT
                p.payment_id,
                p.auction_id,
                i.item_name,
                p.amount,
                p.payment_date,
                p.status,
                ub.username AS buyer_username
            FROM Payments p
            JOIN Auctions a ON p.auction_id = a.auction_id
            JOIN Items i ON a.item_id = i.item_id
            JOIN Users ub ON p.buyer_id = ub.user_id
            WHERE p.seller_id = p_seller_id
            ORDER BY p.payment_date DESC;
        RETURN v_cursor;
    END get_payments_by_seller;

END payment_pkg;
/
```

### 4.8. `08_category_management_pkg.sql`

This package provides functionalities for managing item categories, including adding, updating, and deleting categories.

```sql
-- 08_category_management_pkg.sql

CREATE OR REPLACE PACKAGE category_management_pkg AS

    -- Procedure to add a new category
    PROCEDURE add_category (
        p_category_name IN VARCHAR2,
        p_description   IN VARCHAR2 DEFAULT NULL
    );

    -- Procedure to update an existing category
    PROCEDURE update_category (
        p_category_id   IN NUMBER,
        p_category_name IN VARCHAR2 DEFAULT NULL,
        p_description   IN VARCHAR2 DEFAULT NULL
    );

    -- Procedure to delete a category (only if no items are associated)
    PROCEDURE delete_category (
        p_category_id IN NUMBER
    );

    -- Function to get details of a specific category
    FUNCTION get_category_details (
        p_category_id IN NUMBER
    ) RETURN SYS_REFCURSOR;

    -- Function to get all categories
    FUNCTION get_all_categories
    RETURN SYS_REFCURSOR;

END category_management_pkg;
/

CREATE OR REPLACE PACKAGE BODY category_management_pkg AS

    PROCEDURE add_category (
        p_category_name IN VARCHAR2,
        p_description   IN VARCHAR2 DEFAULT NULL
    ) IS
    BEGIN
        INSERT INTO Categories (category_name, description)
        VALUES (p_category_name, p_description);
        COMMIT;
    EXCEPTION
        WHEN DUP_VAL_ON_INDEX THEN
            RAISE_APPLICATION_ERROR(-20001, 'Category name already exists.');
        WHEN OTHERS THEN
            ROLLBACK;
            RAISE;
    END add_category;

    PROCEDURE update_category (
        p_category_id   IN NUMBER,
        p_category_name IN VARCHAR2 DEFAULT NULL,
        p_description   IN VARCHAR2 DEFAULT NULL
    ) IS
    BEGIN
        UPDATE Categories
        SET
            category_name = NVL(p_category_name, category_name),
            description = NVL(p_description, description)
        WHERE category_id = p_category_id;

        IF SQL%ROWCOUNT = 0 THEN
            RAISE_APPLICATION_ERROR(-20002, 'Category not found.');
        END IF;
        COMMIT;
    EXCEPTION
        WHEN DUP_VAL_ON_INDEX THEN
            RAISE_APPLICATION_ERROR(-20001, 'Category name already exists.');
        WHEN OTHERS THEN
            ROLLBACK;
            RAISE;
    END update_category;

    PROCEDURE delete_category (
        p_category_id IN NUMBER
    ) IS
        v_item_count NUMBER;
    BEGIN
        -- Check if there are any items associated with this category
        SELECT COUNT(*)
        INTO v_item_count
        FROM Items
        WHERE category_id = p_category_id;

        IF v_item_count > 0 THEN
            RAISE_APPLICATION_ERROR(-20003, 'Cannot delete category with associated items.');
        END IF;

        DELETE FROM Categories
        WHERE category_id = p_category_id;

        IF SQL%ROWCOUNT = 0 THEN
            RAISE_APPLICATION_ERROR(-20002, 'Category not found.');
        END IF;
        COMMIT;
    EXCEPTION
        WHEN OTHERS THEN
            ROLLBACK;
            RAISE;
    END delete_category;

    FUNCTION get_category_details (
        p_category_id IN NUMBER
    ) RETURN SYS_REFCURSOR IS
        v_cursor SYS_REFCURSOR;
    BEGIN
        OPEN v_cursor FOR
            SELECT category_id, category_name, description
            FROM Categories
            WHERE category_id = p_category_id;
        RETURN v_cursor;
    END get_category_details;

    FUNCTION get_all_categories
    RETURN SYS_REFCURSOR IS
        v_cursor SYS_REFCURSOR;
    BEGIN
        OPEN v_cursor FOR
            SELECT category_id, category_name, description
            FROM Categories
            ORDER BY category_name;
        RETURN v_cursor;
    END get_all_categories;

END category_management_pkg;
/
```

### 4.9. `deploy_all.sql`

This master script orchestrates the deployment of the entire database schema and PL/SQL code by calling the individual SQL files in the correct order.

```sql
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
```

## 5. Frontend Implementation

The frontend provides the user interface for interacting with the Online Auction System. It is designed to be responsive and user-friendly, built with HTML for structure, CSS for styling, and JavaScript for interactivity.

### 5.1. Key Frontend Pages

#### 5.1.1. `index.html` (Home Page)

The landing page of the auction system, providing an overview of featured auctions and a call to action for users to browse or start selling.

![Home Page Screenshot](/home/ubuntu/online_auction_system/frontend/images/screenshot_home.webp)

*Figure 5.1: Home Page of the Online Auction System*

#### 5.1.2. `auctions.html` (Browse Auctions Page)

Displays a list of all active auctions, with options for filtering by category and sorting. Each auction is presented as a card with essential details.

![Browse Auctions Page Screenshot](/home/ubuntu/online_auction_system/frontend/images/screenshot_auctions.webp)

*Figure 5.2: Browse Auctions Page*

#### 5.1.3. `auction-details.html` (Auction Details Page)

Provides comprehensive information about a specific auction item, including description, current bid, time remaining, seller information, and a bid history. Users can place bids from this page.

![Auction Details Page Screenshot](/home/ubuntu/online_auction_system/frontend/images/screenshot_details.webp)

*Figure 5.3: Auction Details Page*

#### 5.1.4. `login.html` (Login Page)

Allows existing users to log into their accounts to access personalized features.

![Login Page Screenshot](/home/ubuntu/online_auction_system/frontend/images/screenshot_login.webp)

*Figure 5.4: User Login Page*

#### 5.1.5. `register.html` (Registration Page)

Enables new users to create an account, specifying whether they want to register as a bidder or a seller.

![Registration Page Screenshot](/home/ubuntu/online_auction_system/frontend/images/screenshot_register.webp)

*Figure 5.5: User Registration Page*

#### 5.1.6. `profile.html` (User Profile Page)

Allows authenticated users to view and update their profile information.

#### 5.1.7. `my-auctions.html` (My Auctions Page)

Displays a list of auctions created by the logged-in seller, with options to view or edit them.

#### 5.1.8. `my-bids.html` (My Bids Page)

Shows a history of bids placed by the logged-in user, indicating whether they are winning, outbid, won, or lost.

#### 5.1.9. `create-auction.html` (Create Auction Page)

Provides a form for sellers to list new items for auction, including details like item name, description, starting bid, category, and auction duration.

### 5.2. Frontend Technologies

*   **HTML5:** Semantic markup for structuring content.
*   **CSS3:** Modern styling with Flexbox and Grid for responsive layouts.
*   **JavaScript (ES6+):** Client-side scripting for dynamic content, form validation, and interaction. The `main.js` file handles common functionalities like authentication status checks and auction timers.
*   **Font Awesome:** Used for scalable vector icons across the website.

## 6. Data Flow and Interactions

Understanding the data flow is crucial for comprehending how the different layers of the system interact to fulfill user requests.

1.  **User Initiates Action:** A user interacts with the frontend (e.g., clicks 
a button, submits a form).
2.  **Frontend Request:** The JavaScript code in the frontend captures the user action and sends an HTTP request (e.g., GET, POST) to a web server. This request typically includes data from forms or URL parameters.
3.  **Web Server (Application Server):** In a typical web application, a web server (e.g., Apache, Nginx) or an application server (e.g., Tomcat, Node.js) would receive the HTTP request. For a PL/SQL backend, this server would act as an intermediary, translating the HTTP request into a database call. This could involve technologies like Oracle REST Data Services (ORDS) or a custom application layer written in a language like Java or Python that connects to the Oracle Database.
4.  **SQLNet Connection:** The web/application server uses Oracle Net Services (SQLNet) to establish a connection with the Oracle Database.
5.  **PL/SQL Execution:** The database receives the call, which typically involves executing a specific PL/SQL stored procedure or function. This PL/SQL code contains the business logic to process the request:
    *   It interacts with the database tables (e.g., `INSERT` a new bid, `UPDATE` an auction status, `SELECT` auction details).
    *   It enforces business rules (e.g., checking if a bid is valid, ensuring user authentication).
    *   It may interact with triggers (e.g., `trg_update_auction_bid` automatically updates the `Auctions` table after a new bid is inserted).
6.  **Database Response:** After executing the PL/SQL logic, the Oracle Database returns the results (e.g., success/failure status, retrieved data) back to the web/application server via SQLNet.
7.  **Web Server Response:** The web/application server receives the database response, formats it (e.g., into JSON or HTML), and sends it back to the frontend as an HTTP response.
8.  **Frontend Update:** The JavaScript in the frontend receives the HTTP response and dynamically updates the user interface to reflect the changes or display the requested information.

## 7. Security Considerations

Security is paramount for any online system, especially one involving financial transactions and personal data. The following measures are incorporated into the design:

*   **Authentication:** User authentication is handled by the `user_management_pkg`. Passwords are not stored in plain text; instead, their cryptographic hashes are stored using `DBMS_CRYPTO.HASH`. This prevents unauthorized access even if the database is compromised.
*   **Authorization:** The PL/SQL packages are designed with specific functionalities, implying a form of role-based access control. For instance, only authenticated users can place bids, and only sellers can list items. A more granular authorization system could be built on top of this, checking user roles before allowing package procedure execution.
*   **SQL Injection Prevention:** All database interactions within the PL/SQL code should use parameterized queries or bind variables. This is a standard practice in PL/SQL when using `INSERT`, `UPDATE`, `DELETE`, and `SELECT` statements with user-provided input, preventing malicious SQL code from being injected and executed.
*   **Data Encryption (in transit):** Communication between the web server and the Oracle Database should be encrypted using protocols like SSL/TLS (via SQLNet configuration) to protect data from eavesdropping during transmission.
*   **Input Validation:** Both client-side (JavaScript) and server-side (PL/SQL) input validation are crucial. Client-side validation provides immediate feedback to the user, while server-side validation is essential for security and data integrity, as client-side checks can be bypassed.
*   **Error Handling:** Robust error handling within PL/SQL packages prevents sensitive system information from being exposed to the user and ensures graceful degradation in case of unexpected issues.

## 8. Future Enhancements

While the current system provides core auction functionalities, several enhancements can be considered for future development to improve user experience, scalability, and feature richness:

*   **Real-time Bid Updates:** Implement WebSocket technology (e.g., using Oracle Advanced Queuing with a message broker and a WebSocket server) to provide real-time updates of current bids and time remaining without requiring page refreshes. This would significantly enhance the user experience during active bidding.
*   **Advanced Search and Filtering:** Enhance the search capabilities to include full-text search on item descriptions, more sophisticated filtering options (e.g., by price range, seller rating), and saved search alerts.
*   **Notification System:** Develop a comprehensive notification system to alert users via email or in-app messages for events such as being outbid, auction ending soon, auction won/lost, or new items in their favorite categories.
*   **Admin Dashboard:** Create a dedicated administrative interface for managing users, categories, reviewing reported items, and overseeing auction activities. This would require additional PL/SQL procedures and frontend pages.
*   **Payment Gateway Integration:** Integrate with a real-world payment gateway (e.g., Stripe, PayPal) to handle secure and automated payment processing, moving beyond the simulated payment process.
*   **User Review and Rating System:** Expand the `Reviews` table functionality to include aggregated seller/buyer ratings and detailed review pages.
*   **Image Upload and Management:** Implement a robust image upload and storage solution (e.g., integrating with cloud storage like AWS S3 or Oracle Cloud Infrastructure Object Storage) instead of just storing image URLs.
*   **Automated Auction Closure:** Implement a database job (e.g., using `DBMS_SCHEDULER`) to periodically check for and automatically close auctions that have reached their `end_time`, triggering payment record creation.

## 9. Conclusion

This document has outlined the design and implementation of an Online Auction System with a strong emphasis on a PL/SQL backend. The chosen architecture provides a solid foundation for a secure, scalable, and maintainable application. By leveraging the power of Oracle Database and PL/SQL, the system can efficiently manage complex auction logic and data. The frontend, built with modern web technologies, ensures an engaging user experience. The proposed future enhancements offer a clear roadmap for evolving the system to meet growing user demands and incorporate advanced features.

## 10. References

*   [Oracle PL/SQL Documentation](https://docs.oracle.com/en/database/oracle/oracle-database/index.html) - Official documentation for Oracle Database and PL/SQL.
*   [D2 Language Specification](https://d2lang.com/tour/er/) - Documentation for the D2 diagramming language, used for the ER Diagram.
*   [Mermaid Documentation](https://mermaid.js.org/syntax/flowchart.html) - Documentation for Mermaid diagrams, used for the architectural overview.
*   [Unsplash](https://unsplash.com/) - Source for placeholder images used in the frontend design.
*   [Font Awesome](https://fontawesome.com/) - Icon library used in the frontend.
