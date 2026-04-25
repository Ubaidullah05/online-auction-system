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
