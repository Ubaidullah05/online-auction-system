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
