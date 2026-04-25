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

-- Trigger to close auctions automatically when end_time is reached (requires a job scheduler or external process to frequently check)
-- For simplicity, this trigger won't actively close auctions, but a separate job would typically do this.
-- This trigger could be used to prevent bids on expired auctions, but the previous trigger already handles active status.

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
