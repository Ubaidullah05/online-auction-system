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
