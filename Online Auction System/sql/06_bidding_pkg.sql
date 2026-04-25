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
