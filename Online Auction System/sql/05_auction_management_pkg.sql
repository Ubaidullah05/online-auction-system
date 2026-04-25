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
