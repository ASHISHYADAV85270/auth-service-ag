
export const up = (pgm) => {

    // 1. Enable UUID generation
    pgm.createExtension('pgcrypto', { ifNotExists: true });

    // 2. Create ENUM type
    pgm.createType('user_status', [
        'active',
        'deactive'
    ]);

    // 3. Create userslist table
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
    });

    pgm.addIndex('userslist', 'email', {
        name: 'userslist_email_key',
        unique: true
    });
};

export const down = (pgm) => {

    // Reverse the changes
    pgm.dropTable('userslist');

    pgm.dropType('user_status');

    // Don't drop pgcrypto here because other tables may use it.
};
