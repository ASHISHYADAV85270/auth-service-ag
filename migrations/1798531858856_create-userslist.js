
export const up = (pgm) => {

    // 1. Enable UUID generation
    pgm.createExtension('pgcrypto', { ifNotExists: true });

    // 2. Create ENUM only if it doesn't exist.
    // If it exists, validate its values.
    pgm.sql(`
        DO $$
        DECLARE
            existing_values text[];
        BEGIN
            IF NOT EXISTS (
                SELECT 1
                FROM pg_type t
                JOIN pg_namespace n ON n.oid = t.typnamespace
                WHERE t.typname = 'user_status'
                AND n.nspname = 'public'
            ) THEN
                CREATE TYPE public.user_status AS ENUM ('active', 'deactive');
            ELSE
                SELECT array_agg(e.enumlabel::text ORDER BY e.enumsortorder)
                INTO existing_values
                FROM pg_type t
                JOIN pg_enum e ON e.enumtypid = t.oid
                JOIN pg_namespace n ON n.oid = t.typnamespace
                WHERE t.typname = 'user_status'
                AND n.nspname = 'public';

                IF existing_values IS DISTINCT FROM
                    ARRAY['active', 'deactive']::text[] THEN
                    RAISE EXCEPTION
                        'user_status exists with different enum values: %',
                        existing_values;
                END IF;
            END IF;
        END $$;
    `);

    // 3. Create userslist table if it doesn't exist
    pgm.createTable('userslist', {
        user_id: {
            type: 'uuid',
            primaryKey: true,
            notNull: true,
            default: pgm.func('gen_random_uuid()')
        },
        name: {
            type: 'varchar(100)',
            notNull: true
        },
        email: {
            type: 'varchar(255)',
            notNull: true
        },
        created_at: {
            type: 'timestamp',
            default: pgm.func('CURRENT_TIMESTAMP')
        },
        updated_at: {
            type: 'timestamp',
            default: pgm.func('CURRENT_TIMESTAMP')
        },
        phone: {
            type: 'varchar(10)'
        },
        gender: {
            type: 'varchar(50)',
            default: 'Not Specified'
        },
        status: {
            type: 'user_status',
            notNull: true,
            default: 'active'
        }
    }, {
        ifNotExists: true
    });

    // 4. Create unique index if it doesn't exist
    pgm.addIndex('userslist', 'email', {
        name: 'userslist_email_key',
        unique: true,
        ifNotExists: true
    });
};

export const down = (pgm) => {
    pgm.dropTable('userslist', { ifExists: true });

    pgm.sql(`
        DROP TYPE IF EXISTS public.user_status;
    `);

    // Keep pgcrypto because other tables may use it.
};
