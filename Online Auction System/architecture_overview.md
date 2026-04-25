# Online Auction System Architecture Overview

## 1. Introduction

This document outlines the architectural design for an Online Auction System. The system will facilitate the buying and selling of items through an auction mechanism, providing features for user registration, item listing, bidding, and payment processing. The backend will be implemented using PL/SQL, leveraging Oracle Database capabilities for robust data management and business logic execution. The frontend will be a web-based interface, interacting with the PL/SQL backend.

## 2. System Goals

The primary goals of the Online Auction System are:

*   **Reliability:** Ensure consistent and accurate processing of bids and transactions.
*   **Scalability:** Design a system that can handle a growing number of users and auctions.
*   **Security:** Protect user data and financial transactions through appropriate security measures.
*   **Usability:** Provide an intuitive and easy-to-use interface for both bidders and sellers.
*   **Performance:** Optimize the system for quick response times, especially during active bidding.

## 3. High-Level Architecture

The Online Auction System will follow a three-tier architecture:

1.  **Presentation Layer (Frontend):** This layer will be responsible for the user interface and user interaction. It will be built using standard web technologies such as HTML, CSS, and JavaScript.
2.  **Application Layer (Backend Logic - PL/SQL):** This layer will contain the core business logic of the auction system. It will be implemented using PL/SQL stored procedures, functions, packages, and triggers within the Oracle Database. This layer will handle user authentication, item management, bidding rules, auction lifecycle management, and payment initiation.
3.  **Data Layer (Oracle Database):** This layer will store all system data, including user information, item details, auction status, bids, and payment records. The Oracle Database will provide transactional integrity, data persistence, and high availability.

```mermaid
graph TD
    A[User Browser] -->|HTTP/HTTPS| B(Web Server)
    B -->|SQLNet| C[Oracle Database]
    C -->|PL/SQL Logic| C
    C -->|Data Storage| D(Database Tables)
```

## 4. Component Breakdown

### 4.1. Presentation Layer (Frontend)

*   **User Interface:** HTML pages for displaying auction listings, item details, user profiles, bidding forms, and payment confirmations.
*   **Styling:** CSS for visual presentation and responsiveness.
*   **Client-Side Logic:** JavaScript for interactive elements, form validation, and asynchronous communication with the backend (e.g., AJAX calls).

### 4.2. Application Layer (PL/SQL Backend)

This layer will encapsulate the business rules and data manipulation logic. Key components include:

*   **Packages:** Group related procedures, functions, and variables for better organization and modularity. Examples include `USER_MGMT_PKG`, `AUCTION_MGMT_PKG`, `BIDDING_PKG`, `PAYMENT_PKG`.
*   **Stored Procedures:** Perform specific actions, such as `REGISTER_USER`, `PLACE_BID`, `CLOSE_AUCTION`.
*   **Functions:** Return specific values, such as `GET_CURRENT_BID`, `CALCULATE_AUCTION_END_TIME`.
*   **Triggers:** Automate actions based on database events, such as updating `Auctions.current_bid` when a new bid is placed or changing `Auction.status` when `end_time` is reached.
*   **Views:** Provide simplified or aggregated data access for the frontend.
*   **Sequences:** Generate unique primary keys for tables.

### 4.3. Data Layer (Oracle Database)

As detailed in the ER Diagram, the database will consist of tables for:

*   `Users`: Stores user credentials and profile information.
*   `Categories`: Organizes items into logical groups.
*   `Items`: Contains details about items up for auction.
*   `Auctions`: Manages the lifecycle and state of each auction.
*   `Bids`: Records all bids placed on items.
*   `Payments`: Tracks payment transactions.
*   `Reviews`: (Optional) Stores user feedback on transactions.

## 5. Data Flow

1.  **User Interaction:** A user interacts with the frontend (e.g., places a bid).
2.  **Frontend Request:** The frontend sends an HTTP request to the web server.
3.  **Web Server to Database:** The web server translates the HTTP request into a database call (e.g., executing a PL/SQL stored procedure) via SQLNet.
4.  **PL/SQL Execution:** The Oracle Database executes the relevant PL/SQL code, which performs business logic and interacts with the database tables.
5.  **Database Response:** The database returns the result of the operation to the web server.
6.  **Web Server to Frontend:** The web server formats the database response and sends it back to the frontend as an HTTP response.
7.  **Frontend Update:** The frontend updates the user interface based on the received data.

## 6. Security Considerations

*   **Authentication:** User authentication will be handled by the PL/SQL backend, verifying usernames and hashed passwords.
*   **Authorization:** Role-based access control will be implemented to ensure users can only perform authorized actions (e.g., only sellers can list items, only bidders can place bids).
*   **SQL Injection Prevention:** All database interactions will use parameterized queries or bind variables within PL/SQL to prevent SQL injection attacks.
*   **Data Encryption:** Sensitive data (e.g., passwords) will be stored in hashed format. Communication between the web server and database should ideally use encrypted connections (e.g., SSL/TLS).

## 7. Future Enhancements

*   **Real-time Updates:** Implement WebSocket technology for real-time bid updates without page refreshes.
*   **Search and Filtering:** Advanced search capabilities for items and auctions.
*   **Notifications:** Email or in-app notifications for outbid alerts, auction endings, etc.
*   **Admin Dashboard:** A dedicated interface for administrators to manage users, categories, and resolve disputes.
