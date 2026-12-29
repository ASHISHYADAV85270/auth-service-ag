
export const up = (pgm) => {

    // 1. Create auth table if it doesn't exist
    pgm.createTable('auth_table', {
        id: {
            type: 'uuid',
            primaryKey: true,
            notNull: true,
            default: pgm.func('gen_random_uuid()')
        },
        user_id: {
            type: 'uuid'
        },
        email: {
            type: 'varchar(255)',
            notNull: true
        },
        hashed_password: {
            type: 'varchar(255)',
            notNull: true
        },
        last_logged_in: {
            type: 'timestamp'
        }
    }, {
        ifNotExists: true
    });

    // 2. Add foreign key only if it doesn't exist
    pgm.sql(`
        DO $$
        BEGIN
            IF NOT EXISTS (
                SELECT 1
                FROM information_schema.table_constraints
                WHERE constraint_name = 'auth_table_user_id_fkey'
                AND table_schema = 'public'
                AND table_name = 'auth_table'
            ) THEN
                ALTER TABLE public.auth_table
                ADD CONSTRAINT auth_table_user_id_fkey
                FOREIGN KEY (user_id)
                REFERENCES public.userslist(user_id)
                ON DELETE CASCADE;
            END IF;
        END $$;
    `);

    // 3. Create unique index if it doesn't exist
    pgm.addIndex('auth_table', 'email', {
        unique: true,
        name: 'auth_table_email_key',
        ifNotExists: true
    });

};

export const down = (pgm) => {

    pgm.dropTable('auth_table', {
        ifExists: true
    });

};
