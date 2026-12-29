
export const up = (pgm) => {
    // Create auth table
    pgm.createTable('authtable', {
        id: {
            type: 'uuid',
            primaryKey: true,
            notNull: true,
            default: pgm.func('gen_random_uuid()'),
        },
        user_id: {
            type: 'uuid',
            references: 'userslist(user_id)',
            onDelete: 'CASCADE',
        },
        email: {
            type: 'varchar(255)',
            notNull: true,
        },
        hashed_password: {
            type: 'varchar(255)',
            notNull: true,
        },
        last_logged_in: {
            type: 'timestamp',
        },
    });

    // Create unique index on email
    pgm.addIndex('authtable', 'email', {
        unique: true,
        name: 'authtable_email_key',
    });
};

export const down = (pgm) => {
    pgm.dropTable('authtable');
};
